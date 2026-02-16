import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Flex,
  Text,
  IconButton,
  SimpleGrid,
  useBreakpointValue,
  Skeleton,
  useColorModeValue,
  Tooltip,
  useDisclosure,
} from "@chakra-ui/react";
import { AiOutlineMessage, AiOutlineClose } from "react-icons/ai";
import { BsArrowsFullscreen } from "react-icons/bs";
import ArcisGpt from "./ArcisGpt";
import theme from "../theme";
import axios from "axios";
import Player from "../components/Player";
import { getAllCameras, getSingleCamera } from "../actions/cameraActions";
import NoCameraFound from "../components/NoCameraFound";
import ChakraPagination from "../components/ChakraPagination";

const ChatPanel = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [device, setDevice] = useState([]);
  const [deviceIds, setDeviceIds] = useState([]);
  const [videoUrl, setVideoUrl] = useState([]);
  const [videoName, setVideoName] = useState([]);
  const [noStream, setNoStream] = useState(false);
  const [loading, setLoading] = useState(true);
  const isMobile = window.innerWidth < 992;
  const [activePage, setActivePage] = useState(1);
  const [gridOption, setGridOption] = useState("2x2");
  const [gridLayout, setGridLayout] = useState(2);
  const [itemsPerPage, setItemsPerPage] = useState(4);

  const videoUrlRef = useRef([]); // ✅ Tracks the latest stream URLs to avoid duplicates

  const bgColor = useColorModeValue("custom.lightModeBg", "custom.darkModeBg");
  const shadowColor = useColorModeValue(
    "0 0 10px rgba(0,0,0,0.2)",
    "0 0 10px rgba(255,255,255,0.07)"
  );
  const iconColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const iconBg = useColorModeValue(
    theme.colors.custom.primary,
    theme.colors.custom.darkModePrimary
  );

  const handleOpen = () => onOpen();
  const handleClose = () => onClose();

  const handleGridChange = (e) => {
    const value = e.target.value;
    setGridOption(value);
    setActivePage(1);
    switch (value) {
      case "2x2":
        setGridLayout(2);
        setItemsPerPage(4);
        break;
      case "3x3":
        setGridLayout(3);
        setItemsPerPage(9);
        break;
      case "4x4":
        setGridLayout(4);
        setItemsPerPage(16);
        break;
      default:
        setGridLayout(2);
        setItemsPerPage(4);
    }
  };

  const handlePageChange = (page) => {
    setActivePage(page);
  };

  const fetchAllCameras = async () => {
    try {
      const response = await getAllCameras(1, 1000, "", "");
      const userDevices = response.cameras.map((camera) => camera.deviceId);
      setDeviceIds(userDevices);
    } catch (error) {
      console.error("Error fetching cameras:", error);
    }
  };

  const fetchStreamData = async () => {
    try {
      // console.log(
      //   `[${new Date().toLocaleTimeString()}] 🔄 Refetching stream data...`
      // );

      const response = await axios.get(
        "https://media.arcisai.io:443/rtmp/api/list"
      );
      const streamData = response.data;

      const filteredPaths = streamData.filter((item) =>
        deviceIds.some((deviceId) => item.StreamName.includes(deviceId))
      );

      const newItems = await Promise.all(
        filteredPaths.map(async (item) => {
          try {
            const pathKey = item.Path.split("RTSP-")[1];
            const nameResponse = await getSingleCamera(pathKey);
            const nameData = nameResponse.data;
            return {
              Path: item.Path.trim(),
              AppName: nameData.name || "Unknown",
            };
          } catch (err) {
            return { Path: item.Path.trim(), AppName: "Unknown" };
          }
        })
      );

      const existingPathSet = new Set(
        videoUrlRef.current.map((path) => path.trim())
      );
      const filteredNewItems = newItems.filter(
        (item) => !existingPathSet.has(item.Path)
      );

      if (filteredNewItems.length > 0) {
        // console.log("filteredNewItems", filteredNewItems);
        const newUrls = filteredNewItems.map((item) => item.Path);
        const newNames = filteredNewItems.map((item) => item.AppName);
        // console.log("newNames", newNames);

        setVideoUrl((prev) => {
          const updated = [...prev, ...newUrls];
          videoUrlRef.current = updated; // ✅ Sync ref
          return updated;
        });

        setVideoName((prev) => [...prev, ...newNames]);
        setNoStream(false);
      }

      if (videoUrlRef.current.length === 0 && filteredNewItems.length === 0) {
        setNoStream(true);
      }
    } catch (error) {
      console.error("Error fetching stream data:", error);
      setNoStream(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllCameras();
    const deviceInterval = setInterval(fetchAllCameras, 5 * 60 * 1000);
    return () => clearInterval(deviceInterval);
  }, []);

  useEffect(() => {
    if (deviceIds.length === 0) return;
    fetchStreamData(); // Initial fetch
    const interval = setInterval(fetchStreamData, 10000);
    return () => clearInterval(interval);
  }, [deviceIds]);

  const width = useBreakpointValue({ base: "100%" });
  const getResponsivePlayerStyle = () => ({
    width,
    height: "auto",
    aspectRatio: "16 / 9",
    borderRadius: "8px",
  });

  const startIndex = (activePage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUrls = videoUrl.slice(startIndex, endIndex);
  const paginatedNames = videoName.slice(startIndex, endIndex);
  const totalPages = Math.ceil(videoUrl.length / itemsPerPage);

  return (
    <Box
      maxW="1440px"
      mx="auto"
      height={isMobile ? "calc(100vh - 90px)" : "auto"}
    >
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexDirection={{ base: "column", md: "row" }}
      >
        <Text
          fontSize={{ base: "lg", md: "2xl" }}
          fontWeight="bold"
          display={{ base: "none", md: "none", lg: "block" }}
        >
          AI Feeds
        </Text>
        {totalPages > 1 && (
          <Flex justifyContent="space-between" alignItems="center" gap={2}>
            <ChakraPagination
              activePage={activePage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
            <select
              style={{
                backgroundColor: iconBg,
                width: "100%",
                borderRadius: "8px",
                padding: "0.5rem",
                paddingRight: "0.2rem",
              }}
              value={gridOption}
              onChange={handleGridChange}
            >
              <option value="2x2">2x2 Grid</option>
              <option value="3x3">3x3 Grid</option>
              <option value="4x4">4x4 Grid</option>
            </select>
            <Tooltip label="Fullscreen">
              <IconButton
                bg={bgColor}
                borderRadius="8px"
                icon={<BsArrowsFullscreen />}
                boxSize="10"
                variant="outline"
                aria-label="Fullscreen"
                _hover={{ borderColor: "gray.400" }}
              />
            </Tooltip>
          </Flex>
        )}
      </Box>

      {/* Stream View */}
      {loading ? (
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={2} mt={2}>
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} height="200px" borderRadius="md" />
          ))}
        </SimpleGrid>
      ) : noStream ? (
        <NoCameraFound
          title="AI Feeds"
          description="Check camera subscriptions or contact our support."
        />
      ) : (
        <SimpleGrid columns={gridLayout} spacing={2} mt={2}>
          {paginatedUrls.map((url, index) => (
            <Box key={index}>
              <Player
                device={device}
                style={getResponsivePlayerStyle()}
                initialPlayUrl={`https://media.arcisai.io/hdl/${url}.flv`}
                isNotMute={false}
                showControls={false}
              />
              {/* <Text fontWeight="bold" fontSize="xs" p={1}>
                {paginatedNames[index] || "Unknown"}
              </Text> */}
            </Box>
          ))}
        </SimpleGrid>
      )}

      {/* Floating Chat Button */}
      <IconButton
        position="fixed"
        bottom="15px"
        right="10px"
        bg={iconBg}
        color={iconColor}
        borderRadius="full"
        p={3}
        shadow="lg"
        onClick={isOpen ? handleClose : handleOpen}
        icon={isOpen ? <AiOutlineClose /> : <AiOutlineMessage />}
        aria-label="Chat Button"
      />

      {/* Slide-in Chat Panel */}
      <Box
        position="fixed"
        top="8.5vh"
        right="0.5vw"
        w="30%"
        h="auto"
        bg={bgColor}
        borderLeftRadius="lg"
        boxShadow={shadowColor}
        zIndex="10"
        overflowY="auto"
        opacity={isOpen ? 1 : 0}
        transform={isOpen ? "translateX(0)" : "translateX(100%)"}
        transition="all 0.4s ease"
        pointerEvents={isOpen ? "auto" : "none"}
        css={{
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        <ArcisGpt />
      </Box>
    </Box>
  );
};

export default ChatPanel;
