import {
  Box,
  Stack,
  Avatar,
  Text,
  Grid,
  useColorModeValue,
  Flex,
  MenuButton,
  IconButton,
  Menu,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  SimpleGrid,
  Skeleton,
  SkeletonText,
  HStack,
  useBreakpointValue,
  Tooltip,
} from "@chakra-ui/react";
import theme from "../theme";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { TbDeviceCctv } from "react-icons/tb";
import { BsArrowsFullscreen, BsThreeDotsVertical } from "react-icons/bs";
import {
  getCameraBasedOnGroup,
  getGroupStreamDetails,
} from "../actions/groupingActions";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import MobileHeader from "../components/MobileHeader";
import { ChevronRightIcon } from "@chakra-ui/icons";
import { RiArrowGoBackLine } from "react-icons/ri";
import CameraCard from "../components/CameraCard";
import NoCameraFound from "../components/NoCameraFound";
import Player from "../components/Player";

const GroupingView = ({ }) => {
  const location = useLocation();
  const groupID = location.state?.groupID; // Retrieve groupID from state
  const [groupDetails, setGroupDetails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [isFullScreen, setIsFullScreen] = useState(false); // Fullscreen state
  const width = useBreakpointValue({ base: "100%" });
  const containerRef = useRef(null); // Ref for the container
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  // function to set player Size
  const getResponsivePlayerStyle = () => ({
    width,
    height: "auto",
    aspectRatio: "16 / 9",
    borderRadius: "8px",
  });

  // console.log(" GroupID in View:", groupID);

  const handleGroupView = async () => {
    try {
      const response = await getCameraBasedOnGroup(groupID);
      // console.log("repsonse getGroupStreamDetails", response);
      setGroupName(response.groupName);
      setGroupDetails(response.streamData);

      setIsLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  // handle method for FullScreen
  const toggleFullScreen = () => {
    const container = containerRef.current;
    if (!isFullScreen) {
      container?.requestFullscreen?.() ||
        container?.mozRequestFullScreen?.() ||
        container?.webkitRequestFullscreen?.() ||
        container?.msRequestFullscreen?.();
      container.style.overflow = "hidden";
    } else {
      document.exitFullscreen?.() ||
        document.mozCancelFullScreen?.() ||
        document.webkitExitFullscreen?.() ||
        document.msExitFullscreen?.();
    }
    setIsFullScreen(!isFullScreen);
  };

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

  useEffect(() => {
    setIsLoading(true);
    handleGroupView();
  }, []);

  return (
    <Box p={3} maxW="1440px" mx="auto" mb={{ base: "20", md: "5" }}>
      <MobileHeader title="Grouping View" />

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems={{ base: "left", md: "center" }}
        flexDirection={{ base: "column", md: "row" }}
        gap={{ base: 4, md: 6 }}
        mt={{ base: "12", md: "0" }}
        mb={2}
        pb={{ base: 2, md: 0 }}
        borderBottom="1px solid"
        borderColor="gray.200"
      >
        <Breadcrumb
          // pl={{ base: 2, md: 3 }}
          fontSize={{ base: "sm", md: "lg" }}
          spacing="8px"
          separator={<ChevronRightIcon color="gray.500" />}
        >
          <BreadcrumbItem>
            <BreadcrumbLink as={Link} to="/cameras">
              Cameras
            </BreadcrumbLink>
          </BreadcrumbItem>

          <BreadcrumbItem>
            <BreadcrumbLink as={Link} to="/grouping">
              Grouping
            </BreadcrumbLink>
          </BreadcrumbItem>

          <BreadcrumbItem>
            <BreadcrumbLink isCurrentPage fontWeight="bold">
              {groupName}
            </BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>

        <Flex display={{ base: "none", md: "none", lg: "flex" }}>
          <Tooltip label="Fullscreen" aria-label="Fullscreen Tooltip">
            <IconButton
              borderRadius={"8px"}
              icon={<BsArrowsFullscreen />}
              onClick={toggleFullScreen}
              variant="unstyled"
              aria-label="Fullscreen"
              _hover={{ color: "blue.500" }}
            />
          </Tooltip>

          <Box
            display={{ base: "none", md: "none", lg: "flex" }}
            _hover={{ color: "blue.500" }}
            onClick={() => window.history.back()}
          >
            <IconButton
              icon={<RiArrowGoBackLine />}
              aria-label="Go Back"
              variant="plain"
              display={{ base: "none", md: "none", lg: "flex" }}
              _hover={{ color: "blue.500" }}
              onClick={() => window.history.back()}
            />
            <Text
              fontSize={{ base: "sm", md: "md" }}
              cursor="pointer"
              display="flex"
              alignItems="center"
            >
              Back
            </Text>
          </Box>
        </Flex>
      </Box>

      {isLoading ? (
        <SimpleGrid
          columns={{ base: 2, md: 3 }}
          spacing={6}
          mt={{ base: 3, md: 4 }}
        >
          {[...Array(6)].map((_, index) => (
            <Box key={index} borderRadius="8px" overflow="hidden">
              <Skeleton height="242px" borderRadius="8px" />
              <Box p={2} bg="custom.primary">
                <SkeletonText noOfLines={2} spacing="4" />
              </Box>
            </Box>
          ))}
        </SimpleGrid>
      ) : groupDetails?.length > 0 ? (
        <SimpleGrid
          columns={
            isFullScreen
              ? groupDetails.length <= 4
                ? { base: 1, md: 2, lg: 2 }
                : { base: 1, md: 2, lg: 3 }
              : { base: 1, md: 2, lg: 3 }
          }
          spacing={isFullScreen ? 2 : 6}
          mt={4}
          ref={containerRef}
          gap={2}
        >
          {groupDetails.map((camera) => (
            // <CameraCard index={camera._id} camera={camera} page="Grouping" />
            <Box key={camera.deviceId} position="relative">
              <Box position="relative">
                {camera.status === "online" ? (
                  <Player
                    device={camera}
                    initialPlayUrl={
                      camera?.plan === "LIVE"
                        ? `https://${camera?.deviceId}.${camera?.p2purl}/flv/live_ch0_0.flv?verify=${camera?.token}`
                        : `wss://${camera?.mediaUrl}/jessica/DVR/RTSP-${camera?.deviceId}.flv`
                    }
                    width="100%"
                    style={getResponsivePlayerStyle()}
                    height="100%"
                    isNotMute={false}
                    showControls={false}
                  />
                ) : (
                  <Box
                    width="100%"
                    maxW="640px"
                    aspectRatio={16 / 9}
                    bg="gray.800"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    borderRadius="md"
                    color="red.400"
                    textAlign="center"
                    mx="auto"
                  >
                    <Text fontSize="xl" fontWeight="bold">
                      Camera seems to be offline
                    </Text>
                  </Box>
                )}
              </Box>
              <HStack
                justifyContent="space-between"
                alignItems="center"
                display={isFullScreen ? "none" : "flex"}
              >
                <Text fontWeight="bold" fontSize="sm" p={1}>
                  {camera.cameraName}
                </Text>
              </HStack>
            </Box>
          ))}
        </SimpleGrid>
      ) : (
        <NoCameraFound
          title={"Camera "}
          description="It looks like you have added any Cameras in this Group yet !"
        />
      )}
    </Box>
  );
};

export default GroupingView;
