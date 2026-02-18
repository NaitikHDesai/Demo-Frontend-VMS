import {
  Box,
  Button,
  Checkbox,
  Divider,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Popover,
  PopoverArrow,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  SimpleGrid,
  Spinner,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Tag,
  Text,
  Toast,
  Tooltip,
  useBreakpointValue,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import { FiCalendar, FiDownload, FiMoreVertical } from "react-icons/fi";
import { PiSlidersHorizontalBold } from "react-icons/pi";
import NoEventsFound from "./NoEventsFound";
import Calendar from "./Calendar";
import { IoSearchOutline } from "react-icons/io5";
import theme from "../theme";
import { getOnlineCameras } from "../actions/cameraActions";
import { downloadEdgeVideo, edgeEvent } from "../actions/settingsActions";
import JessibucaPlayer from "react-jessibuca";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  InfoOutlineIcon,
} from "@chakra-ui/icons";
import GridViewSkeleton from "./Skeleton/GridViewSkeleton";
import { AiOutlineInfo } from "react-icons/ai";

function EdgeEvents() {
  const options = [
    { value: "0x2", label: "Motion Detection" },
    { value: "0x10", label: "Human Detection" },
    { value: "0x20", label: "Face Detection" },
    { value: "0x2000", label: "Line Crossing" },
    { value: "0x4000", label: "Region Enter" },
    { value: "0x8000", label: "Region Exit" },
    { value: "0x10000", label: "Intrude" },
    { value: "0x20000", label: "Un-Attended" },
    { value: "0x40000", label: "Object Remove" },
  ];
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const openVideoModal = () => setIsVideoModalOpen(true);
  const closeVideoModal = () => setIsVideoModalOpen(false);
  const todayDate = new Date().toISOString().split("T")[0];
  const [isDeviceIdInitialized, setIsDeviceIdInitialized] = useState(false); // Tracks if the default deviceId has been initialized
  const [pageNumber, setPageNumber] = useState(1); // Current page state
  const [onlineCamera, setOnlineCamera] = useState([]); // Total number of pages
  const [edgeEvents, setEdgeEvents] = useState([]); // Total number of pages
  const [deviceId, setDeviceId] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [selectedDeviceIds, setSelectedDeviceIds] = useState([]); // State for storing selected device IDs
  const [selectedEvents, setSelectedEvents] = useState(
    options.map((option) => option.value)
  ); // State for storing selected events
  const [selectedDate, setSelectedDate] = useState(todayDate);
  const [TypeFlags2, setTypeFlags2] = useState("0x7e032"); // Default value
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isApplied, setIsApplied] = useState(false);
  const [isEdgeModalOpen, setIsEdgeModalOpen] = useState(false); // Edge Event Filter Modal
  const [totalCameras, setTotalCameras] = useState(0);
  // State for setting Ai Cameras in Cloud :
  const [fromTime, setFromTime] = useState("00:00:00");
  const [toTime, setToTime] = useState("23:59:59");
  const isMobile = useBreakpointValue({ base: true, md: true, lg: false });
  const [edgeName, setEdgeName] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [edgePages, setEdgePages] = useState(1);
  const [isEditing, setIsEditing] = useState(false);
  const [jumpPage, setJumpPage] = useState("");
  const [tempSelectedDeviceIds, setTempSelectedDeviceIds] = useState([]);
  const [tempSelectedEvents, setTempSelectedEvents] = useState(
    options.map((option) => option.value)
  );
  const [tempFromTime, setTempFromTime] = useState("00:00:00");
  const [tempToTime, setTempToTime] = useState("23:59:59");
  const [search, setSearch] = useState("");
  const [cameraName, setCameraName] = useState("")
  const [cameraToken, setCameraToken] = useState("")
  const [selectedTimestamps, setSelectedTimestamps] = useState("")
  const [isDownloading, setIsDownloading] = useState(false)
  const filteredOnlineCameras = onlineCamera.filter((camera) =>
    camera.name.toLowerCase().includes(search.toLowerCase())
  );

  // Close functions for individual modals
  const closeEdgeModal = async () => {
    setIsEdgeModalOpen(false);
  };
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const hoverBg = useColorModeValue("custom.darkModePrimary", "custom.primary");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const textRevColor = useColorModeValue(
    "custom.darkModeText",
    "custom.lightModeText"
  );
  const hoverTextColor = useColorModeValue(
    "custom.darkModeText",
    "custom.lightModeText"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const borderColor = useColorModeValue(
    "custom.bottomNavText",
    "custom.primary"
  );

  const footerBorderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const tabBorderColor = useColorModeValue(
    "custom.primary",
    "custom.darkModeText"
  );

  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const infoBgColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const spinnerColor = useColorModeValue(
    theme.colors.custom.darkModePrimary,
    theme.colors.custom.primary
  );

  const checkboxColor = "custom.primary";

  const width = useBreakpointValue({ base: "100%" });

  const getResponsivePlayerStyle = () => ({
    width,
    height: "auto",
    aspectRatio: "16 / 9",
    borderRadius: "8px",
  });

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (newDate) => {
    setPageNumber(1);
    const date = new Date(newDate);
    const formattedDate = formatDate(date);
    // console.log("Selected Date:", formattedDate);
    setSelectedDate(formattedDate);
  };

  const handleEdgeClear = async () => {
    setSelectedDeviceIds([]);
    setSelectedEvents([]);
    // setFromTime("");
    // setToTime("");
    setPageNumber(1);
    setTypeFlags2("");
  };

  // ✅ STEP 1: Fetch Online Cameras and Initialize SelectedDeviceId
  const fetchOnlineCameras = async () => {
    setLoading(true);
    try {
      const onlineCameraData = await getOnlineCameras();
      setOnlineCamera(onlineCameraData.data);
      setTotalCameras(onlineCameraData.data.length);

      if (onlineCameraData.data.length > 0 && !isDeviceIdInitialized) {
        const defaultDeviceId = onlineCameraData.data[0].deviceId;
        const defaultEvents = ["0x7e032"];

        setSelectedDeviceIds([defaultDeviceId]);
        // setSelectedEvents(defaultEvents);
        setIsDeviceIdInitialized(true);

        // ✅ Call fetchEdgeData directly to avoid useEffect flicker
        await fetchEdgeData(
          [defaultDeviceId],
          defaultEvents,
          fromTime,
          toTime,
          1
        );
      } else {
        setEdgeEvents([]); // Handle empty camera list gracefully
      }
    } catch (error) {
      console.error("Failed to fetch online cameras:", error);
    } finally {
      setLoading(false);
    }
  };

  // fetch edge events
  // ✅ STEP 2: Fetch Edge Events
  const fetchEdgeData = async (
    overrideDeviceIds = selectedDeviceIds,
    overrideEvents = selectedEvents,
    overrideFromTime = fromTime,
    overrideToTime = toTime,
    overridePageNumber = pageNumber
  ) => {
    if (overrideDeviceIds.length === 0) {
      // console.log("hello override");
      setEdgeEvents([]);
      // setTypeFlags2("");
      return;
    }

    setLoading(true);
    try {
      const activeDeviceId = overrideDeviceIds[0];
      const date = selectedDate || new Date().toISOString().split("T")[0]; // Default to today's date if no date is selected

      const p2porigin = "torqueverse.dev";
      const pageSize = 6;

      const response = await edgeEvent(
        activeDeviceId,
        overridePageNumber,
        date,
        p2porigin,
        TypeFlags2,
        pageSize,
        overrideFromTime,
        overrideToTime
      );

      if (Array.isArray(response.Item) && response.Item.length > 0) {
        setEdgeEvents(response.Item);
        setEdgeName(response.deviceId);
        setCameraName(response.cameraName)
        setCameraToken(response.token)
        if (overridePageNumber === 1) {
          setEdgePages(response.totalPages);
        }
      } else {
        setEdgeEvents([]);
      }
    } catch (error) {
      console.error("Failed to fetch edge data:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ APPLY FILTERS — Call fetchEdgeData with latest temp values
  const handleEdgeApply = async () => {
    setSelectedDeviceIds(tempSelectedDeviceIds);
    setSelectedEvents(tempSelectedEvents);
    setFromTime(tempFromTime);
    setToTime(tempToTime);
    setPageNumber(1);

    try {
      await fetchEdgeData(
        tempSelectedDeviceIds,
        tempSelectedEvents,
        tempFromTime,
        tempToTime,
        1
      );
      setIsEdgeModalOpen(false);
      setError(null);
    } catch (error) {
      setError("An error occurred while fetching data. Please try again.");
    }
  };

  const handleTempCheckboxChange = (event) => {
    const { value, checked } = event.target;
    setTempSelectedDeviceIds((prevIds) =>
      checked ? [...prevIds, value] : prevIds.filter((id) => id !== value)
    );
  };

  const handleTempEventCheckboxChange = (event) => {
    const { value, checked } = event.target;

    setTempSelectedEvents((prevEvents) => {
      const updatedEvents = checked
        ? [...prevEvents, value]
        : prevEvents.filter((v) => v !== value);

      // Bitwise OR all selected hex values
      const bitwiseSum = updatedEvents.reduce(
        (acc, curr) => acc | parseInt(curr, 16),
        0
      );
      // console.log("Bitwise Sum:", bitwiseSum.toString(16));
      // Convert back to hex string (optional)
      setTypeFlags2("0x" + bitwiseSum.toString(16));

      return updatedEvents;
    });
  };

  const handleReset = async () => {
    setFromTime("00:00:00");
    setToTime("23:59:59");
    setPageNumber(1);
    // fetchEdgeData();
    setIsApplied(false);
  };

  const handleTimeApply = async () => {
    setPageNumber(1);
    fetchEdgeData();
    setIsApplied(true);
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= edgePages) {
      setPageNumber(page);
    }
  };

  const handleJumpToPage = () => {
    const pageNumber = Number(jumpPage);
    if (pageNumber >= 1 && pageNumber <= edgePages) {
      handlePageChange(pageNumber);
      setJumpPage("");
    }
    setIsEditing(false); // Exit edit mode
  };

  const showToast = (() => {
    const activeToasts = new Set();

    return (msg, status, id = msg) => {
      if (activeToasts.has(id)) return;

      activeToasts.add(id);

      Toast({
        id,
        description: msg,
        status: status,
        duration: 1500,
        position: "bottom-center",
        isClosable: true,
        onCloseComplete: () => {
          activeToasts.delete(id);
        },
      });
    };
  })();

  const handleEdgeDownload = async (timeStart, timeEnd, deviceId) => {
    try {
      setIsDownloading(true);
      const result = await downloadEdgeVideo(
        deviceId,
        timeStart,
        timeEnd
      );
    }
    catch (err) {
      console.error("Unexpected error during download:", err);
    }
    finally {
      setIsDownloading(false);
    }
  }

  useEffect(() => {
    fetchOnlineCameras(); // On mount
  }, []);

  useEffect(() => {
    if (isDeviceIdInitialized && selectedDeviceIds.length > 0) {
      fetchEdgeData(); // On device/filter/date/time/page change
    }
  }, [selectedEvents, selectedDate, pageNumber]);

  useEffect(() => {
    if (selectedDeviceIds.length === 0 && selectedEvents.length === 0) {
      fetchEdgeData();
    }
  }, [selectedDeviceIds, selectedEvents]);

  useEffect(() => {
    if (fromTime === "00:00:00" && toTime === "23:59:59") {
      fetchEdgeData();
    }
  }, [fromTime, toTime]);

  useEffect(() => {
    fetchEdgeData();
  }, [selectedDate, pageNumber]);

  return (
    <>
      {isDownloading && (
        <Box
          position="fixed"
          top="0"
          left="0"
          w="100vw"
          h="100vh"
          bg="rgba(0, 0, 0, 0.5)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          zIndex="modal"
        >
          <VStack spacing={4}>
            <Spinner
              thickness="4px"
              speed="0.65s"
              emptyColor="gray.200"
              color={spinnerColor}
              size="xl"
            />
            <Text color="white" fontSize="lg" fontWeight="bold">
              Downloading...
            </Text>
          </VStack>
        </Box>
      )}
      {/* Calender & Heading s */}
      <Flex
        alignItems="center"
        justifyContent="space-between"
        mt={1}
        display={{ base: "none", md: "none", lg: "flex" }}
      >
        <Box>
          <HStack justify="normal" align="center">
            <Text
              color={textColor}
              fontSize="20px"
              fontWeight="700"
              lineHeight="32px"
            >
              Edge Events
            </Text>
            <Tooltip
              label="Filters first online camera with all detections by default."
              fontSize="12px"
              hasArrow
              placement="top"
            >
              <IconButton
                aria-label="More info"
                icon={<AiOutlineInfo />}
                color={textColor}
                fontSize={"sm"}
                bg={infoBgColor}
                borderRadius={"full"}
                size="xs"
                // ml={2}
                variant="ghost"
              />
            </Tooltip>
          </HStack>
          <Text
            color={secondaryTextColor}
            fontFamily="Inter"
            fontSize="12px"
            fontWeight="400"
            lineHeight="24px"
          >
            List of Edge Events triggered by camera
          </Text>
        </Box>

        <Calendar onDateChange={handleDateChange} />
      </Flex>

      {/* Filter Modal, from & to */}
      <HStack spacing={4} mt={2} justifyContent="space-between">
        <HStack
          spacing={4}
          justifyContent={"space-between"}
          display={"flex"}
          alignItems={"center"}
          width={"100%"}
        >
          <Flex gap={3}>
            <Button
              backgroundColor={bgColor}
              color={textColor}
              gap={2}
              size={"sm"}
              _hover={{
                backgroundColor: "none",
              }}
              onClick={() => {
                setTempSelectedDeviceIds(selectedDeviceIds);
                setTempSelectedEvents(selectedEvents);
                setTempFromTime(fromTime);
                setTempToTime(toTime);
                setIsEdgeModalOpen(true);
              }}
              cursor={"pointer"}
            >
              <Icon as={PiSlidersHorizontalBold} />
              Filters
            </Button>
            {(selectedDeviceIds.length > 0 || selectedEvents.length > 0) && (
              <Tag
                border={"1px solid"}
                color={secondaryTextColor}
                borderColor={secondaryTextColor}
                variant={"unstyled"}
                cursor={"pointer"}
                onClick={() => {
                  handleEdgeClear();
                }}
              >
                Clear
              </Tag>
            )}
          </Flex>
          {isMobile && (
            <Popover placement="bottom-start">
              <PopoverTrigger>
                <IconButton
                  aria-label="Select Date"
                  icon={<FiCalendar size={20} />}
                  variant="outline"
                  size="md" // Increases touch area for better usability
                />
              </PopoverTrigger>
              <PopoverContent w="fit-content" minW="250px" p={2} zIndex={10}>
                <PopoverArrow />
                <PopoverBody>
                  <DatePicker
                    selected={selectedDate}
                    onChange={handleDateChange}
                    inline
                    maxDate={new Date()} // Disable future dates
                  />
                </PopoverBody>
              </PopoverContent>
            </Popover>
          )}
        </HStack>

        <HStack
          // spacing={20}
          alignItems="center"
          display={{ base: "none", md: "none", lg: "flex" }}
          direction="column"
          gap={1}
        >
          <Box width="100%">
            <Text fontWeight={"550"} fontSize={"14px"}>
              From
            </Text>
            <Input
              type="time"
              step="1"
              value={fromTime}
              onChange={(e) => {
                setFromTime(e.target.value);
                setIsApplied(false); // Show Apply button if changed
              }}
              size="lg"
              width="136px"
              height="auto"
              fontSize="md"
              borderRadius={"8px"}
              border={"1px solid"}
              borderColor={secondaryTextColor}
            />
          </Box>
          <Box width="100%">
            <Text fontWeight={"550"} fontSize={"14px"}>
              To
            </Text>
            <Input
              type="time"
              step="1"
              value={toTime}
              onChange={(e) => {
                setToTime(e.target.value);
                setIsApplied(false); // Show Apply button if changed
              }}
              size="lg" // Change size to 'lg' for larger input
              width="136px" // Set the width of the input
              height="auto" // Set the height of the input
              fontSize="md" // Increase font size for better visibility
              borderRadius={"8px"}
              border={"1px solid"}
              borderColor={secondaryTextColor}
            />
          </Box>
          <Button
            alignItems="center"
            px={5}
            backgroundColor={bgColor}
            color={textColor}
            size="sm"
            mt="auto"
            onClick={isApplied ? handleReset : handleTimeApply}
            isDisabled={!fromTime && !toTime} // Greyout Apply only if both are empty
          >
            {isApplied ? "Reset" : "Apply"}
          </Button>
        </HStack>
      </HStack>

      {/* Edge Event Grid */}
      {loading ? (
        <GridViewSkeleton />
      ) : (
        <>
          {Array.isArray(edgeEvents) && edgeEvents.length > 0 ? (
            <>
              <SimpleGrid
                columns={{ base: 1, sm: 2, md: 2, lg: 3 }}
                spacing={6}
                mt={{ base: 3, md: 4 }}
                width={"100%"}
              >
                {edgeEvents.map((img, index) => (
                  <Box
                    key={`${img?.TimeStart}_${img?.TimeEnd}_${index}`} // Use a fallback if `img.id` is missing
                    borderRadius="8px"
                    overflow="hidden"
                    w={"auto"}
                    flexShrink={0}
                  // onClick={() => {
                  //   // Generate video URL with default origin
                  //   const url = `https://${deviceId}.torqueverse.dev/flv/pb?pb_${img?.TimeStart}_${img?.TimeEnd}_ch0_0.flv?verify=a/b4Znt+OFGrYtmHw0T16Q==`;
                  //   setVideoUrl(url);
                  //   setIsVideoModalOpen(true);
                  // }}
                  // _hover={{ cursor: "pointer" }} // Optionally, change cursor to pointer on hover
                  >
                    {/* Image section */}
                    <Box position="relative" w="100%">
                      <Image
                        src={img?.imageUrl || "./images/icon2.png"} // Fallback if `img.imageUrl` is missing
                        alt={img?.title || "Event Image"} // Fallback if `img.title` is missing
                        width="100%"
                        borderRadius="8px 8px 0 0"
                        height={["200px", "242px"]}
                        objectFit="cover"
                        onClick={() => {
                          // Generate video URL with default origin
                          const url = `https://${selectedDeviceIds[0]}.torqueverse.dev/flv/pb?pb_${img?.TimeStart}_${img?.TimeEnd}_ch0_0.flv?verify=${cameraToken}`;
                          setVideoUrl(url);
                          setSelectedTimestamps({ start: img.TimeStart, end: img.TimeEnd });
                          setIsVideoModalOpen(true);
                        }}
                        cursor={"pointer"}
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                        loading="lazy"
                      />

                      {/* Event type icons */}
                      <Box
                        position="absolute"
                        top="8px"
                        right="8px"
                        display="flex"
                        gap="4px"
                      >
                        {Array.isArray(img?.eventTypes) &&
                          img?.eventTypes.map((type, index) => (
                            <Box
                              key={index}
                              bg={type?.color || "gray"} // Fallback color if `type.color` is missing
                              borderRadius="full"
                              width="10px"
                              height="10px"
                            />
                          ))}
                      </Box>
                    </Box>

                    {/* Camera name and details */}
                    <Box bg={bgColor} p={2} fontSize={"14px"}>
                      <Flex justifyContent="space-between" alignItems="center">
                        <Box>
                          {/* <Text fontWeight="bold">{edgeName}</Text>{" "} */}
                          {/* Fallback if `img.deviceName` is missing */}
                          <Text><b> Camera Name: </b> {cameraName || "N/A"}</Text>{" "}
                          <Text><b> Type: </b> {img?.Type || "N/A"}</Text>{" "}
                          {/* Fallback if `img.Type` is missing */}
                          {/* <Text color="gray.500" fontSize="sm">
                        Duration:{" "}
                        {img?.TimeStart && img?.TimeEnd
                          ? (() => {
                              const totalSeconds = img.TimeEnd - img.TimeStart;
                              const hours = Math.floor(totalSeconds / 3600);
                              const minutes = Math.floor(
                                (totalSeconds % 3600) / 60
                              );
                              const seconds = Math.floor(totalSeconds % 60);

                              let timeString = "";

                              if (hours > 0) {
                                timeString += `${hours} hours `;
                              }
                              if (minutes > 0 || hours > 0) {
                                timeString += `${minutes} minutes `;
                              }
                              timeString += `${seconds} seconds`;

                              return timeString.trim();
                            })()
                          : "Invalid time"}
                      </Text> */}
                          <Text color={textColor} fontSize="sm">
                            <b> Time: </b>{" "}
                            {img?.TimeStart && img?.TimeEnd
                              ? (() => {
                                const offsetMs = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in ms
                                const startDate = new Date(
                                  img.TimeStart * 1000 - offsetMs
                                ); // assuming seconds
                                const endDate = new Date(
                                  img.TimeEnd * 1000 - offsetMs
                                ); // assuming seconds

                                const options = {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  second: "2-digit",
                                  hour12: true,
                                };

                                const startAdjusted =
                                  startDate.toLocaleString("en-IN", options);
                                const endAdjusted = endDate.toLocaleString(
                                  "en-IN",
                                  options
                                );

                                return `${startAdjusted} - ${endAdjusted}`;
                              })()
                              : "Invalid time"}
                          </Text>
                        </Box>

                        {/* Dropdown with options */}
                        <Menu autoSelect={false} bg={textRevColor}>
                          <MenuButton
                            as={IconButton}
                            icon={<FiMoreVertical />}
                            variant="unstyled"
                            size="md"
                            fontSize={"xl"}
                            mr={-2}
                            aria-label="Options"
                          />
                          <MenuList>
                            <MenuItem
                              onClick={() =>
                                handleEdgeDownload(
                                  img?.TimeStart,
                                  img?.TimeEnd,
                                  selectedDeviceIds[0]
                                )}
                            >
                              Download
                            </MenuItem>
                            {/* <MenuItem
                              onClick={() =>
                                console.log("Generate Report Clicked")
                              }
                            >
                              Generate Report
                            </MenuItem> */}
                          </MenuList>
                        </Menu>
                      </Flex>
                    </Box>
                  </Box>
                ))}
              </SimpleGrid>

              {/* Pagination */}
              {edgePages > 1 && (
                <Flex
                  mt={4}
                  width={"100%"}
                  alignItems={"center"}
                  justifyContent={"center"}
                  gap={{ base: 1, md: 2 }}
                >
                  <Flex gap={{ base: 1, md: 2 }} align="center">
                    <Tooltip label="First Page">
                      <IconButton
                        aria-label="First Page"
                        icon={<ArrowLeftIcon />}
                        onClick={() => handlePageChange(1)}
                        isDisabled={pageNumber === 1}
                        size={{ base: "xs", md: "sm" }}
                        display={{ base: "none", md: "none", lg: "flex" }}
                      />
                    </Tooltip>
                    <Tooltip label="Previous Page">
                      <IconButton
                        aria-label="Previous Page"
                        icon={<ChevronLeftIcon />}
                        onClick={() => handlePageChange(pageNumber - 1)}
                        isDisabled={pageNumber === 1}
                        size="sm"
                      />
                    </Tooltip>
                    <Text fontSize="md">
                      <Text as="span">{pageNumber}</Text> of {edgePages}
                    </Text>
                    <Tooltip label="Next Page">
                      <IconButton
                        aria-label="Next Page"
                        icon={<ChevronRightIcon />}
                        onClick={() => handlePageChange(pageNumber + 1)}
                        isDisabled={pageNumber === edgePages}
                        size="sm"
                      />
                    </Tooltip>
                    <Tooltip label="Last Page">
                      <IconButton
                        aria-label="Last Page"
                        icon={<ArrowRightIcon />}
                        onClick={() => handlePageChange(edgePages)}
                        isDisabled={pageNumber === edgePages}
                        size={{ base: "xs", md: "sm" }}
                        display={{ base: "none", md: "none", lg: "flex" }}
                      />
                    </Tooltip>
                  </Flex>

                  {/* Go to Page Input */}
                  <Flex alignItems="center" gap="2">
                    <Text fontSize="md">Go to</Text>
                    <Input
                      fontSize="md"
                      type="number"
                      value={jumpPage}
                      onChange={(e) => setJumpPage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleJumpToPage();
                      }}
                      borderColor={secondaryTextColor}
                      _focus={{
                        borderColor: focusColor,
                        boxShadow: ` 0 0 0 0.5px ${focusColor}`,
                      }}
                      _hover={{
                        boxShadow: `0 0 0 0.5px ${focusColor}`, // show shadow on hover
                        borderColor: focusColor, // keep border unchanged
                      }}
                      width={{ base: "40px", md: "50px" }}
                      textAlign="center"
                      p={1}
                      height={{ base: "30px", md: "30px" }}
                    />
                    <Text fontSize="md">Page</Text>
                    <Button
                      onClick={handleJumpToPage}
                      display={{ base: "none", md: "none", lg: "flex" }}
                      size={{ base: "xs", md: "sm" }}
                      disabled={loading}
                    >
                      Go
                    </Button>
                  </Flex>
                </Flex>
              )}
            </>
          ) : (
            <NoEventsFound
              title={"Edge "}
              description="Please check back later or try a different filter."
            />
          )}
        </>
      )}

      {/* Edge filters */}
      {!isMobile ? (
        <Modal
          isOpen={isEdgeModalOpen}
          onClose={closeEdgeModal}
          isCentered
          size={"lg"}
        >
          <ModalOverlay bg={modalOverlayBg} />
          {/* <ModalContent maxW="650px" maxH="80vh"> */}
          <ModalContent
            borderRadius="8px" // Add border radius for rounded corners
            boxShadow={modalBoxShadow}
            w={{ base: "90%", md: "100%", lg: "100%" }}
            bg={modalBg}
            color={textColor}
            maxW="656px"
            h="675px"
          >
            <ModalHeader
              textAlign="center"
              p={1}
              mt={3}
              fontSize={"md"}
              fontWeight="bold"
              color={textColor}
            >
              Filters
            </ModalHeader>
            {/* <ModalCloseButton /> */}
            <ModalBody overflowY="hidden">
              <Tabs variant="unstyled">
                <TabList>
                  <Tab
                    _selected={{
                      fontWeight: "bold",
                      borderBottom: "4px solid",
                      borderColor: secondaryTextColor,
                      fontSize: "md",
                    }}
                    fontSize={"md"}
                    fontWeight={"400"}
                  >
                    Cameras
                  </Tab>
                  <Tab
                    _selected={{
                      fontWeight: "bold",
                      borderBottom: "4px solid",
                      borderColor: secondaryTextColor,
                      fontSize: "md",
                    }}
                    fontSize={"md"}
                    fontWeight={"400"}
                  >
                    Event Type
                  </Tab>
                </TabList>
                <TabPanels>
                  <TabPanel p={0} pt={4}>
                    <Box width="100%">
                      <Flex
                        justifyContent={"space-between"}
                        alignItems={"center"}
                      >
                        <InputGroup maxW="60%">
                          <InputLeftElement>
                            <IconButton
                              icon={
                                <IoSearchOutline
                                  size="22px"
                                  fontWeight={"bold"}
                                  color={textColor}
                                />
                              }
                              // onClick={(e) => fetchAllCameras(page, 6, search)}
                              variant="ghost"
                              aria-label="Search"
                              _hover={{ bg: "transparent" }} // Remove background on hover
                              _focus={{ boxShadow: "none" }} // Remove focus outline
                              _active={{ bg: "transparent" }} // Remove background on active state
                            />
                          </InputLeftElement>
                          <Input
                            placeholder="Search camera"
                            _placeholder={{
                              color: secondaryTextColor,
                              fontSize: "15px",
                            }}
                            _focus={{
                              borderColor: focusColor,
                              boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                            }}
                            _hover={{
                              boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                              borderColor: focusColor, // keep border unchanged
                            }}
                            borderColor={secondaryTextColor}
                            borderRadius={"10px"}
                            color={textColor}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                          />
                        </InputGroup>
                        <span
                          style={{
                            textDecoration: "underline",
                            color: { secondaryTextColor },
                            fontSize: "14px",
                          }}
                        >
                          Max 1
                        </span>
                        <span
                          style={{
                            textDecoration: "underline",
                            color: { secondaryTextColor },
                            fontSize: "14px",
                            cursor: "pointer",
                          }}
                          variant={"unstyled"}
                          _hover={{ textDecoration: "none" }}
                          onClick={() => {
                            setTempSelectedDeviceIds([]);
                          }}
                          disabled={tempSelectedDeviceIds.length === 0}
                        >
                          Deselect all
                        </span>
                      </Flex>

                      <Text
                        fontSize="md"
                        fontWeight="bold"
                        display={"flex"}
                        mt={3}
                      >
                        Total Online Camera(
                        {search ? filteredOnlineCameras.length : totalCameras})
                      </Text>
                      <SimpleGrid
                        columns={3}
                        spacing={4}
                        mt={3}
                        px={3}
                        maxH={"40vh"}
                        overflowY={"auto"}
                        sx={{
                          "&::-webkit-scrollbar": {
                            width: "4px",
                          },
                          "&::-webkit-scrollbar-thumb": {
                            background: "rgba(0,0,0,0.5)",
                            borderRadius: "4px",
                          },
                          "&::-webkit-scrollbar-track": {
                            background: "transparent",
                          },
                        }}
                      >
                        {filteredOnlineCameras.map((camera) => (
                          <Flex
                            gap={2}
                            justifyContent={"flex-start"}
                            alignItems={"center"}
                          >
                            <Checkbox
                              key={camera.p2purl}
                              value={camera.deviceId}
                              mb={2}
                              onChange={handleTempCheckboxChange}
                              isChecked={tempSelectedDeviceIds.includes(
                                camera.deviceId
                              )}
                              isDisabled={
                                tempSelectedDeviceIds.length >= 1 &&
                                !tempSelectedDeviceIds.includes(camera.deviceId)
                              }
                              sx={{
                                "& .chakra-checkbox__control": {
                                  _checked: {
                                    bg: checkboxColor, // Background color when checked
                                    borderColor: checkboxColor, // Border color when checked
                                    color: "black",
                                  },
                                },
                              }}
                            >
                              <Box whiteSpace="normal" wordBreak="break-word">
                                {camera.name}
                              </Box>
                            </Checkbox>
                          </Flex>
                        ))}
                      </SimpleGrid>
                    </Box>
                  </TabPanel>
                  <TabPanel p={0} pt={4}>
                    <Flex
                      justifyContent={"space-between"}
                      alignItems={"center"}
                      mb={4}
                    >
                      <Text
                        fontSize="md"
                        fontWeight="bold"
                        display={"flex"}
                        ml={2}
                      >
                        Select Event Type{" "}
                      </Text>

                      <Flex gap={5}>
                        <span
                          fontSize="sm"
                          style={{
                            textDecoration: "underline",
                            color: { secondaryTextColor },
                            cursor: "pointer",
                            fontSize: "14px",
                          }}
                          _hover={{ textDecoration: "none" }}
                          onClick={() => {
                            setTempSelectedEvents(
                              options.map((option) => option.value)
                            );
                            setTypeFlags2("0x7e032");
                          }}
                          disabled={
                            tempSelectedEvents.length === options.length
                          }
                        >
                          Select all
                        </span>
                        <span
                          fontSize="sm"
                          style={{
                            textDecoration: "underline",
                            color: { secondaryTextColor },
                            cursor: "pointer",
                            fontSize: "14px",
                          }}
                          _hover={{ textDecoration: "none" }}
                          onClick={() => {
                            setTempSelectedEvents([]);
                            setTypeFlags2("");
                          }}
                          disabled={tempSelectedEvents.length === 0}
                        >
                          Deselect all
                        </span>
                      </Flex>
                    </Flex>
                    <SimpleGrid columns={3} spacing={4} mt={1} px={3}>
                      {options.map((option) => (
                        <Flex
                          gap={2}
                          justifyContent={"flex-start"}
                          alignItems={"center"}
                        >
                          <Checkbox
                            key={option.value}
                            value={option.value}
                            onChange={handleTempEventCheckboxChange}
                            isChecked={tempSelectedEvents.includes(
                              option.value
                            )}
                            sx={{
                              "& .chakra-checkbox__control": {
                                _checked: {
                                  bg: checkboxColor, // Background color when checked
                                  borderColor: checkboxColor, // Border color when checked
                                  color: "black",
                                },
                              },
                            }}
                          >
                            {option.label}
                          </Checkbox>
                        </Flex>
                      ))}
                    </SimpleGrid>
                  </TabPanel>
                </TabPanels>
              </Tabs>
            </ModalBody>
            <Box
              mt={4}
              borderBottomWidth="2px"
              borderBottomStyle="solid"
              borderColor={footerBorderColor}
            />
            <ModalFooter>
              <Flex
                justify="center"
                width="100%"
                gap={3}
                flexDirection={"column"}
              >
                <Flex justify="center" width="100%" gap={3}>
                  <Button
                    size={"sm"}
                    fontSize={"sm"}
                    border="1px"
                    w="144px"
                    h={"34px"}
                    background="0"
                    color={closeColor}
                    borderColor={closeColor}
                    _hover={{ background: "none" }}
                    onClick={closeEdgeModal}
                    borderRadius={"8px"}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleEdgeApply}
                    w="144px"
                    h={"34px"}
                    size={"sm"}
                    fontSize={"sm"}
                    background={bgColor}
                    color={textColor}
                    fontWeight={"normal"}
                    _hover={{ background: hoverBg, color: hoverTextColor }}
                    disabled={
                      tempSelectedDeviceIds.length === 0 &&
                      tempSelectedEvents.length === 0
                    }
                    borderRadius={"8px"}
                  >
                    Apply Filters
                  </Button>
                </Flex>
              </Flex>
            </ModalFooter>
          </ModalContent>
        </Modal>
      ) : (
        // Drawer For Edge
        <Drawer
          isOpen={isEdgeModalOpen}
          placement="bottom"
          onClose={closeEdgeModal}
        >
          <DrawerOverlay />
          <DrawerContent borderTopRadius="md" h="650px" bg={modalBg}>
            <DrawerHeader textAlign="center" fontSize="md">
              Filter
            </DrawerHeader>
            <DrawerBody>
              <Tabs variant="unstyled">
                <TabList>
                  <Tab
                    _selected={{
                      fontWeight: "bold",
                      borderBottom: "4px solid",
                      borderColor: secondaryTextColor,
                      fontSize: "sm",
                    }}
                    fontSize={{ base: "sm", md: "md" }}
                    fontWeight={"400"}
                  >
                    Cameras
                  </Tab>
                  <Tab
                    _selected={{
                      fontWeight: "bold",
                      borderBottom: "4px solid",
                      borderColor: secondaryTextColor,
                      fontSize: "sm",
                    }}
                    fontSize={{ base: "sm", md: "md" }}
                    fontWeight={"400"}
                  >
                    Event Type
                  </Tab>

                  <Tab
                    _selected={{
                      fontWeight: "bold",
                      borderBottom: "4px solid",
                      borderColor: secondaryTextColor,
                      fontSize: "sm",
                    }}
                    fontSize={{ base: "sm", md: "md" }}
                    fontWeight={"400"}
                  >
                    Time
                  </Tab>
                </TabList>
                <TabPanels>
                  <TabPanel p={0} pt={4}>
                    <Box width="100%">
                      <InputGroup maxW="100%">
                        <InputLeftElement>
                          <IconButton
                            icon={<IoSearchOutline size="18px" />}
                            // onClick={(e) => fetchAllCameras(page, 6, search)}
                            variant="ghost"
                            aria-label="Search"
                            _hover={{ bg: "transparent" }} // Remove background on hover
                            _focus={{ boxShadow: "none" }} // Remove focus outline
                            _active={{ bg: "transparent" }} // Remove background on active state
                          />
                        </InputLeftElement>
                        <Input
                          placeholder="Search camera"
                          _placeholder={{
                            color: secondaryTextColor,
                            fontSize: "15px",
                          }}
                          _focus={{
                            borderColor: focusColor,
                            boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                          }}
                          _hover={{
                            boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                            borderColor: focusColor, // keep border unchanged
                          }}
                          borderColor={secondaryTextColor}
                          borderRadius={"10px"}
                          color={textColor}
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </InputGroup>

                      <Flex
                        justifyContent={"space-between"}
                        alignItems={"center"}
                        mt={3}
                        mb={3}
                      >
                        <Text fontSize="sm" fontWeight="bold">
                          Total Online Camera(
                          {search ? filteredOnlineCameras.length : totalCameras}
                          )
                        </Text>

                        <Flex
                          justifyContent={"space-between"}
                          alignItems={"center"}
                        >
                          <span
                            style={{
                              textDecoration: "underline",
                              color: secondaryTextColor,
                              fontSize: "14px",
                              marginRight: "10px",
                            }}
                          >
                            Max 1
                          </span>
                          <span
                            style={{
                              textDecoration: "underline",
                              color: secondaryTextColor,
                              fontSize: "14px",
                            }}
                            _hover={{ textDecoration: "none" }}
                            onClick={() => setTempSelectedDeviceIds([])}
                            disabled={tempSelectedDeviceIds.length === 0}
                          >
                            Deselect all
                          </span>
                        </Flex>
                      </Flex>
                      <SimpleGrid columns={1} spacing={4} mt={3} px={3}>
                        {filteredOnlineCameras.map((camera) => (
                          <Flex
                            gap={2}
                            justifyContent={"flex-start"}
                            alignItems={"center"}
                            fontSize={"sm"}
                          >
                            <Checkbox
                              key={camera.p2purl}
                              value={camera.deviceId}
                              // mb={2}
                              onChange={handleTempCheckboxChange}
                              isChecked={tempSelectedDeviceIds.includes(
                                camera.deviceId
                              )}
                              isDisabled={
                                tempSelectedDeviceIds.length >= 1 &&
                                !tempSelectedDeviceIds.includes(camera.deviceId)
                              }
                              sx={{
                                "& .chakra-checkbox__control": {
                                  _checked: {
                                    bg: checkboxColor, // Background color when checked
                                    borderColor: checkboxColor, // Border color when checked
                                    color: "black",
                                  },
                                },
                              }}
                            >
                              <Box whiteSpace="normal" wordBreak="break-word">
                                {camera.name}
                              </Box>
                            </Checkbox>
                          </Flex>
                        ))}
                      </SimpleGrid>
                    </Box>
                  </TabPanel>

                  <TabPanel p={0} pt={4}>
                    <Flex
                      justifyContent={"space-between"}
                      alignItems={"center"}
                    >
                      <Text
                        fontSize="sm"
                        fontWeight="bold"
                        display={"flex"}
                      // mt={4}
                      >
                        Select Event Type{" "}
                      </Text>
                      <Flex
                        justifyContent={"space-between"}
                        alignItems={"center"}
                      >
                        <span
                          style={{
                            textDecoration: "underline",
                            color: secondaryTextColor,
                            fontSize: "14px",
                            marginRight: "10px",
                          }}
                          _hover={{ textDecoration: "none" }}
                          onClick={() => {
                            setTempSelectedEvents(
                              options.map((option) => option.value)
                            );
                            setTypeFlags2("0x7e032");
                          }}
                          disabled={
                            tempSelectedEvents.length === options.length
                          }
                        >
                          Select all
                        </span>
                        <span
                          variant={"link"}
                          style={{
                            textDecoration: "underline",
                            color: secondaryTextColor,
                            fontSize: "14px",
                          }}
                          _hover={{ textDecoration: "none" }}
                          onClick={() => setTempSelectedEvents([])}
                          disabled={tempSelectedEvents.length === 0}
                        >
                          Deselect all
                        </span>
                      </Flex>
                    </Flex>
                    <SimpleGrid columns={1} spacing={4} mt={3} px={3}>
                      {options.map((option) => (
                        <Flex
                          gap={2}
                          justifyContent={"flex-start"}
                          alignItems={"center"}
                        >
                          <Checkbox
                            key={option.value}
                            value={option.value}
                            onChange={handleTempEventCheckboxChange}
                            isChecked={tempSelectedEvents.includes(
                              option.value
                            )}
                            sx={{
                              "& .chakra-checkbox__control": {
                                _checked: {
                                  bg: checkboxColor, // Background color when checked
                                  borderColor: checkboxColor, // Border color when checked
                                  color: "black",
                                },
                              },
                            }}
                          >
                            {option.label}
                          </Checkbox>
                        </Flex>
                      ))}
                    </SimpleGrid>
                  </TabPanel>

                  <TabPanel p={0} pt={4}>
                    <Flex>
                      <Box width="100%">
                        <Text fontWeight={"550"} fontSize={"14px"}>
                          From
                        </Text>
                        <Input
                          type="time"
                          step={1}
                          value={tempFromTime}
                          onChange={(e) => setTempFromTime(e.target.value)}
                          size="lg"
                          width="145px"
                          height="30px"
                          fontSize="lg"
                          borderRadius={"8px"}
                          border={"1px solid"}
                          borderColor={secondaryTextColor}
                        />
                      </Box>
                      <Box width="100%" gap={2}>
                        <Text fontWeight={"550"} fontSize={"14px"}>
                          To
                        </Text>
                        <Input
                          type="time"
                          step={1}
                          value={tempToTime}
                          onChange={(e) => setTempToTime(e.target.value)}
                          size="lg" // Change size to 'lg' for larger input
                          width="145px" // Set the width of the input
                          height="30px" // Set the height of the input
                          fontSize="lg" // Increase font size for better visibility'
                          borderRadius={"8px"}
                          border={"1px solid"}
                          borderColor={secondaryTextColor}
                        />
                      </Box>
                    </Flex>
                  </TabPanel>
                </TabPanels>
              </Tabs>
            </DrawerBody>

            <DrawerFooter
              justifyContent="space-evenly"
              gap={4}
              borderTopWidth="1px"
              borderTopStyle="solid"
              borderColor={footerBorderColor}
              py={2}
            >
              <Button
                flex={1}
                onClick={closeEdgeModal}
                border="1px"
                background="transparent"
                color={closeColor}
                borderColor={closeColor}
                _hover={{ background: "none" }}
                h={"34px"}
                w={"144px"}
              >
                Close
              </Button>
              <Button
                flex={1}
                bg={bgColor}
                onClick={handleEdgeApply}
                h={"34px"}
                w={"144px"}
                color={textColor}
                fontWeight={"normal"}
              >
                Apply
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      )}

      {/* Edge Video Player Modal */}
      <Modal
        isOpen={isVideoModalOpen}
        onClose={closeVideoModal}
        size="4xl"
        isCentered
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          w={{ base: "90%", sm: "80%", md: "3xl", lg: "4xl" }}
          p={0}
          boxShadow={modalBoxShadow}
          position="relative"
        >
          {/* <ModalHeader p={2}>Video Player</ModalHeader> */}
          {/* <ModalCloseButton /> */}
          <ModalBody p={0}>
            {videoUrl ? (
              <JessibucaPlayer
                style={getResponsivePlayerStyle()}
                width={"100%"}
                height={"100%"}
                controls={false}
                loadingText="Loading"
                src={videoUrl}
                decoder="/decoder.js"
                objectFit="cover"
              />
            ) : (
              <Text>No video URL available.</Text>
            )}
          </ModalBody>

          {/* <Box position="absolute" bottom="2" right="2">
            <Tooltip label="Download video" fontSize="12px" hasArrow bg={textColor}>
              <IconButton
                as="a"
                download
                aria-label="Download video"
                onClick={() =>
                  handleEdgeDownload(
                    selectedTimestamps.start,
                    selectedTimestamps.end,
                    selectedDeviceIds[0]       // current deviceId
                  )
                }
                icon={<FiDownload />}
                size="lg"
                bg={textColor} // uses your existing color tokens
                color={textRevColor}
                _hover={{ bg: textRevColor, color: textColor }}
                rounded="full"
                cursor={"pointer"}
                isLoading={isDownloading}
                shadow="md"
              />
            </Tooltip>
          </Box> */}
        </ModalContent>
      </Modal>
    </>
  );
}

export default EdgeEvents;
