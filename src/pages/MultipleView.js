import {
  Box,
  Flex,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Select,
  SimpleGrid,
  Skeleton,
  SkeletonText,
  Tab,
  TabList,
  Tabs,
  Text,
  Tooltip,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";
import React, { useEffect, useRef, useState } from "react";
import { getMultipleCameras } from "../actions/cameraActions";
import Player from "../components/Player";
import NoCameraFound from "../components/NoCameraFound";
import { PullToRefreshify } from "react-pull-to-refreshify";
import Loading from "../components/Loading";
import MobileHeader from "../components/MobileHeader";
import ChatPanel from "./ChatPanel";
import { BsArrowsFullscreen, BsFullscreenExit, BsChevronLeft, BsChevronRight } from "react-icons/bs";
import ChakraPagination from "../components/ChakraPagination";
import theme from "../theme";
import MobileGridView from "./MobileGridView";

function MultipleView() {
  const isMobile = window.innerWidth < 992;
  // const isMobile = useBreakpointValue({ base: true, md: false });
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0);
  const [cameras, setCameras] = useState([]);
  const [gridOption, setGridOption] = useState("2x2"); // Default option
  const [gridLayout, setGridLayout] = useState("repeat(2, 1fr)"); //
  const [isLoading, setIsLoading] = useState(true); // Loading state
  const [refreshing, setRefreshing] = React.useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false); // Fullscreen state
  const containerRef = useRef(null); // Ref for the container
  const [activePage, setActivePage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(isMobile ? 4 : 4);
  const width = useBreakpointValue({ base: "100%" });
  const [camerasTab, setCamerasTab] = useState("My Cameras");
  const tabBg = useColorModeValue("#F1EFFE", "#5F4BB6");
  const [fullscreenReady, setFullscreenReady] = useState(false);
  const [showMobileGridView, setShowMobileGridView] = useState(false);
  const mobileGridRef = useRef(null);

  const tabActiveColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const tabInactiveColor = useColorModeValue("#65758B", "custom.tabDarkMode");
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const selectedTab = useColorModeValue(
    theme.colors.custom.primary,
    theme.colors.custom.darkModePrimary
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const unSelectedTab = useColorModeValue(
    "custom.tabInactiveLightBg",
    "custom.tabInactiveDarkBg"
  );

  // handle method for FullScreen
  const toggleFullScreen = () => {
    if (isMobile) {
      setShowMobileGridView(true); // Switch to MobileGridView on mobile
      // Wait a tick for the component to mount
      setTimeout(() => {
        if (mobileGridRef.current?.requestFullscreen) {
          mobileGridRef.current.requestFullscreen();
        }
      }, 100);
      return;
    }

    // Desktop fullscreen logic
    const container = containerRef.current;
    if (!document.fullscreenElement && container) {
      const onEnteredFullscreen = () => {
        setFullscreenReady(true);
        setIsFullScreen(true);
        document.removeEventListener("fullscreenchange", onEnteredFullscreen);
      };
      document.addEventListener("fullscreenchange", onEnteredFullscreen);
      container.requestFullscreen?.();
    } else {
      const onExitFullscreen = () => {
        setFullscreenReady(false);
        setIsFullScreen(false);
        document.removeEventListener("fullscreenchange", onExitFullscreen);
      };
      document.addEventListener("fullscreenchange", onExitFullscreen);
      document.exitFullscreen?.();
    }
  };

  // handle method to render text at time of Refreshing
  function renderText(pullStatus, percent) {
    switch (pullStatus) {
      case "pulling":
        return (
          <div style={{ display: "flex", alignItems: "center", height: 50 }}>
            <Loading percent={percent} />
            <div
              style={{ whiteSpace: "nowrap", marginLeft: "8px" }}
            >{`Pull down`}</div>
          </div>
        );

      case "canRelease":
        return `Release`;

      case "refreshing":
        return "Refreshing...";

      case "complete":
        return "Refresh succeed";

      default:
        return "";
    }
  }

  // pull to refresh mobile view
  const refreshMultipleCameras = () => {
    return new Promise(async (resolve) => {
      setRefreshing(true);
      try {
        // Wait for 2 seconds before calling fetchMultipleCameras
        await new Promise((resolve) => setTimeout(resolve, 2000));
        await fetchMultipleCameras(); // Fetch new camera data after the delay
        resolve(); // Resolve the promise once the fetch is done
      } catch (error) {
        console.error("Error during camera refresh:", error);
      } finally {
        setRefreshing(false); // Stop the refreshing state after the fetch is complete
      }
    });
  };

  // fetch multiple View  cameras details
  const fetchMultipleCameras = async () => {
    try {
      const response = await getMultipleCameras(activePage, itemsPerPage);
      console.log("response", response.data)
      setCameras(response.data || []);
      setTimeout(() => setCameras(response.data || []), 0);
    } catch (error) {
      console.error("Error fetching cameras:", error);
    } finally {
      setIsLoading(false); // Stop loading when data is fetched
    }
  };

  // function to set index of main camera in mobile view
  const setMainCameraIndex = (index) => {
    if (index >= 0 && index < cameras.data.length) {
      setCurrentCameraIndex(index);
    }
  };

  // function to set player Size
  const playerStyle = React.useMemo(() => {
    return {
      width: fullscreenReady ? "100%" : width,
      height: "auto",
      aspectRatio: "16 / 9",
      borderRadius: "8px",
    };
  }, [fullscreenReady, width]);

  // funtion to handle grid change
  const handleGridChange = (event) => {
    const value = event.target.value;
    setGridOption(value);
    switch (value) {
      case "2x2":
        setGridLayout("repeat(2, 1fr)");
        setActivePage(1);
        setItemsPerPage(4);
        break;
      case "3x3":
        setGridLayout("repeat(3, 1fr)");
        setActivePage(1);
        setItemsPerPage(9);
        break;
      case "4x4":
        setGridLayout("repeat(4, 1fr)");
        setActivePage(1);
        setItemsPerPage(16);
        break;
      default:
        setGridLayout("repeat(2, 1fr)"); // Fallback to 3x3 grid
        setActivePage(1);
        setItemsPerPage(4);
    }
  };

  // funtion to handle page change
  const handlePageChange = (page) => {
    setActivePage(page);
    setCurrentCameraIndex(0);
  };

  // Navigation functions for fullscreen pagination
  const handleNextPage = () => {
    if (cameras?.totalPages && activePage < cameras.totalPages) {
      handlePageChange(activePage + 1);
    }
  };

  const handlePreviousPage = () => {
    if (activePage > 1) {
      handlePageChange(activePage - 1);
    }
  };

  // funtion to fetch data initially
  useEffect(() => {
    fetchMultipleCameras();
  }, []);

  useEffect(() => {
    setItemsPerPage(isMobile ? 4 : 4);
  }, [isMobile]); // Re-run effect when isMobile changes
  // useEffect for FullScreen
  useEffect(() => {
    const handleFullScreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullScreen(false);
      }
    };

    document.addEventListener("fullscreenchange", handleFullScreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullScreenChange);
    document.addEventListener("mozfullscreenchange", handleFullScreenChange);
    document.addEventListener("MSFullscreenChange", handleFullScreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullScreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullScreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullScreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullScreenChange
      );
    };
  }, []);

  // useEffect for Pagination
  useEffect(() => {
    fetchMultipleCameras();
  }, [itemsPerPage, activePage]);

  if (showMobileGridView && isMobile) {
    return (
      <MobileGridView
        ref={mobileGridRef}
        cameras={cameras?.data || []}
        onExit={() => setShowMobileGridView(false)} // optional back button
      />
    );
  }
  return (
    <Box
      maxW="1440px"
      mx="auto"
      p={3}
      height={isMobile ? "calc(100vh - 90px)" : "auto"}
    >
      {/* Tabs for Camera view */}
      <Flex
        align="center"
        justifyContent="space-between"
        w="100%"
        mt={{ base: "12", md: "16", lg: "0" }}
      >
        {/* Centered Tabs */}
        <Tabs
          variant="filled"
          bg={unSelectedTab}
          borderRadius="10px"
          boxShadow="1px 1px 10px 0px rgba(0, 0, 0, 0.13) inset"
          mx="auto"
          // minH="35px"
          // h={{ base: "auto", md: "auto" }}
          w={{ base: "100%", sm: "80%", md: "100%", lg: "35%" }}
          onChange={(index) =>
            setCamerasTab(["My Cameras", "Shared Cameras"][index])
          }
        >
          <TabList>
            <Tab
              _selected={{
                bg: selectedTab,
                color: tabActiveColor,
                borderRadius: "10px",
                fontWeight: "bold",
              }}
              px={{ base: 0, md: 6 }}
              py={1.5}
              borderRadius="full"
              color={textColor}
              h="full" // Ensure full height for consistency
              w={{ base: "50%", md: "50%" }} // Full width on mobile
            >
              Multiple
            </Tab>
            <Tab
              _selected={{
                bg: selectedTab,
                color: tabActiveColor,
                borderRadius: "10px",
                fontWeight: "bold",
              }}
              px={{ base: 0, md: 6 }}
              py={1.5}
              borderRadius="full"
              color={textColor}
              w={{ base: "50%", md: "50%" }} // Full width on mobile
              h="full" // Ensure full height for consistency
            >
              AI Multiple
            </Tab>
          </TabList>
        </Tabs>
      </Flex>

      {/* Mobile Header */}
      <MobileHeader title="Multiscreen" />

      {camerasTab === "My Cameras" ? (
        <>
          {isLoading ? (
            // Skeleton Loader
            <SimpleGrid columns={2} spacing={4} mt={{ base: "12", md: "2" }}>
              {Array.from({ length: 4 }).map((_, index) => (
                <GridItem key={index}>
                  <Skeleton height="242px" borderRadius="8px" />
                  <SkeletonText noOfLines={3} spacing="4" />
                </GridItem>
              ))}
            </SimpleGrid>
          ) : cameras.data.length > 0 ? (
            <>
              {/* Mobile View */}
              {isMobile && (
                <PullToRefreshify
                  refreshing={refreshing}
                  onRefresh={refreshMultipleCameras}
                  renderText={renderText}
                >
                  <Box
                    mt={{ base: "2", md: "0" }}
                    mb={{ base: "0", md: "20", lg: "0" }}
                    minHeight="calc(72vh)"
                  >
                    {cameras.totalPages > 1 && (
                      <Box
                        mt={{ base: "4", md: "2", lg: 0 }}
                        position="sticky"
                        bottom={5}
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        width="100%"
                      >
                        {/* Pagination in center */}
                        <ChakraPagination
                          activePage={activePage}
                          totalPages={cameras.totalPages}
                          onPageChange={handlePageChange}
                        />

                        {/* Fullscreen button floating bottom-right */}
                        <Box position="fixed" bottom={5} right={5}>
                          <Tooltip
                            label={
                              isFullScreen ? "Exit Fullscreen" : "Fullscreen"
                            }
                            aria-label="Fullscreen Tooltip"
                          >
                            <IconButton
                              bg={bgColor}
                              borderRadius="full"
                              border="none"
                              icon={
                                isFullScreen ? (
                                  <BsFullscreenExit />
                                ) : (
                                  <BsArrowsFullscreen />
                                )
                              }
                              onClick={toggleFullScreen}
                              boxSize="14"
                              variant="solid"
                              color="white"
                              _hover={{ bg: "gray.600" }}
                              aria-label="Fullscreen toggle"
                            />
                          </Tooltip>
                        </Box>
                      </Box>
                    )}

                    <Box mt={4}>
                      <Text
                        fontSize={{ base: "sm", md: "sm" }}
                        // fontWeight="700"
                        color={secondaryTextColor}
                        textAlign="center"
                      >
                        Multiscreen broadcasting fore more intense monitoring
                      </Text>
                    </Box>
                    {isLoading ? (
                      // Skeleton Loader for Main Camera View
                      <Skeleton height="172px" borderRadius="8px" />
                    ) : (
                      // Main Camera View
                      cameras.data
                        .slice(currentCameraIndex, currentCameraIndex + 1)
                        .map((camera) => (
                          <Box
                            key={camera.deviceId}
                            borderRadius="md"
                            p={1}
                            // mb={2}
                            mt={4}
                            width="100%"
                            maxW="100%"
                          >
                            <Box position="relative">
                              {camera.status === "online" ? (
                                <Player
                                  device={camera}
                                  initialPlayUrl={
                                    camera?.productType?.includes("Augentix")
                                      ? // `https://${camera.mediaUrl}/flv/DVR/RTSP-${camera.deviceId}.flv`
                                      `wss://${camera.mediaUrl}/jessica/DVR/RTSP-${camera.deviceId}.flv`
                                      : camera?.plan === "LIVE"
                                        ? `https://${camera.deviceId}.${camera.p2purl}/flv/live_ch0_0.flv?verify=${camera.token}`
                                        : `wss://${camera.mediaUrl}/jessica/DVR/RTSP-${camera.deviceId}.flv`
                                  }
                                  width="100%"
                                  style={playerStyle}
                                  height="100%"
                                  isNotMute={false}
                                  showControls={false}
                                />
                              ) : (
                                <Text>Camera NOT FOUND</Text>
                              )}
                              {/* {camera.status === "online" && (
                                // <Box
                                //   position="absolute"
                                //   top="2"
                                //   right="2"
                                //   bg="#95DA25"
                                //   borderRadius="full"
                                //   h="13px"
                                //   w="13px"
                                //   aria-label="Active status indicator"
                                // />
                              )} */}
                            </Box>
                            {/* <HStack
                              justifyContent="space-between"
                              alignItems="center"
                            >
                              <Text fontWeight="bold" fontSize="small" p={1}>
                                {camera.name}
                              </Text>
                            </HStack> */}
                          </Box>
                        ))
                    )}
                    {/* Mobile Grid */}
                    <Box overflowY="auto" maxH="auto" pb={0}>
                      <SimpleGrid columns={2} spacing={0}>
                        {isLoading
                          ? // Skeleton Loader for Grid Items in Mobile View
                          Array.from({ length: 6 }).map((_, index) => (
                            <GridItem key={index}>
                              <Skeleton height="242px" borderRadius="8px" />
                              <SkeletonText noOfLines={2} spacing="4" />
                            </GridItem>
                          ))
                          : cameras.data.map((camera, index) => (
                            <GridItem key={camera.deviceId}>
                              <Box
                                onClick={() => setMainCameraIndex(index)}
                                borderRadius="md"
                                p={1}
                                mb={0}
                                width="100%"
                              >
                                <Box position="relative">
                                  {camera.status === "online" ? (
                                    <Player
                                      device={camera}
                                      initialPlayUrl={
                                        camera?.productType?.includes(
                                          "Augentix"
                                        )
                                          ?//  `https://${camera.mediaUrl}/flv/DVR/RTSP-${camera.deviceId}.flv`
                                          `wss://${camera.mediaUrl}/jessica/DVR/RTSP-${camera.deviceId}.flv`
                                          : camera?.plan === "LIVE"
                                            ? `https://${camera.deviceId}.${camera.p2purl}/flv/live_ch0_0.flv?verify=${camera.token}`
                                            : `wss://${camera.mediaUrl}/jessica/DVR/RTSP-${camera.deviceId}.flv`
                                      }
                                      width="100%"
                                      style={playerStyle}
                                      height="100%"
                                      isNotMute={false}
                                      showControls={false}
                                    />
                                  ) : (
                                    <Text>Camera NOT FOUND</Text>
                                  )}
                                  {/* {camera.status === "online" && (
                                      <Box
                                        position="absolute"
                                        top="2"
                                        right="2"
                                        bg="#95DA25"
                                        borderRadius="full"
                                        h="13px"
                                        w="13px"
                                        aria-label="Active status indicator"
                                      />
                                    )} */}
                                </Box>
                              </Box>
                              {/* <HStack
                                  justifyContent="space-between"
                                  alignItems="center"
                                >
                                  <Text fontWeight="bold" fontSize="xs" p={1}>
                                    {camera.name}
                                  </Text>
                                </HStack> */}
                            </GridItem>
                          ))}
                      </SimpleGrid>
                    </Box>
                  </Box>
                </PullToRefreshify>
              )}

              {/* Desktop View */}
              {!isMobile && (
                <Box maxW="1440px" mx="auto" mt={0}>
                  {/* Header */}
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    flexDirection={{ base: "column", md: "row" }}
                  >
                    <Text
                      fontSize={{ base: "lg", md: "20px" }}
                      fontWeight="700"
                      mt={-2}
                    >
                      Multiscreen
                    </Text>
                    <Flex
                      justifyContent={"space-between"}
                      alignItems={"center"}
                      gap={2}
                    // width={'100%'}
                    >
                      <ChakraPagination
                        activePage={activePage}
                        totalPages={cameras.totalPages}
                        onPageChange={handlePageChange}
                      />
                      <Select
                        style={{
                          backgroundColor: selectedTab,
                          borderRadius: "8px",
                          border: "none",
                          //   // color: tabActiveColor,
                          //   width: "100%",
                          //   // marginTop: "0.5rem",
                          //   marginBottom: "0",
                          //   borderRadius: "8px",
                          //   padding: "0.5rem",
                          //   paddingRight: "0.2rem",
                        }}
                        pt={2}
                        value={gridOption}
                        onChange={handleGridChange}
                      >
                        <option value="2x2">2x2 Grid</option>
                        <option value="3x3">3x3 Grid</option>
                        <option value="4x4">4x4 Grid</option>
                      </Select>

                      <Tooltip
                        label="Fullscreen"
                        aria-label="Fullscreen Tooltip"
                      >
                        <IconButton
                          bg={bgColor}
                          borderRadius={"8px"}
                          border={"none"}
                          icon={<BsArrowsFullscreen />}
                          onClick={toggleFullScreen}
                          boxSize={"10"}
                          variant="outline"
                          aria-label="Fullscreen"
                          _hover={{ borderColor: "gray.400" }}
                        />
                      </Tooltip>
                    </Flex>
                  </Box>

                  <Box>
                    <Text
                      fontSize={{ base: "lg", md: "sm" }}
                      mt={-5}
                      // fontWeight="700"
                      color={secondaryTextColor}
                    >
                      Multiscreen broadcasting fore more intense monitoring
                    </Text>
                  </Box>
                  {/* End Header */}

                  {/* Responsive Grid */}
                  <Box position="relative" ref={containerRef} width="100%" mt={4}>
                    {/* Fullscreen Pagination Navigation Buttons */}
                    {isFullScreen && fullscreenReady && cameras?.totalPages > 1 && (
                      <>
                        {/* Previous Page Button */}
                        {activePage > 1 && (
                          <Box
                            position="fixed"
                            left="20px"
                            top="50%"
                            transform="translateY(-50%)"
                            zIndex={1000}
                            opacity={0.3}
                            _hover={{ opacity: 1 }}
                            transition="opacity 0.3s ease"
                          >
                            <Tooltip label="Previous Page" aria-label="Previous Page Tooltip">
                              <IconButton
                                icon={<BsChevronLeft size="32px" />}
                                aria-label="Previous Page"
                                bg={bgColor}
                                color="white"
                                borderRadius="full"
                                size="lg"
                                onClick={handlePreviousPage}
                                _hover={{
                                  bg: bgColor,
                                  transform: "scale(1.1)",
                                }}
                                transition="all 0.2s ease"
                              />
                            </Tooltip>
                          </Box>
                        )}

                        {/* Next Page Button */}
                        {activePage < cameras.totalPages && (
                          <Box
                            position="fixed"
                            right="20px"
                            top="50%"
                            transform="translateY(-50%)"
                            zIndex={1000}
                            opacity={0.3}
                            _hover={{ opacity: 1 }}
                            transition="opacity 0.3s ease"
                          >
                            <Tooltip label="Next Page" aria-label="Next Page Tooltip">
                              <IconButton
                                icon={<BsChevronRight size="32px" />}
                                aria-label="Next Page"
                                bg={bgColor}
                                color="white"
                                borderRadius="full"
                                size="lg"
                                onClick={handleNextPage}
                                _hover={{
                                  bg: bgColor,
                                  transform: "scale(1.1)",
                                }}
                                transition="all 0.2s ease"
                              />
                            </Tooltip>
                          </Box>
                        )}
                      </>
                    )}

                    <Grid
                      templateColumns={gridLayout}
                      gap={fullscreenReady ? 2 : 1.5}
                      width="100%"
                      borderRadius="md"
                      boxShadow="sm"
                      overflow={isFullScreen ? "hidden" : "hidden"}
                    >
                      {isLoading
                        ? // Skeleton Loader for Grid Items in Desktop View
                        Array.from({ length: 9 }).map((_, index) => (
                          <GridItem key={index}>
                            <Skeleton height="242px" borderRadius="8px" />
                            <SkeletonText noOfLines={2} spacing="4" />
                          </GridItem>
                        ))
                        : cameras.data.map((camera) => (
                          <Box
                            key={camera.deviceId}
                            position="relative"
                            w="100%"
                            // maxW="100%"
                            overflow="hidden"
                          >
                            <Box
                              position="relative"
                              width="100%"
                            // aspectRatio="16 / 9"
                            // bg="black"
                            // borderRadius="8px"
                            // overflow="hidden"
                            >
                              {camera.status === "online" ? (
                                <Player
                                  device={camera}
                                  initialPlayUrl={
                                    camera?.productType?.includes("Augentix")
                                      ? //`https://${camera.mediaUrl}/flv/DVR/RTSP-${camera.deviceId}.flv`
                                      `wss://${camera.mediaUrl}/jessica/DVR/RTSP-${camera.deviceId}.flv`
                                      : camera?.plan === "LIVE"
                                        ? `https://${camera.deviceId}.${camera.p2purl}/flv/live_ch0_0.flv?verify=${camera.token}`
                                        : `wss://${camera.mediaUrl}/jessica/DVR/RTSP-${camera.deviceId}.flv`
                                  }
                                  width="100%"
                                  style={playerStyle}
                                  height="100%"
                                  isNotMute={false}
                                  showControls={false}
                                />
                              ) : (
                                <Text
                                  fontSize="lg"
                                  fontWeight="semibold"
                                  textAlign="center"
                                  p={4}
                                  color="red.500"
                                >
                                  Camera NOT FOUND
                                </Text>
                              )}
                              {/* {camera.status === "online" && (
                                <Box
                                  position="absolute"
                                  top="2"
                                  right="2"
                                  bg="#95DA25"
                                  borderRadius="full"
                                  h="13px"
                                  w="13px"
                                  aria-label="Active status indicator"
                                /> */}
                              {/* )} */}
                            </Box>
                            {/* <HStack
                              justifyContent="space-between"
                              alignItems="center"
                              display={isFullScreen ? "none" : "flex"}
                            >
                              <Text fontWeight="bold" fontSize="sm" p={1}>
                                {camera.name}
                              </Text>
                            </HStack> */}
                          </Box>
                        ))}
                    </Grid>
                  </Box>
                </Box>
              )}
            </>
          ) : (
            <>
              {isMobile ? (
                <PullToRefreshify
                  refreshing={refreshing}
                  onRefresh={refreshMultipleCameras}
                  renderText={renderText}
                >
                  <NoCameraFound
                    title="Online Camera"
                    description="Check camera connection/plug or contact our support."
                  />
                </PullToRefreshify>
              ) : (
                <NoCameraFound
                  title="Online Camera"
                  description="Check camera connection/plug or contact our support."
                />
              )}
            </>
          )}
        </>
      ) : (
        <>
          <ChatPanel />
        </>
      )}
    </Box>
  );
}

export default MultipleView;
