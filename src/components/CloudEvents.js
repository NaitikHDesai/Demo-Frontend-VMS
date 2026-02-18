import {
  Box,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Text,
  Button,
  HStack,
  Flex,
  SimpleGrid,
  Input,
  Checkbox,
  Image,
  MenuList,
  MenuItem,
  Menu,
  MenuButton,
  useColorModeValue,
  useDisclosure,
  Icon,
  Divider,
  InputGroup,
  InputLeftElement,
  useBreakpointValue,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  Tag,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverBody,
  Tooltip,
  VStack,
  Spinner,
} from "@chakra-ui/react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  IconButton,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import Calendar from "./Calendar";
import { PiSlidersHorizontalBold } from "react-icons/pi";
import {
  getAiCameras,
  getDataByDate,
  getModelNames,
} from "../actions/aiActions";
import { FiCalendar, FiCloudOff, FiDownload, FiMoreVertical } from "react-icons/fi";
import DatePicker from "react-datepicker";
import NoEventsFound from "./NoEventsFound";
import { IoSearchOutline } from "react-icons/io5";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@chakra-ui/icons";
import theme from "../theme";
import GridViewSkeleton from "./Skeleton/GridViewSkeleton";
import { setLineCross } from "../actions/settingsActions";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { Capacitor } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";

function CloudEvents() {
  const [selectedImage, setSelectedImage] = useState(""); // State for the selected image
  const {
    isOpen: isImageModalOpen,
    onOpen: openImageModal,
    onClose: closeImageModal,
  } = useDisclosure(); // Modal state renamed

  const todayDate = new Date().toISOString().split("T")[0];
  const [image, setImage] = useState([]);
  const [pageNumber, setPageNumber] = useState(1); // Current page state
  const [deviceId, setDeviceId] = useState("");
  const [selectedDeviceIds, setSelectedDeviceIds] = useState([]); // State for storing selected device IDs
  const [selectedEvents, setSelectedEvents] = useState([]); // State for storing selected events
  const [selectedDate, setSelectedDate] = useState(todayDate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modelName, setModelName] = useState([]);
  const [cloudPages, setCloudPages] = useState(1);
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false); // Cloud Filter Modal
  const [totalCameras, setTotalCameras] = useState(0);
  // State for setting Ai Cameras in Cloud :
  const [aiCameras, setAiCameras] = useState([]);
  const [limit, setLimit] = useState(6);
  const [fromTime, setFromTime] = useState("00:00:00");
  const [toTime, setToTime] = useState("23:59:59");
  const [isApplied, setIsApplied] = useState(false);
  const isMobile = useBreakpointValue({ base: true, md: true, lg: false });
  const [isEditing, setIsEditing] = useState(false);
  const [jumpPage, setJumpPage] = useState("");
  const [tempSelectedDeviceIds, setTempSelectedDeviceIds] = useState([]);
  const [tempSelectedEvents, setTempSelectedEvents] = useState([]);
  const [tempFromTime, setTempFromTime] = useState("00:00:00");
  const [tempToTime, setTempToTime] = useState("23:59:59");
  const [search, setSearch] = useState("");
  const [isDownloading, setIsDownloading] = useState(false)
  const filteredAiCameras = aiCameras.filter((camera) =>
    camera.name.toLowerCase().includes(search.toLowerCase())
  );

  const closeCloudModal = async () => {
    setIsCloudModalOpen(false);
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

  // const borderColor = useColorModeValue(
  //   "custom.bottomNavText",
  //   "custom.primary"
  // );

  const tabBorderColor = useColorModeValue(
    "custom.primary",
    "custom.darkModeText"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const modalBg = useColorModeValue("custom.lightModeBg", "custom.darkModeBg");

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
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

  const fetchAiCameras = async () => {
    try {
      const response = await getAiCameras();
      const ModalNameResponse = await getModelNames(selectedDate);
      setAiCameras(response.cameras || []);
      setModelName(ModalNameResponse.modelNames || []);
      setTotalCameras(response.total || 0);
    } catch (error) {
      // console.log("Failed to Fetch Ai Cameras");
    }
  };

  useEffect(() => {
    fetchAiCameras();
  }, [pageNumber, selectedDate, deviceId]);

  // for cloud events
  const fetchCloudData = async () => {
    setLoading(true);
    try {
      // setImage([]);
      const cloudImage = await getDataByDate(
        pageNumber,
        limit,
        selectedDate,
        selectedDeviceIds,
        selectedEvents,
        fromTime,
        toTime
      );
      // console.log("Cloud Images for :", cloudImage);
      setCloudPages(cloudImage.totalPages);

      // Ensure `allData` is always an array before setting the state
      setImage(cloudImage.allData || []); // Use empty array if no data
      // console.log("Cloud Images:", image);
      // setIsCloudModalOpen(false);
    } catch (error) {
      console.error("Error fetching cloud images:", error);
      setImage([]); // Set an empty array if an error occurs
    } finally {
      setLoading(false);
    }
  };

  const handleCloudClear = async () => {
    setSelectedDeviceIds([]);
    setSelectedEvents([]);
    // setFromTime("00:00:00");
    // setToTime("23:59:59");
    setPageNumber(1);
  };

  const handleReset = async () => {
    setPageNumber(1);
    setLoading(true);
    setFromTime("00:00:00");
    setToTime("23:59:59");
    const from = "00:00:00";
    const to = "23:59:59";
    // fetchCloudData();
    try {
      const cloudImage = await getDataByDate(
        pageNumber,
        limit,
        selectedDate,
        selectedDeviceIds,
        selectedEvents,
        from,
        to
      );
      // console.log("Cloud Images:", cloudImage);
      setCloudPages(cloudImage.totalPages);
      setImage(cloudImage.allData || []); // Use empty array if no data
      setIsApplied(false);
    } catch (error) {
      console.error("Error fetching cloud images:", error);
      setImage([]); // Set an empty array if an error occurs
    } finally {
      setLoading(false);
    }
  };

  const handleTimeApply = async () => {
    setLoading(true);
    try {
      const filteredResponse = await getDataByDate(
        pageNumber,
        limit,
        selectedDate,
        selectedDeviceIds,
        selectedEvents,
        fromTime,
        toTime
      );
      setCloudPages(filteredResponse.totalPages);
      setImage(filteredResponse.allData || []); // Use empty array if no data
      setIsApplied(true); // Flip to Reset mode
    } catch (error) {
      setError("An error occurred while fetching data. Please try again.");
      setImage([]); // Use empty array if no data
    } finally {
      setLoading(false);
    }
  };

  const handleCloudApply = async () => {
    setSelectedDeviceIds(tempSelectedDeviceIds);
    setSelectedEvents(tempSelectedEvents);
    setFromTime(tempFromTime);
    setToTime(tempToTime);
    setLoading(true);
    try {
      if (
        tempSelectedDeviceIds.length === 0 &&
        tempSelectedEvents.length === 0
      ) {
        await fetchCloudData();
        return;
      }
      setError(null);
      const filteredResponse = await getDataByDate(
        pageNumber,
        limit,
        selectedDate,
        tempSelectedDeviceIds,
        tempSelectedEvents,
        fromTime,
        toTime
      );

      // console.log("Cloud Apply Images:", filteredResponse);
      setCloudPages(filteredResponse.totalPages);
      setImage(filteredResponse.allData || []); // Use empty array if no data
      setIsCloudModalOpen(false);
    } catch (error) {
      setError("An error occurred while fetching data. Please try again.");
      setImage([]); // Use empty array if no data
    } finally {
      setLoading(false);
    }
  };

  // use for cloud Events
  const handleTempCheckboxChange = (event) => {
    const { value, checked } = event.target;
    setTempSelectedDeviceIds((prevIds) =>
      checked ? [...prevIds, value] : prevIds.filter((id) => id !== value)
    );
  };

  const handleTempEventCheckboxChange = (event) => {
    const { value, checked } = event.target;
    setTempSelectedEvents((prevEvents) =>
      checked
        ? [...prevEvents, value]
        : prevEvents.filter((event) => event !== value)
    );
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= cloudPages) {
      setPageNumber(page);
    }
  };

  const handleJumpToPage = () => {
    const pageNumber = Number(jumpPage);
    if (pageNumber >= 1 && pageNumber <= cloudPages) {
      handlePageChange(pageNumber);
      setJumpPage("");
    }
    setIsEditing(false); // Exit edit mode
  };

  const handleCloudImageDownload = async (url) => {
    const imageUrl = url || selectedImage;
    if (!imageUrl) return;

    try {
      setIsDownloading(true);
      const response = await fetch(imageUrl);
      const blob = await response.blob();

      if (Capacitor.isNativePlatform()) {
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = async () => {
          const base64Data = reader.result.split(",")[1];
          await Filesystem.writeFile({
            path: `cloud-image-${Date.now()}.jpg`,
            data: base64Data,
            directory: Directory.Documents,
          });
          alert("✅ Image saved to device");
        };
      } else {
        const urlObject = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = urlObject;
        link.download = imageUrl.split("/").pop() || "cloud-image.jpg";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(urlObject);
      }
    } catch (err) {
      console.error("❌ Cloud image download failed:", err);
    }
    finally {
      setIsDownloading(false);
    }
  };


  useEffect(() => {
    if (selectedDeviceIds.length === 0 && selectedEvents.length === 0) {
      fetchCloudData();
    }
  }, [selectedDeviceIds, selectedEvents]);

  //for cloud events
  useEffect(() => {
    fetchCloudData(); // Call the async function
  }, [selectedDate, pageNumber]); // Re-fetch data when `selectedDate` or `pageNumber` changes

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
      {/* Calender & Heading */}
      <Flex
        alignItems="center"
        justifyContent="space-between"
        mt={1}
        display={{ base: "none", md: "none", lg: "flex" }}
      >
        <Box>
          <Text
            color={textColor}
            fontSize="20px"
            fontWeight="700"
            lineHeight="32px"
          >
            Cloud Events
          </Text>
          <Text
            color={secondaryTextColor}
            fontFamily="Inter"
            fontSize="12px"
            fontWeight="400"
            lineHeight="24px"
          >
            List of Cloud Events triggered by camera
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
          alignContent={"center"}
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
                setIsCloudModalOpen(true);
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
                onClick={() => handleCloudClear()}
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
              size="md" // Change size to 'lg' for larger input
              width="136px" // Set the width of the input
              height="auto" // Set the height of the input
              fontSize="md" // Increase font size for better visibility'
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

      {/* Cloud Event Grid */}

      {loading ? (
        <GridViewSkeleton />
      ) : (
        <>
          {Array.isArray(image) && image.length > 0 ? (
            <>
              <SimpleGrid
                columns={{ base: 1, sm: 2, md: 2, lg: 3 }}
                spacing={6}
                mt={{ base: 3, md: 4 }}
                width={"100%"}
              // height={"auto"}
              >
                {image.map((img, index) => (
                  <Box
                    key={index}
                    borderRadius="8px"
                    overflow="hidden"
                    w={"auto"}
                    flexShrink={0}
                  // onClick={() => {
                  //   setSelectedImage(`${img.imgurl}`); // Set the selected image URL dynamically
                  //   openImageModal(); // Open the image modal
                  // }}
                  // _hover={{ cursor: "pointer" }} // Optionally, change cursor to pointer on hover
                  >
                    <Box position="relative" w="100%">
                      <Image
                        src={`https://alert.arcisai.io${img.imageUrl}`}
                        alt={img.title || "Image"}
                        width="100%"
                        borderRadius="8px 8px 0 0"
                        height={["200px", "242px"]}
                        objectFit="cover"
                        onClick={() => {
                          // setSelectedImage(`${img.imgurl}`); // Set the selected image URL dynamically
                          setSelectedImage(
                            `https://alert.arcisai.io${img.imageUrl}`
                          );
                          openImageModal(); // Open the image modal
                        }}
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                        cursor={"pointer"}
                        loading="lazy"
                      />
                      {/* Event Type Marder */}
                      <Box
                        position="absolute"
                        top="8px"
                        right="8px"
                        display="flex"
                        gap="4px"
                      >
                        {img.eventTypes?.map((type, index) => (
                          <Box
                            key={index}
                            bg={type.color}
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
                          <Text>
                            {/* Device: {img.cameraName || "Unknown"} */}
                            <b>Camera Name </b>: {img.cameraname || "Unknown"}
                          </Text>
                          {/* <Text>Type: {img.modelname || "N/A"}</Text> */}
                          <Flex gap={2}>
                          <Text>
                            <b>Type </b>: {img.eventType || "N/A"}
                          </Text>
                          <Text>
                            <b>Count </b>: {img.imgCount || "N/A"}
                          </Text>
                          </Flex>
                          <Text fontSize="sm">
                            {/* Time: {img.sendtime || "Unknown"} */}
                            <b>Time</b>: {img.timeStamp || "Unknown"}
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
                                handleCloudImageDownload(`https://alert.arcisai.io${img.imageUrl}`)
                              }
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
            </>
          ) : (
            <NoEventsFound
              title={"Cloud "}
              description="Please check back later or try a different filter."
            />
          )}
        </>
      )}

      {/* Pagination */}
      {cloudPages > 1 && (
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
                isDisabled={loading || pageNumber === 1}
                size={{ base: "xs", md: "sm" }}
                display={{ base: "none", md: "none", lg: "flex" }}
              />
            </Tooltip>
            <Tooltip label="Previous Page">
              <IconButton
                aria-label="Previous Page"
                icon={<ChevronLeftIcon />}
                onClick={() => handlePageChange(pageNumber - 1)}
                isDisabled={loading || pageNumber === 1}
                size="sm"
              />
            </Tooltip>
            <Text fontSize="md">
              <Text as="span">{pageNumber}</Text> of {cloudPages}
            </Text>
            <Tooltip label="Next Page">
              <IconButton
                aria-label="Next Page"
                icon={<ChevronRightIcon />}
                onClick={() => handlePageChange(pageNumber + 1)}
                isDisabled={loading || pageNumber === cloudPages}
                size="sm"
              />
            </Tooltip>
            <Tooltip label="Last Page">
              <IconButton
                aria-label="Last Page"
                icon={<ArrowRightIcon />}
                onClick={() => handlePageChange(cloudPages)}
                isDisabled={loading || pageNumber === cloudPages}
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
                boxShadow: `0 0 0 0.5px ${focusColor}`,
                borderColor: focusColor,
              }}
              width={{ base: "40px", md: "50px" }}
              textAlign="center"
              p={1}
              height={{ base: "30px", md: "30px" }}
              disabled={loading}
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

      {/* cloud filters modal*/}
      {!isMobile ? (
        <Modal
          isOpen={isCloudModalOpen}
          onClose={closeCloudModal}
          isCentered
          size={"lg"}
        >
          <ModalOverlay bg={modalOverlayBg} />
          {/* <ModalContent maxW="650px" maxH="80vh"> */}
          <ModalContent
            bg={modalBg}
            boxShadow={modalBoxShadow}
            color={textColor}
            width={{ base: "90%", md: "100%" }}
            maxW="656px"
            h="675px"
          >
            <ModalHeader
              textAlign={"center"}
              p={1}
              mt={3}
              fontSize={"md"}
              color={textColor}
            >
              Filters
            </ModalHeader>
            {/* <ModalCloseButton /> */}
            <ModalBody overflowY="auto">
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

                {/* <Divider borderColor="#65758B" /> */}
                <TabPanels>
                  <TabPanel p={0} pt={4}>
                    {aiCameras.length > 0 ? (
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
                            {/* Hides search input on mobile */}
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
                            // onKeyDown={(e) => {
                            //   if (e.key === "Enter") {
                            //     fetchAllCameras(page, itemsPerPage, search); // Trigger search when pressing Enter
                            //   }
                            // }}
                            />
                          </InputGroup>
                          <span
                            style={{
                              textDecoration: "underline",
                              color: { secondaryTextColor },
                              fontSize: "14px",
                            }}
                          >
                            Max 4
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
                            onClick={() => setTempSelectedDeviceIds([])}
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
                          mb={3}
                        >
                          Total Ai Camera(
                          {search ? filteredAiCameras.length : totalCameras})
                        </Text>

                        <SimpleGrid
                          columns={3}
                          spacing={4}
                          mt={1}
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
                          {filteredAiCameras.map((camera) => (
                            <Flex
                              gap={2}
                              justifyContent={"flex-start"}
                              alignItems={"center"}
                            >
                              <Checkbox
                                // key={camera.p2purl}
                                value={camera.deviceId}
                                mb={2}
                                onChange={handleTempCheckboxChange}
                                isChecked={tempSelectedDeviceIds.includes(
                                  camera.deviceId
                                )}
                                isDisabled={
                                  tempSelectedDeviceIds.length >= 4 &&
                                  !tempSelectedDeviceIds.includes(
                                    camera.deviceId
                                  )
                                } // Disable when max 4 is reached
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
                    ) : (
                      <NoEventsFound isModal={true} />
                    )}
                  </TabPanel>
                  <TabPanel p={0} pt={4}>
                    <Flex
                      justifyContent={"space-between"}
                      alignItems={"center"}
                      mb={4}
                    >
                      <Text
                        ml={2}
                        fontSize="xm"
                        fontWeight="bold"
                        display={"flex"}
                      >
                        Select Event Type{" "}
                      </Text>
                      <span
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
                    {modelName.length > 0 ? (
                      <>
                        <SimpleGrid columns={3} spacing={4} mt={1} px={3}>
                          {modelName.map((option) => (
                            <Flex
                              gap={2}
                              justifyContent={"flex-start"}
                              alignItems={"center"}
                              maxW="100%"
                              wordBreak={"break-word"}
                            >
                              <Checkbox
                                key={option}
                                value={option}
                                onChange={handleTempEventCheckboxChange}
                                isChecked={tempSelectedEvents.includes(option)}
                                sx={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  whiteSpace: "normal",
                                  "& .chakra-checkbox__control": {
                                    _checked: {
                                      bg: checkboxColor, // Background color when checked
                                      borderColor: checkboxColor, // Border color when checked
                                      color: "black",
                                    },
                                  },
                                }}
                              >
                                <span>{option}</span>
                              </Checkbox>
                            </Flex>
                          ))}
                        </SimpleGrid>
                      </>
                    ) : (
                      <NoEventsFound isModal={true} />
                    )}
                  </TabPanel>
                </TabPanels>
              </Tabs>
            </ModalBody>
            <Box
              mt={4}
              borderBottomWidth="2px"
              borderBottomStyle="solid"
              borderColor={borderColor}
            />
            <ModalFooter>
              <Flex
                justify="center"
                width="100%"
                gap={3}
                flexDirection={"column"}
              >
                {/* <Divider borderColor={"#65758B"} mt={"5"} /> */}
                <Flex justify="center" width="100%" gap={3}>
                  <Button
                    onClick={closeCloudModal}
                    size={"sm"}
                    fontSize={"sm"}
                    border="1px"
                    w="144px"
                    h={"34px"}
                    background="0"
                    color={closeColor}
                    borderColor={closeColor}
                    _hover={{ background: "none" }}
                    borderRadius={"8px"}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCloudApply}
                    // w="150px"
                    // height={"35px"}
                    w="144px"
                    h={"34px"}
                    size={"sm"}
                    fontSize={"sm"}
                    background={bgColor}
                    color={textColor}
                    fontWeight={"normal"}
                    _hover={{ background: hoverBg, color: hoverTextColor }}
                    isDisabled={aiCameras.length === 0}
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
        // Drawer For cloud
        <Drawer
          isOpen={isCloudModalOpen}
          placement="bottom"
          onClose={closeCloudModal}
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

                {/* <Divider borderColor="#65758B" /> */}
                <TabPanels>
                  <TabPanel p={0} pt={4}>
                    {aiCameras.length > 0 ? (
                      <Box width="100%">
                        <InputGroup maxW={"100%"}>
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
                          {/* Hides search input on mobile */}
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
                            Total Ai Camera(
                            {search ? filteredAiCameras.length : totalCameras})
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
                              Max 4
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
                          {filteredAiCameras.map((camera) => (
                            <Flex
                              gap={2}
                              justifyContent={"flex-start"}
                              alignItems={"center"}
                            >
                              <Checkbox
                                // key={camera.p2purl}
                                value={camera.deviceId}
                                // mb={2}
                                onChange={handleTempCheckboxChange}
                                isChecked={tempSelectedDeviceIds.includes(
                                  camera.deviceId
                                )}
                                isDisabled={
                                  tempSelectedDeviceIds.length >= 4 &&
                                  !tempSelectedDeviceIds.includes(
                                    camera.deviceId
                                  )
                                } // Disable when max 4 is reached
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
                    ) : (
                      <NoEventsFound isModal={true} />
                    )}
                  </TabPanel>

                  <TabPanel p={0} pt={4}>
                    {modelName.length > 0 ? (
                      <>
                        <Flex
                          justifyContent={"space-between"}
                          alignItems={"center"}
                        >
                          <Text
                            fontSize="sm"
                            fontWeight="bold"
                            display={"flex"}
                          >
                            Select Event Type{" "}
                          </Text>

                          {/* <Flex
                            justifyContent={"space-between"}
                            alignItems={"center"}
                          > */}
                          <span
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
                          {/* </Flex> */}
                        </Flex>
                        <SimpleGrid columns={1} spacing={4} mt={3} px={3}>
                          {modelName.map((option) => (
                            <Flex
                              gap={2}
                              justifyContent={"flex-start"}
                              alignItems={"center"}
                            >
                              <Checkbox
                                key={option}
                                value={option}
                                onChange={handleTempEventCheckboxChange}
                                isChecked={tempSelectedEvents.includes(option)}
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
                                {option}
                              </Checkbox>
                            </Flex>
                          ))}
                        </SimpleGrid>
                      </>
                    ) : (
                      <NoEventsFound isModal={true} />
                    )}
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
                          borderColor={secondaryTextColor}
                          border={"1px solid"}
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
                          borderColor={borderColor}
                          borderRadius={"8px"}
                          border={"1px solid"}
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
              borderColor={borderColor}
              py={2}
            >
              <Button
                flex={1}
                onClick={closeCloudModal}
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
                onClick={handleCloudApply}
                isDisabled={aiCameras.length === 0}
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

      {/* Cloud Image Show Modal */}
      <Modal
        isOpen={isImageModalOpen}
        onClose={closeImageModal}
        size="4xl"
        isCentered
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          p={0}
          w={{ base: "90%", sm: "80%", md: "3xl", lg: "4xl" }}
          boxShadow={modalBoxShadow}
        >
          <ModalCloseButton zIndex={10} bg={bgColor} top={0} right={0} />
          <ModalBody p={0} position="relative">
            <TransformWrapper>
              <TransformComponent>
                <Image
                  src={selectedImage} // Use the image URL from state
                  alt="Event Image"
                  width="100%" // Full width image inside modal
                  objectFit="contain" // Ensures the image scales properly
                  borderRadius={"8px"}
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                  loading="lazy"
                />
              </TransformComponent>
            </TransformWrapper>
          </ModalBody>
          {/* <Box position="absolute" bottom="2" right="2">
            <Tooltip label="Download Image" fontSize="12px" hasArrow bg={textColor}>
              <IconButton
                as="a"
                download
                aria-label="Download Image"
                onClick={handleCloudImageDownload}
                icon={<FiDownload />}
                size="lg"
                rounded="full"
                bg={textColor} // uses your existing color tokens
                color={textRevColor}
                _hover={{ bg: textRevColor, color: textColor }}
                cursor={"pointer"}
                // isLoading={isDownloading}
                shadow="md"
              />
            </Tooltip>
          </Box> */}
        </ModalContent>
      </Modal>
    </>
  );
}

export default CloudEvents;
