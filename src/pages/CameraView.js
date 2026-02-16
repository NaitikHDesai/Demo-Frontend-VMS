import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Flex,
  Text,
  useColorModeValue,
  useBreakpointValue,
  Tooltip,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalCloseButton,
  ModalBody,
  SimpleGrid,
  IconButton,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  SkeletonText,
  HStack,
  Image,
  Icon,
} from "@chakra-ui/react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  getStreamDetails,
  setImageUrl,
  setImageUrll,
} from "../actions/cameraActions";
import Player from "../components/Player";
import axios from "axios";
import MobileHeader from "../components/MobileHeader";
import { RiArrowGoBackLine } from "react-icons/ri";
import { CiStreamOn } from "react-icons/ci";
import { MdFullscreen, MdFullscreenExit } from "react-icons/md";
import { ChevronRightIcon } from "@chakra-ui/icons";
import theme from "../theme";
import NoCameraFound from "../components/NoCameraFound";
import { getSdCardStatus } from "../actions/settingsActions";
import { IoIosWarning } from "react-icons/io";
import { BsPatchCheckFill } from "react-icons/bs";
import { FaCheckCircle } from "react-icons/fa";
import SearchAlertsPanel from "../components/SearchAlertsPanel";

const CameraView = () => {
  const [device, setDevice] = useState([]);
  const { deviceId } = useParams();
  const location = useLocation();
  const { status, pageType } = location.state || {}; // Safely access status

  const navigate = useNavigate();
  const width = useBreakpointValue({ base: "100%" });
  const { isOpen, onOpen, onClose } = useDisclosure(); // Modal control hooks
  const [isToggled, setIsToggled] = React.useState(false); // Track switch state
  const [videoUrl, setVideoUrl] = useState([]);
  const [noStream, setNoStream] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPlayUrl, setCurrentPlayUrl] = useState(null); // For alert playback

  const getResponsivePlayerStyle = () => ({
    width,
    height: "auto",
    aspectRatio: "16 / 9",
    borderRadius: "8px",
  });
  const tabActiveColor = useColorModeValue("#141E35", "#65758B");
  const tabInactiveColor = useColorModeValue("#BCB4DA", "#8E8D9F");
  const colorMode = useColorModeValue("light", "dark");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const greenColor = useColorModeValue(
    "custom.lightModeGreen",
    "custom.darkModeGreen"
  );
  const redColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );
  const bgColor = useColorModeValue("white", "custom.darkModeBg");
  const [sdData, setSdData] = useState(null); // ✅ null = loading
  const isMobile = useBreakpointValue({ base: true, md: true, lg: false });
  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );
  const url = device?.cameraType?.includes("Augentix")
    ? 
    // `https://${device.mediaUrl}/flv/DVR/RTSP-${device.deviceId}.flv`
    `wss://${device.mediaUrl}/jessica/DVR/RTSP-${device.deviceId}.flv`
    : device?.plan === "LIVE"
      ? `https://${device.deviceId}.${device.p2purl}/flv/live_ch0_0.flv?verify=${device.token}`
      : `wss://${device.mediaUrl}/jessica/DVR/RTSP-${device.deviceId}.flv`;

  // console.log("sdkjsadlk", url);
  const fetchStreamDetails = async (deviceId) => {
    try {
      setIsLoading(true);
      const response = await getStreamDetails(deviceId);
      // console.log("Get getStreamDetails", response);

      // Check if response contains streamData and set it to device state
      if (
        response.success &&
        response.streamData &&
        response.streamData.length > 0
      ) {
        setDevice(response.streamData[0]);
        // setISPTZ(response.streamData[0].isPTZ);
        // console.log("Device State:", device.isPTZ);
      } else {
        setDevice({});
      }
    } catch (error) {
      console.error("Error fetching cameras:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to handle toggle switch
  const handleToggle = () => {
    setIsToggled(!isToggled); // Toggle the switch state
    if (!isToggled) {
      onOpen(); // Open the modal when toggled on
    } else {
      onClose(); // Close the modal if toggled off
    }
  };

  // Function to handle modal close
  const handleModalClose = () => {
    onClose();
    setIsToggled(false);
  };

  // function to handle back button click (snapshot)
  const handleBack = () => {
    try {
      status != "offline" && setImageUrll(deviceId); // Set the image URL or any other required action
    } catch (error) {
      console.error("Error in handleBack:", error); // Log the error for debugging
    } finally {
      // navigate("/cameras"); // Navigate to the desired URL
      window.history.back();
    }
  };

  const fetchSdCardStatus = async (deviceId) => {
    try {
      const response = await getSdCardStatus(deviceId);

      const status = response?.data?.Status;

      if (
        status === "no_format" ||
        status === "no_tfcard" ||
        response.status === 404
      ) {
        setSdData("no_sd_card");
      } else {
        setSdData(response.data);
      }
    } catch (error) {
      setSdData("no_sd_card");
    }
  };

  // Fetch stream details when the page loads
  useEffect(() => {
    fetchStreamDetails(deviceId);
    fetchSdCardStatus(deviceId);
  }, [deviceId]);

  useEffect(() => {
    const fetchStreamData = async () => {
      try {
        const response = await axios.get(
          "https://media.arcisai.io:443/rtmp/api/list"
        );
        const streamData = response.data;
        // console.log(response.data)
        // Filter and find the matching path where StreamName matches moniDevice

        const matchedPaths = streamData
          .filter((item) => item.StreamName === `RTSP-${device.deviceId}`) // Match StreamName with moniDevice
          .map((item) => item.Path); // Extract Path

        // console.log(matchedPaths)
        if (matchedPaths.length > 0) {
          setVideoUrl(matchedPaths);
          setNoStream(false); // Stream found
        } else {
          setVideoUrl([]);
          setNoStream(true); // No stream found
        }

        // console.log("Matched Paths:", matchedPaths);
      } catch (error) {
        console.error("Error fetching stream data:", error);
        setNoStream(true); // Handle error case as no stream
      }
    };

    fetchStreamData();
  }, [device]);

  const refs = useRef({});
  const [fullscreenIndex, setFullscreenIndex] = useState({});

  const toggleFullscreen = (index) => {
    const wrapper = refs.current[index];

    if (!wrapper) return; // Ensure wrapper exists before using it

    if (document.fullscreenElement) {
      document
        .exitFullscreen()
        .catch((err) => console.error("Exit Fullscreen Error:", err));
      setFullscreenIndex(null);
    } else {
      wrapper.requestFullscreen().then(() => setFullscreenIndex(index));
    }
  };

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  return (
    <>
      {/* Mobile Header */}
      <MobileHeader title="Camera View" />

      <Box
        mt={{ base: "12", md: "0" }}
        mb={{ base: "20", md: "5" }}
        p={3}
        maxW="1440px"
        mx="auto"
        color={useColorModeValue("custom.lightModeText", "custom.darkModeText")}
      >
        <Flex
          justifyContent="space-between"
          alignItems="center"
          pb={{ base: 2, md: 0 }}
          // borderBottom="1px solid"
          // borderColor="gray.200"
          mb={{ base: "0", md: "2" }}
        >
          <Box display="flex" fontSize={{ base: "sm", md: "md" }}>
            {/* <Box
              as="span"
              onClick={handleBack}
              cursor="pointer"
              _hover={{ color: "blue.500" }}
              fontWeight={"bold"}
            >
              Camera
            </Box>
            &nbsp;&#62;&nbsp;
            <Box as="span" color={textColor} fontWeight="medium">
              {device.cameraName}
            </Box> */}
            <Breadcrumb
              fontSize={{ base: "md", md: "lg" }}
              spacing="8px"
              separator={<ChevronRightIcon color={secondaryTextColor} />}
            >
              {/* {pageType === "Grouping" && (
                <BreadcrumbItem>
                  <BreadcrumbLink as={Link} to={"/cameras"}>
                    {"Camera"}
                  </BreadcrumbLink>
                </BreadcrumbItem>
              )} */}
              <BreadcrumbItem>
                <BreadcrumbLink
                  as={Link}
                  // onClick={pageType}
                  to={pageType === "Grouping" ? "/grouping" : "/cameras"}
                  onClick={(e) => {
                    if (pageType !== "Grouping") {
                      handleBack();
                    }
                  }}
                >
                  {pageType || "Camera"}
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbItem>
                {isLoading ? (
                  <SkeletonText
                    // mt="2"
                    noOfLines={1}
                    skeletonHeight="4"
                    width="90px"
                  />
                ) : (
                  <BreadcrumbLink isCurrentPage fontWeight="bold">
                    {device.cameraName}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Breadcrumb>
            &nbsp;&nbsp;
            <Tooltip label="Watch AI Stream" hasArrow>
              <Box
                display="flex"
                alignItems="center"
                cursor="pointer"
                mt="1px" // subtle optical alignment
              >
                <CiStreamOn onClick={handleToggle} size={22} />
              </Box>
            </Tooltip>
            <HStack
              spacing={1}
              alignItems="center"
              ml={3}
            // display={{ base: "none", md: "none", lg: "flex" }}
            >
              {sdData === null ? (
                <>
                  <SkeletonText noOfLines={1} skeletonHeight="4" width="90px" />
                </>
              ) : sdData === "no_sd_card" ? (
                <>
                  <Icon as={IoIosWarning} boxSize={5} color={redColor} />
                  <Text color={redColor} fontSize="sm" fontWeight="medium">
                    {!isMobile ? "SD Card Not Detected" : "No Sd"}
                  </Text>
                </>
              ) : (
                <>
                  <Icon as={FaCheckCircle} boxSize={5} color={greenColor} />

                  <Text fontSize="sm" color={greenColor} fontWeight="medium">
                    {!isMobile ? "SD Card Detected" : "SD ok"}
                  </Text>
                </>
              )}
            </HStack>
          </Box>
          <Box
            fontSize={{ base: "sm", md: "md" }}
            color={textColor}
            cursor="pointer"
            display={{ base: "none", md: "none", lg: "flex" }}
            alignItems="center"
            _hover={{ color: "blue.500" }}
            onClick={handleBack} // Update as per your back navigation function
          >
            <RiArrowGoBackLine style={{ marginRight: "8px" }} />
            Back
          </Box>
        </Flex>

        {/* Main Content with Search Alerts Panel on Left */}

        <Flex gap={4} w="100%" alignItems="flex-start">

          {/* Search Alerts Panel - Persistent Left Sidebar */}

          <SearchAlertsPanel
            device={device}
            deviceId={deviceId}
            onAlertSelect={(alertUrl, alert) => {
              // Update the player URL to play the selected alert
              setCurrentPlayUrl(alertUrl);
              // console.log("Playing alert:", alertUrl);

            }}
          />


          {/* Player Section */}

          <Box
            position="relative"
            borderRadius="lg"
            height="auto"
            aspectRatio="16/9"
            flex={1}
          >
            <Player
              device={device}
              initialPlayUrl={currentPlayUrl || url}
              liveUrl={url}
              isAlertPlayback={!!currentPlayUrl}
              onGoLive={() => setCurrentPlayUrl(null)}
              style={getResponsivePlayerStyle()}
              width="100%"
              height="100%"
              status={status}
              showControls={true}
              className=""
              isNotMute={true}
              isPTZ={device.isPTZ}
              cameraStatus={device.status}
              pageType={pageType}
              sdData={sdData}
            />

          </Box>
        </Flex>
      </Box>

      {/* Ai Stream Modal */}
      {isToggled && (
        <Modal isOpen={isOpen} onClose={handleModalClose} size="full">
          <ModalOverlay bg={modalOverlayBg} />
          <ModalContent boxShadow={modalBoxShadow} bg={bgColor}>
            <ModalCloseButton
              position="absolute"
              top={{ base: "23px", md: "23px", lg: "10px" }}
              right="10px"
              zIndex="10"
              color={textColor}
            />
            <ModalBody>
              {videoUrl.length > 0 ? (
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={2}>
                  {/* <Box position={"relative"} ref={(el) => (refs.current[0] = el)}>
                  <Player
                    device={device}
                    style={getResponsivePlayerStyle()}
                    initialPlayUrl={url}
                    showControls={false}
                  />

                  <IconButton
                    icon={
                      fullscreenIndex === 0 ? (
                        <MdFullscreenExit size={20} />
                      ) : (
                        <MdFullscreen size={20} />
                      )
                    }
                    aria-label="Toggle Fullscreen"
                    position="absolute"
                    bottom={2}
                    right={2}
                    size="sm"
                    zIndex={10}
                    onClick={() => toggleFullscreen(0)}
                  />
                </Box> */}

                  {/* Player */}
                  {videoUrl.map((aiurl, index) => (
                    <Box
                      position={"relative"}
                      key={index}
                      ref={(el) => (refs.current[index + 1] = el)}
                    >
                      <Player
                        key={index} // Ensure unique key for each player
                        device={device}
                        style={getResponsivePlayerStyle()}
                        initialPlayUrl={`wss://${device.mediaUrl}/jessica/${aiurl}.flv`} // Map each URL to the player
                        showControls={false}
                        isNotMute={true}
                      // ref={(el) => (refs.current[index + 1] = el)}
                      />
                      {/* <Button onClick={() => handleCloseStream(aiurl)}>Close Stream</Button> */}
                      <IconButton
                        icon={
                          fullscreenIndex === index + 1 ? (
                            <MdFullscreenExit size={20} />
                          ) : (
                            <MdFullscreen size={20} />
                          )
                        }
                        aria-label="Toggle Fullscreen"
                        position="absolute"
                        top={2}
                        right={2}
                        size="sm"
                        zIndex={10}
                        onClick={() => toggleFullscreen(index + 1)}
                      />
                    </Box>
                  ))}
                </SimpleGrid>
              ) : (
                <NoCameraFound
                  title={"AI Feeds"}
                  description={"It seems that no Ai Feeds is been activated"}
                />
              )}
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
    </>
  );
};

export default CameraView;
