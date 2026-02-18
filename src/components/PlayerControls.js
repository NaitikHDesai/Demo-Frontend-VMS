import React, {
  useEffect,
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  Box,
  Flex,
  Tabs,
  TabList,
  Tab,
  HStack,
  IconButton,
  Text,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Button,
  Tooltip,
  useColorModeValue,
  useDisclosure,
  background,
  useBreakpointValue,
  Divider,
  MenuDivider,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  Input,
  ModalFooter,
  FormControl,
  FormLabel,
  useToast,
  Spinner,
  VStack,
  Image,
} from "@chakra-ui/react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  InfoIcon,
} from "@chakra-ui/icons";
import {
  FaVolumeUp,
  FaVolumeMute,
  FaEllipsisV,
  FaCircle,
  FaSquare,
  FaPlay,
  FaPause,
  FaSearchPlus,
  FaSearchMinus,
  FaSimCard,
} from "react-icons/fa";
import { FiZoomIn, FiZoomOut } from "react-icons/fi";
import {
  RiForward30Line,
  RiForward5Line,
  RiReplay30Line,
} from "react-icons/ri";
import { MdControlCamera } from "react-icons/md";
import { BsArrowsFullscreen } from "react-icons/bs";
import { TbCapture } from "react-icons/tb";
import { LuBrainCog } from "react-icons/lu";
import Cloud_Timeline from "cloud-timeline-component";
import EdgeTimeline from "edge-timeline-component";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import { SlCalender } from "react-icons/sl";
import theme from "../theme";
import AudioRecorder from "./AudioRecorder";
import { IoSettings } from "react-icons/io5";
import CameraSettingModal from "./Modals/CameraSettingModal";
import {
  downloadSDCardData,
  getSDCardData,
  getSdCardStatus,
  handleDownloadVideo,
} from "../actions/settingsActions";
import AbdCameraSettingsModal from "./Modals/AbdCameraSettingsModal";
import { addOrUpdateCloudPlans } from "../actions/planActions";

const PlayerControls = forwardRef(
  (
    {
      device,
      // play,
      // pause,
      handlePlayPause,
      isPlaying,
      isRecording,
      onRecording,
      onFullscreen,
      // onVolumeToggle,
      // isMuted,
      onScreenshot,
      handleSegmentation,
      url: initialUrl,
      onUrlChange,
      status,
      toggleCameraPTZ,
      zoomIn,
      zoomOut,
      handleVolumeChange,
      toggleMute,
      volume,
      isMuted,
      isPTZ,
      isPlayBack,
      cameraStatus,
      pageType,
      sdData,
    },
    ref,
  ) => {
    useImperativeHandle(ref, () => ({
      onVideoEnd: () => {
        // console.log("Switching to next video");
        handleNext();
        // You can also update state or trigger other side effects here
      },
    }));

    // console.log("iuheiuhvfe",sdData)

    const timelineRef = useRef();
    const handlePrev = () => {
      timelineRef.current?.prevFile();
    };

    const handleNext = () => {
      timelineRef.current?.nextFile();
    };
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);
    const [activeModal, setActiveModal] = useState(null);
    const [selectedDate, setSelectedDate] = useState(getCurrentISTDate());
    const [url, setUrl] = useState(initialUrl);
    const datePickerRef = useRef(null);
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSDModalOpen, setIsSDModalOpen] = useState(false);
    const [isSettingModalOpen, setIsSettingModalOpen] = useState(false);
    const [date, setDate] = useState("");
    const [sdDate, setSDDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [sdStartTime, setSDStartTime] = useState("");
    const [sdEndTime, setSDEndTime] = useState("");
    // const [sdData, setSdData] = useState([]);
    const [totalData, setTotalData] = useState(0);
    const labelType = useBreakpointValue({ base: "label", md: "label" });
    const [showTimelIne, setShowTimeLine] = useState("cloud");
    const [isOn, setIsOn] = useState(false);
    const isMobile = useBreakpointValue({ base: true, md: false });

    const [isCustomAIEnabled, setIsCustomAIEnabled] = useState(false);
    const [aiValue, setAiValue] = useState("");

    // const direction = useBreakpointValue({ base: "column", sm: "row" });
    const toast = useToast();
    const spinnerColor = useColorModeValue(
      theme.colors.custom.darkModePrimary,
      theme.colors.custom.primary,
    );

    const tabActiveColor = useColorModeValue(
      "custom.lightModeText",
      "custom.darkModeText",
    );
    const tabInactiveColor = useColorModeValue("#65758B", "#94A3B8");
    const bgColor = useColorModeValue(
      "custom.primary",
      "custom.darkModePrimary",
    );
    const textColor = useColorModeValue(
      "custom.lightModeText",
      "custom.darkModeText",
    );
    const selectedTab = useColorModeValue(
      "custom.primary",
      "custom.darkModePrimary",
    );

    const secondaryTextColor = useColorModeValue(
      theme.colors.custom.lightSecondaryText,
      theme.colors.custom.darkSecondaryText,
    );

    const closeColor = useColorModeValue(
      "custom.lightModeRed",
      "custom.darkModeRed",
    );

    const focusColor = useColorModeValue(
      "#4E5258", // light mode color (example)
      "#A3AEBD", // dark mode color (example)
    );

    const borderColor = useColorModeValue(
      "custom.lightModalBorder",
      "custom.darkModalBorder",
    );

    const modalOverlayBg = useColorModeValue(
      "rgba(255, 255, 255, 0.85)",
      "rgba(0, 0, 0, 0.85)",
    );
    const modalBoxShadow = useColorModeValue(
      "0 8px 40px rgba(0, 0, 0, 0.3)",
      "0 8px 40px rgba(0, 0, 0, 0.3)",
    );

    const redColor = useColorModeValue(
      "custom.lightModeRed",
      "custom.darkModeRed",
    );

    const greenColor = useColorModeValue(
      "custom.lightModeGreen",
      "custom.darkModeGreen",
    );

    const menuBg = useColorModeValue(
      theme.colors.custom.lightModeBg,
      theme.colors.custom.darkModeBg,
    );

    const showToast = (() => {
      const activeToasts = new Set();

      return (msg, status, id = msg) => {
        if (activeToasts.has(id)) return;

        activeToasts.add(id);

        toast({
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

    const [isDownloading, setIsDownloading] = useState(false);

    const handleOpenModal = () => setIsModalOpen(true);
    const handleCloseModal = () => {
      setIsModalOpen(false);
      setDate("");
      setStartTime("");
      setEndTime("");
    };

    const handleSDOpenModal = () => setIsSDModalOpen(true);
    const handleSDCloseModal = () => {
      setIsSDModalOpen(false);
      setSDDate("");
      setSDStartTime("");
      setSDEndTime("");
    };

    // Get current time in HH:mm format
    const getCurrentTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      return `${hours}:${minutes}`;
    };

    const isToday = (dateStr) => {
      const today = new Date();
      const selected = new Date(dateStr);
      return (
        selected.getFullYear() === today.getFullYear() &&
        selected.getMonth() === today.getMonth() &&
        selected.getDate() === today.getDate()
      );
    };

    // Utility to check if time range is <= 20 minutes
    const isValidRange = (start, end) => {
      if (!start || !end) return true;
      const [sh, sm] = start.split(":").map(Number);
      const [eh, em] = end.split(":").map(Number);
      const startMins = sh * 60 + sm;
      const endMins = eh * 60 + em;
      const diff = endMins - startMins;
      return diff >= 1 && diff <= 20;
    };

    const validateInputDate = (inputDateStr) => {
      const inputDate = new Date(inputDateStr);
      const today = new Date();
      const twoMonthsAgo = new Date();
      twoMonthsAgo.setMonth(today.getMonth() - 2); // subtract 2 months

      if (inputDate > today) {
        showToast("Future dates are not allowed", "warning");
        return false;
      }

      if (inputDate < twoMonthsAgo) {
        showToast("Dates older than 2 months are not allowed", "warning");
        return false;
      }

      return true;
    };

    const isValidCloudRange = (start, end) => {
      if (!start || !end) return true;
      const [sh, sm] = start.split(":").map(Number);
      const [eh, em] = end.split(":").map(Number);
      const startMins = sh * 60 + sm;
      const endMins = eh * 60 + em;
      const diff = endMins - startMins;
      return diff >= 1 && diff <= 10;
    };

    function getCurrentISTDate() {
      const now = new Date();
      const options = {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      };
      const formattedDate = now.toLocaleDateString("en-IN", options);
      return formattedDate.split("/").reverse().join("-"); // Convert DD/MM/YYYY to YYYY-MM-DD
    }

    const handleDateChange = (date) => {
      // Ensure date is a valid Date object
      const dateObj = date instanceof Date ? date : new Date(date);
      if (!isNaN(dateObj.getTime())) {
        // Convert to IST and format date to YYYY-MM-DD
        const options = {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        };
        const formattedDate = dateObj.toLocaleDateString("en-IN", options);
        setSelectedDate(formattedDate.split("/").reverse().join("-"));
      } else {
        console.error("Invalid date:", date);
      }
    };

    const handleSDStartTimeChange = (value) => {
      const currentTime = getCurrentTime();
      if (isToday(sdDate) && value > currentTime) {
        toast({
          title: "Invalid time range",
          description: "Future time range is not allowed",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
        setSDStartTime("");
        return;
      } else if (sdEndTime && !isValidRange(value, sdEndTime)) {
        toast({
          title: "Invalid time range",
          description: "Time range must be between 1 and 20 minutes",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
        setSDEndTime("");
      }
      setSDStartTime(value);
    };

    const handleSDEndTimeChange = (value) => {
      const currentTime = getCurrentTime();
      if (isToday(sdDate) && value > currentTime) {
        toast({
          title: "Invalid time range",
          description: "Future time range is not allowed",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
        setSDEndTime("");
        return;
      } else if (sdStartTime && !isValidRange(sdStartTime, value)) {
        toast({
          title: "Invalid time range",
          description: "Time range must be between 1 and 20 minutes",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
        setSDEndTime("");
        return;
      }
      setSDEndTime(value);
    };

    const handleCloudStartTimeChange = (value) => {
      const currentTime = getCurrentTime();
      if (isToday(date) && value > currentTime) {
        toast({
          title: "Invalid time range",
          description: "Future time range is not allowed",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
        setStartTime("");
        return;
      }
      if (endTime && !isValidCloudRange(value, endTime)) {
        toast({
          title: "Invalid time range",
          description: "Time range must be between 1 and 10 minutes",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
        setEndTime("");
      }
      setStartTime(value);
    };

    const handleCloudEndTimeChange = (value) => {
      const currentTime = getCurrentTime();
      if (isToday(date) && value > currentTime) {
        toast({
          title: "Invalid time range",
          description: "Future time range is not allowed",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
        setEndTime("");
        return;
      } else if (startTime && !isValidCloudRange(startTime, value)) {
        toast({
          title: "Invalid time range",
          description: "Time range must be between 1 and 10 minutes",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
        setEndTime("");
        return;
      }
      setEndTime(value);
    };

    const handleCloudDownload = async () => {
      // console.log("Download with:", { date, startTime, endTime });

      const isValid = validateInputDate(date);
      if (!isValid) return; // 🔒 Stop execution if invalid
      setIsDownloading(true);
      try {
        // Combine date and time into a single string
        const istStartDateTime = `${date}T${startTime}+05:30`; // Add IST offset (+05:30)
        const istEndDateTime = `${date}T${endTime}+05:30`; // Add IST offset (+05:30)
        // Create a Date object from the IST datetime
        const istStartDate = new Date(istStartDateTime);
        const istEndDate = new Date(istEndDateTime);

        // Convert to UTC by using toISOString, which returns the UTC equivalent
        const utcDateTime = istStartDate.toISOString();
        const utcEndDateTime = istEndDate.toISOString();

        // Convert to epoch time (milliseconds since Jan 1, 1970)
        const epochTime = new Date(utcDateTime).getTime();
        const epochEndTime = new Date(utcEndDateTime).getTime();

        // Convert to seconds if needed
        const epochTimeInSeconds = Math.floor(epochTime / 1000);
        const epochTimeInEndSeconds = Math.floor(epochEndTime / 1000);
        // const downloadUrl = device.mediaUrl.replace("443", "3443/get-mp4");

        await handleDownloadVideo(
          // downloadUrl,
          device.mediaUrl,
          device.deviceId,
          epochTimeInSeconds,
          epochTimeInEndSeconds,
        );
        handleCloseModal();
      } catch (error) {
        console.error("Download failed:", error);
      } finally {
        setIsDownloading(false);
      }
      // console.log("Download with:", epochTimeInSeconds, epochTimeInEndSeconds, handleDownloadVideo);
      // Add your download logic here
    };

    const handleSDDownload = async (deviceId, date, startTime, endTime) => {
      try {
        const isValid = validateInputDate(date);
        if (!isValid) return; // 🔒 Stop execution if invalid
        setIsDownloading(true); // Start download state

        const result = await downloadSDCardData(
          deviceId,
          date,
          startTime,
          endTime,
        );

        if (result.success) {
          showToast("Downloading File", "success");
        } else {
          if (result.status) {
            showToast(`Error: Received status ${result.status}`, "error");
          } else if (result.error?.message) {
            showToast(`Error: ${result.error.message}`, "error");
          } else {
            showToast("There was an error. Please try again.", "error");
          }
        }
      } catch (err) {
        console.error("Unexpected error during download:", err);
      } finally {
        setIsDownloading(false); // Always stop download state
      }
    };

    const updateUrl = (newUrl) => {
      // console.log(newUrl);
      setUrl(newUrl);
      if (onUrlChange) {
        onUrlChange(newUrl); // Notify the parent component
      }
    };

    useEffect(() => {
      setUrl(initialUrl); // Update local URL state if initialUrl changes
    }, [initialUrl]);

    // useEffect(() => {
    //   const fetchData = async () => {
    //     try {
    //       const deviceId = device.deviceId;
    //       // console.log(deviceId);
    //       const response = await getSdCardStatus(deviceId);
    //       console.log("SD card status response:", response);
    //       const status = response.data.Status;
    //       const status1 = response.status;
    //       if (
    //         status === "no_format" ||
    //         status === "no_tfcard" ||
    //         status1 === 404
    //       ) {
    //         setSdData("no_sd_card");
    //         showToast("No SD card found", "error");
    //         return;
    //       }
    //       setSdData(response.data);
    //       showToast("SD Card detected", "success");
    //     } catch (error) {
    //       console.error("Error fetching SD card data:", error);
    //     }
    //   };

    //   fetchData();
    // }, [device.deviceId]); // Dependency array

    const handlePtzControlClick = () => {
      const ptzElement = document.querySelector(".jessibuca-ptz-controls");
      if (ptzElement) {
        ptzElement.classList.toggle("jessibuca-ptz-controls-show");
      }
    };

    // const togglePlayPause = () => {
    // if (isPlaying) {
    // pause();
    // } else {
    // play();
    // }
    // };

    const toggleCalendar = () => {
      setCalendarOpen(!calendarOpen);
    };

    // const toggle = () => {
    // setIsOn(!isOn);
    // };

    const toggle = (tabName) => {
      if (showTimelIne !== tabName) {
        setIsOn(!isOn);
        setShowTimeLine(tabName);
      }
    };

    const handlePreviousDay = () => {
      const currentDate = new Date(selectedDate); // Convert to Date
      if (!isNaN(currentDate.getTime())) {
        currentDate.setDate(currentDate.getDate() - 1); // Go to the previous day
        handleDateChange(currentDate); // Update selected date
      } else {
        console.error("Invalid selected date:", selectedDate);
      }
    };

    const handleNextDay = () => {
      const currentDate = new Date(selectedDate); // Convert to Date
      if (!isNaN(currentDate.getTime())) {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time on today's date
        if (currentDate < today) {
          currentDate.setDate(currentDate.getDate() + 1); // Go to the next day
          handleDateChange(currentDate); // Update selected date
        }
      } else {
        console.error("Invalid selected date:", selectedDate);
      }
    };

    const events = [
      { label: "Motion Detection", shortLabel: "MD", color: "#A689FA" },
      { label: "Human Detection", shortLabel: "HD", color: "#E87BF9" },
      { label: "Face Detection", shortLabel: "FD", color: "#FDDF49" },
      { label: "Linecross Detection", shortLabel: "LD", color: "#E7B008" },
      { label: "Region-Enter Detection", shortLabel: "RE", color: "#FF6262" },
      { label: "Region-Exit Detection", shortLabel: "RX", color: "#FF6262" },
      { label: "Unattended Detection", shortLabel: "UD", color: "#FDBA72" },
      { label: "MissingObject Detection", shortLabel: "MO", color: "#7ED4FC" },
    ];

    const handleTotalDataChange = (data) => {
      setTotalData(data);
    };

    const handleClick = () => {
      if (!date) {
        showToast("Please select a date first", "warning");
      }
    };

    const openSetting = (modal, deviceId) => {
      setActiveModal(modal);
      setSelectedDeviceId(deviceId);
      onOpen();
    };

    const handleSaveAiValue = async () => {
      if (!aiValue) {
        showToast("Please enter a value", "error");
        return;
      }

      try {
        const deviceIDs = [
          { label: device.cameraName, value: device.deviceId },
        ];
        const customAi = [aiValue];
        const response = await addOrUpdateCloudPlans(deviceIDs, [], customAi);

        console.log("Saved:", response.data);
        setIsCustomAIEnabled(false); // close modal
        setAiValue(""); // reset input
      } catch (err) {
        console.error("Error:", err);
      }
    };

    return (
      <>
        <style jsx>
          {`
            .dateInput {
              background-color: unset;
              width: 93px;
            }

            .react-datepicker__day--selected {
              background-color: ${bgColor} !important; /* Green background */
              color: ${textColor} !important; /* White text */
              border-radius: 20%; /* Circular design */
            }
          `}
        </style>

        <Box
          // p={3}
          borderRadius="lg"
          // boxShadow="md"
          width="100%"
          mx="auto"
          pt={2}
          color={useColorModeValue(
            "theme.colors.custom.lightModeText",
            "theme.colors.custom.darkModeText",
          )}
        >
          <Flex
            direction={{ base: "column", md: "row" }}
            alignItems={{ base: "flex-start", md: "center" }}
            justifyContent="space-between"
            flexWrap="wrap"
          >
            {/* First Part (Tabs and Date Navigation) */}
            <Box width={{ base: "100%", md: "auto" }} mb={{ base: 2, md: 0 }}>
              <Flex alignItems="center">
                <Tabs
                  variant="filled"
                  borderRadius="10px"
                  boxShadow="1px 1px 10px 0px rgba(0, 0, 0, 0.13) inset"
                  w={{ base: "50%", md: "auto" }}
                  size="sm"
                  // mr={2}
                >
                  <TabList>
                    <Tab
                      _selected={{
                        bg: selectedTab, // Active background color
                        color: tabActiveColor, // Active text color
                        borderRadius: "10px",
                        fontWeight: "bold",
                      }}
                      px={{ base: 1, md: 6 }} // Padding adjustment for mobile and desktop
                      // py={2}
                      borderRadius="full"
                      w={{ base: "50%", md: "auto" }} // Full width on mobile
                      textAlign="center"
                      color={textColor}
                      fontSize={{ base: "sm", md: "sm" }}
                      onClick={() => toggle("cloud")}
                    >
                      Cloud
                    </Tab>
                    {status === "online" && (
                      <Tab
                        _selected={{
                          bg: selectedTab, // Active background color
                          color: tabActiveColor, // Active text color
                          borderRadius: "10px",
                          fontWeight: "bold",
                        }}
                        px={{ base: 1, md: 6 }} // Padding adjustment for mobile and desktop
                        // py={2}
                        borderRadius="full"
                        w={{ base: "50%", md: "auto" }} // Full width on mobile
                        textAlign="center"
                        color={textColor}
                        fontSize={{ base: "sm", md: "sm" }}
                        onClick={() => toggle("SD Card")}
                      >
                        SD Card
                      </Tab>
                    )}
                  </TabList>
                </Tabs>

                <Box
                  height="30px" // adjust height as needed
                  width="1px" // thin line
                  bg="gray.300" // divider color
                  ml={3}
                />

                <HStack spacing={"0"}>
                  <Tooltip
                    label="Previous Day"
                    aria-label="Previous Day Tooltip"
                  >
                    <IconButton
                      icon={<ChevronLeftIcon fontSize="24px" />}
                      aria-label="Previous Day"
                      variant="unstyled"
                      size="sm"
                      onClick={handlePreviousDay}
                    />
                  </Tooltip>
                  <DatePicker
                    selected={selectedDate}
                    onChange={handleDateChange}
                    dateFormat="yyyy-MM-dd"
                    className="dateInput"
                    disabled
                    ref={datePickerRef}
                    open={calendarOpen}
                    onClickOutside={() => setCalendarOpen(false)}
                    maxDate={new Date()} // This prevents selecting any future date
                  />

                  {/* <SlCalender onClick={toggleCalendar} /> */}
                  <IconButton
                    icon={<SlCalender />}
                    aria-label="Select Date"
                    variant="transparent"
                    size="sm"
                    onClick={toggleCalendar}
                  />
                  {/* </Text> */}
                  <Tooltip label="Next Day" aria-label="Next Day Tooltip">
                    <IconButton
                      icon={<ChevronRightIcon fontSize="24px" />}
                      aria-label="Next Day"
                      variant="unstyled"
                      size="sm"
                      onClick={handleNextDay}
                    />
                  </Tooltip>
                </HStack>
              </Flex>
            </Box>

            {/* Second Part (Playback Controls and Options) */}
            <Flex
              alignItems="center"
              justifyContent={{ base: "space-between", md: "flex-start" }}
              gap={{ base: 2, md: 4 }}
              w={{ base: "100%", md: "auto" }}
              mb={{ base: 2, md: 0 }}
            >
              <HStack
                spacing={{ base: 2, md: 3 }}
                gap={1}
                mx={{ base: 2, md: 4 }}
                justifyContent={{ base: "space-between", md: "flex-start" }}
                w={{ base: "100%", md: "auto" }}
              >
                {/* Play/Pause and Navigation */}
                {isPlayBack && (
                  <Tooltip
                    label="Rewind 30 seconds"
                    aria-label="Rewind 30 seconds Tooltip"
                  >
                    <IconButton
                      icon={<RiReplay30Line size="25px" />}
                      aria-label="Backward 30 seconds"
                      variant="ghost"
                      size="sm"
                      onClick={handlePrev}
                    />
                  </Tooltip>
                )}
                {/* <button onClick={handlePrev}>Prev</button>
 <button onClick={handleNext}>Next</button> */}
                <Tooltip
                  label={isPlaying ? "Pause" : "Play"}
                  aria-label="Play/Pause Tooltip"
                >
                  <IconButton
                    icon={
                      isPlaying ? (
                        <FaPause size={"16px"} />
                      ) : (
                        <FaPlay size={"16px"} />
                      )
                    }
                    aria-label="Play/Pause"
                    variant="outline"
                    size="sm"
                    onClick={handlePlayPause}
                    borderRadius="50%"
                    bg={useColorModeValue(
                      "custom.primary",
                      "custom.darkModePrimary",
                    )}
                    display={{ base: "flex", md: "flex" }}
                  />
                </Tooltip>

                {isPlayBack && (
                  <Tooltip
                    label="Forward 30 seconds"
                    aria-label="Forward 30 seconds Tooltip"
                  >
                    <IconButton
                      icon={<RiForward30Line size="25px" />}
                      aria-label="Forward 30 seconds"
                      variant="ghost"
                      size="sm"
                      onClick={handleNext}
                    />
                  </Tooltip>
                )}
                {/* </HStack> */}

                {/* <HStack
                spacing={{ base: 2, md: 3 }}
                justifyContent={{ base: "flex-start", md: "flex-start" }}
                w={{ base: "100%", md: "auto" }}
                > */}
                {/* <Menu>
                <MenuButton
                as={Button}
                size="sm"
                fontSize="12px"
                bg={useColorModeValue(
                "custom.primary",
                "custom.darkModePrimary"
                )}
                >
                1x ▼
                </MenuButton>
                <MenuList>
                <MenuItem onClick={() => console.log("Set speed to 0.5x")}>
                0.5x
                </MenuItem>
                <MenuItem onClick={() => console.log("Set speed to 1x")}>
                1x
                </MenuItem>
                <MenuItem onClick={() => console.log("Set speed to 1.5x")}>
                1.5x
                </MenuItem>
                <MenuItem onClick={() => console.log("Set speed to 2x")}>
                2x
                </MenuItem>
                </MenuList>
                </Menu> */}
                <Box display={"flex"} gap={2}>
                  <Tooltip
                    label={isMuted ? "Unmute" : "Mute"}
                    aria-label="Mute Tooltip"
                  >
                    <IconButton
                      icon={
                        isMuted ? (
                          <FaVolumeMute size="16px" />
                        ) : (
                          <FaVolumeUp size="16px" />
                        )
                      }
                      aria-label="Volume"
                      variant="unstyled"
                      size="sm"
                      onClick={toggleMute}
                      disabled={cameraStatus === "offline"}
                    />
                  </Tooltip>
                  <Slider
                    value={isMuted ? 0 : volume}
                    min={0}
                    max={100}
                    step={1}
                    size="sm"
                    width="80px"
                    color="custom.primary"
                    onChange={handleVolumeChange}
                    display={"block"}
                    disabled={cameraStatus === "offline"}
                  >
                    <SliderTrack
                      bg={useColorModeValue(
                        "custom.primary",
                        "custom.darkModePrimary",
                      )}
                    >
                      <SliderFilledTrack
                        bg={useColorModeValue(
                          "custom.primary",
                          "custom.darkModePrimary",
                        )}
                      />
                    </SliderTrack>
                    <Tooltip
                      label={isMuted ? "0" : `${volume}`}
                      aria-label="Volume tooltip"
                      placement="top"
                      hasArrow
                    >
                      <SliderThumb
                        boxSize={3}
                        bg={useColorModeValue(
                          "custom.primary",
                          "custom.darkModePrimary",
                        )}
                      />
                    </Tooltip>
                  </Slider>
                </Box>

                {/* Recodring button for Mobile View */}
                <Tooltip
                  label={isRecording ? "Stop Recording" : "Start Recording"}
                  aria-label="Recording Tooltip"
                >
                  <Button
                    onClick={onRecording}
                    size="sm"
                    variant="outline"
                    colorScheme={isRecording ? "green" : "red"}
                    // display="flex"
                    alignItems="center"
                    gap={2}
                    display={{ base: "flex", md: "none" }}
                    disabled={cameraStatus === "offline"}
                  >
                    <Text fontSize="sm">Rec</Text>
                    {isRecording ? (
                      <FaSquare size="10px" />
                    ) : (
                      <FaCircle size="10px" />
                    )}
                  </Button>
                </Tooltip>
              </HStack>
            </Flex>

            {/* Third Part Other Controls */}

            <Flex
              alignItems="center"
              justifyContent={{ base: "space-between", md: "flex-end" }}
              w={{ base: "100%", md: "auto" }}
              gap={{ base: 2, md: 4 }}
            >
              <HStack
                spacing={3}
                mt={{ base: 0, md: 0 }}
                justifyContent={{ base: "space-between", md: "flex-start" }}
                w={{ base: "100%", md: "auto" }}
              >
                {/* <Tooltip
                label={isPlaying ? "Pause" : "Play"}
                aria-label="Play/Pause Tooltip"
                >
                <IconButton
                icon={isPlaying ? <FaPause /> : <FaPlay />}
                aria-label="Play/Pause"
                variant="outline"
                size="sm"
                onClick={handlePlayPause}
                borderRadius="50%"
                bg={useColorModeValue(
                "custom.primary",
                "custom.darkModePrimary"
                )}
                display={{ base: "none", md: "none" }}
                />
                </Tooltip> */}
                {device.cameraType !== "A-Series" && (
                  <Image
                    src="/images/customAi.png"
                    alt="Custom AI"
                    cursor={
                      cameraStatus === "offline" ? "not-allowed" : "pointer"
                    }
                    disabled={cameraStatus === "offline"}
                    draggable="false"
                    onContextMenu={(e) => e.preventDefault()}
                    onClick={() => setIsCustomAIEnabled(true)}
                    display={{ base: "none", md: "none", lg: "block" }}
                    loading="lazy"
                  />
                )}

                <Tooltip label="TalkBack" aria-label="TalkBack Tooltip">
                  <AudioRecorder
                    key={device.deviceId}
                    deviceId={device.deviceId}
                    disabled={cameraStatus === "offline"}
                  />
                </Tooltip>

                <Tooltip label="Fullscreen" aria-label="Fullscreen Tooltip">
                  <IconButton
                    icon={<BsArrowsFullscreen size="16px" />}
                    aria-label="Fullscreen"
                    variant="unstyled"
                    size="sm"
                    onClick={onFullscreen}
                    disabled={cameraStatus === "offline"}
                  />
                </Tooltip>

                {/* <Tooltip label="Screenshot" aria-label="Screenshot Tooltip">
                <IconButton
                icon={<TbCapture size="22px" />}
                aria-label="Screenshot"
                variant="ghost"
                size="sm"
                onClick={onScreenshot}
                />
                </Tooltip> */}
                {isPTZ && (
                  <Tooltip
                    label="PTZ Controls"
                    aria-label="PTZ Controls Tooltip"
                  >
                    <IconButton
                      icon={<MdControlCamera size="22px" />}
                      aria-label="Ptz Controls"
                      variant="unstyled"
                      size="sm"
                      onClick={toggleCameraPTZ}
                      disabled={cameraStatus === "offline" || isPlayBack}
                    />
                  </Tooltip>
                )}

                <Tooltip label="Zoom In" aria-label="Zoom In Tooltip">
                  <IconButton
                    icon={<FiZoomIn size="22px" />}
                    aria-label="Ptz Controls"
                    variant="unstyled"
                    size="sm"
                    onClick={zoomIn}
                    fontWeight={"1000"}
                    disabled={cameraStatus === "offline"}
                  />
                </Tooltip>

                <Tooltip label="Zoom Out" aria-label="Zoom Out Tooltip">
                  <IconButton
                    icon={<FiZoomOut size="22px" />}
                    aria-label="Ptz Controls"
                    variant="unstyled"
                    size="sm"
                    onClick={zoomOut}
                    disabled={cameraStatus === "offline"}
                  />
                </Tooltip>

                {/* <Tooltip
                label="Image Segmentation"
                aria-label="PTZ Controls Tooltip"
                >
                <IconButton
                icon={<LuBrainCog size="22px" />} 
                aria-label="Image Segmentation"
                variant="ghost"
                size="sm"
                onClick={handleSegmentation}
                />
                </Tooltip> */}

                <Tooltip
                  label={isRecording ? "Stop Recording" : "Start Recording"}
                  aria-label="Recording Tooltip"
                >
                  <Button
                    onClick={onRecording}
                    size="sm"
                    variant="outline"
                    colorScheme={isRecording ? "green" : "red"}
                    // display="flex"
                    alignItems="center"
                    gap={2}
                    display={{ base: "none", md: "flex" }}
                    disabled={cameraStatus === "offline"}
                  >
                    <Text fontSize="sm">Rec</Text>
                    {isRecording ? (
                      <FaSquare size="10px" />
                    ) : (
                      <FaCircle size="10px" />
                    )}
                  </Button>
                </Tooltip>
                {/* show Go live only when it is DVR */}
                {/* {plan?.includes("DVR") && (
                  <Tooltip label="Go Live" aria-label="Go Live Tooltip">
                    <Button
                      variant={"outline"}
                      size="sm"
                      colorScheme="red"
                      gap={1}
                      display={{ base: "none", md: "none", lg: "flex" }}
                      onClick={handleGoLive}
                    >
                      <FaCircle size="10px" mr={3} />
                      <Text fontSize="sm">Go Live</Text>
                    </Button>
                  </Tooltip>
                )} */}
                <Tooltip
                  label="More Options"
                  aria-label="More Options Tooltip"
                  hasArrow
                >
                  <Menu>
                    <MenuButton
                      as={IconButton}
                      icon={<FaEllipsisV size="16px" />}
                      aria-label="More Options"
                      variant="unstyled"
                      size="sm"
                    />
                    <MenuList
                      minW="200px"
                      p="2"
                      bg={menuBg}
                      sx={{
                        "button[role=menuitem]": {
                          background: menuBg,
                        },
                        "button[role=menuitem]:hover": {
                          background: bgColor,
                        },
                        "button[role=menuitem]:focus": {
                          background: bgColor,
                        },
                        "button[role=menuitem]:active": {
                          background: bgColor,
                        },
                      }}
                    >
                      {/* Disabled Item - Styled to look more subtle */}
                      <MenuItem
                        isDisabled
                        _disabled={{ opacity: 0.9, cursor: "default" }}
                      >
                        <Flex direction="column" gap="2" flexWrap="wrap">
                          {/* Data Consumed Section */}
                          <Flex align="center" gap="2">
                            <Text fontSize="sm" color={textColor}>
                              Data Consumed:
                            </Text>
                            <Text
                              fontSize="sm"
                              fontWeight="bold"
                              color={(() => {
                                const consumedValue = Number(
                                  totalData
                                    ?.toString()
                                    .match(/\d+(\.\d+)?/)?.[0],
                                );

                                return consumedValue < 10000 // < 10GB → green
                                  ? greenColor
                                  : consumedValue < 30000 // < 30GB → yellow
                                  ? "yellow.500"
                                  : redColor; // >= 30GB → red
                              })()}
                            >
                              ({totalData})
                            </Text>
                          </Flex>

                          {/* SD Card Section (Will Appear on the Next Line) */}
                          <Flex align="center" gap="2">
                            <Text fontSize="sm">SD Card:</Text>
                            <Text
                              fontSize="sm"
                              fontWeight="bold"
                              color={
                                sdData?.LeaveSpacesize
                                  ? sdData.LeaveSpacesize / 1024 < 10
                                    ? redColor
                                    : sdData.LeaveSpacesize / 1024 < 30
                                    ? "yellow.500"
                                    : greenColor
                                  : redColor
                              }
                            >
                              {sdData?.LeaveSpacesize && sdData?.TotalSpacesize
                                ? `${(sdData.LeaveSpacesize / 1024).toFixed(
                                    2,
                                  )} ${
                                    sdData.LeaveSpacesize > 1024 ? "GB" : "MB" // add GB/MB suffix
                                  }/ ${(sdData.TotalSpacesize / 1024).toFixed(
                                    2,
                                  )} ${
                                    sdData.TotalSpacesize > 1024 ? "GB" : "MB" // add GB/MB suffix
                                  }`
                                : "SD Card Not Detected"}
                            </Text>
                          </Flex>

                          <Flex align="center" gap="2">
                            <Text fontSize="sm" color={textColor}>
                              Recording Time Left:
                            </Text>
                            <Text
                              fontSize="sm"
                              fontWeight="bold"
                              color={
                                sdData === "no_sd_card"
                                  ? redColor
                                  : sdData?.LeaveRecTimeHour
                                  ? sdData.LeaveRecTimeHour < 10
                                    ? redColor
                                    : sdData.LeaveRecTimeHour < 30
                                    ? "yellow.500"
                                    : greenColor
                                  : redColor
                              }
                            >
                              {sdData === "no_sd_card"
                                ? "N/A"
                                : sdData?.LeaveRecTimeHour
                                ? `${sdData.LeaveRecTimeHour} hrs`
                                : "N/A"}
                            </Text>
                          </Flex>
                        </Flex>
                      </MenuItem>

                      <MenuDivider />

                      {/* Actionable Items */}
                      {/* Screenshot Option with Icon */}
                      <MenuItem
                        onClick={onScreenshot}
                        isDisabled={cameraStatus === "offline"}
                      >
                        <Flex align="center" gap={2}>
                          <TbCapture size="20px" />
                          <Text>Screenshot</Text>
                        </Flex>
                      </MenuItem>

                      {isMobile ? (
                        <>
                          <MenuItem onClick={handleOpenModal}>
                            <Flex align="center" gap={2}>
                              <DownloadIcon size="20px" />
                              <Text>Cloud Recording</Text>
                            </Flex>
                          </MenuItem>

                          <MenuItem onClick={handleSDOpenModal}>
                            <Flex align="center" gap={2}>
                              <FaSimCard size="20px" />
                              <Text>SD Card Recording</Text>
                            </Flex>
                          </MenuItem>
                        </>
                      ) : (
                        <Menu placement="left-start" closeOnSelect={false}>
                          <MenuButton
                            as={MenuItem}
                            _hover={{ bg: bgColor }}
                            _focus={{ bg: bgColor }}
                            _active={{ bg: bgColor }}
                          >
                            <Flex align="center" gap={2} w="100%">
                              <DownloadIcon size="20px" />
                              <Text>Download Recording</Text>
                              <Box ml="auto" opacity={0} fontSize="14px">
                                ◀
                              </Box>
                            </Flex>
                          </MenuButton>

                          <MenuList
                            minW="180px"
                            bg={menuBg}
                            sx={{
                              "button[role=menuitem]": { background: menuBg },
                              "button[role=menuitem]:hover": {
                                background: bgColor,
                              },
                            }}
                          >
                            <MenuItem onClick={handleOpenModal}>
                              <Flex align="center" gap={2}>
                                <DownloadIcon size="20px" />
                                <Text>Cloud Recording</Text>
                              </Flex>
                            </MenuItem>

                            <MenuItem onClick={handleSDOpenModal}>
                              <Flex align="center" gap={2}>
                                <FaSimCard size="20px" />
                                <Text>SD Card Recording</Text>
                              </Flex>
                            </MenuItem>
                          </MenuList>
                        </Menu>
                      )}

                      {device.cameraType !== "A-Series" && (
                        <MenuItem
                          onClick={() => setIsCustomAIEnabled(true)}
                          isDisabled={cameraStatus === "offline"}
                          display={{ base: "flex", md: "flex", lg: "none" }}
                        >
                          <Flex align="center" gap={2}>
                            <LuBrainCog size="20px" />
                            <Text>Custom AI</Text>
                          </Flex>
                        </MenuItem>
                      )}

                      {pageType !== "sharedCamera" && (
                        <MenuItem
                          onClick={() =>
                            openSetting("Camera Settings", device.deviceId)
                          }
                        >
                          <Flex align="center" gap={2}>
                            <IoSettings size="20px" />
                            <Text>Camera Settings</Text>
                          </Flex>
                        </MenuItem>
                      )}
                    </MenuList>
                  </Menu>
                </Tooltip>
              </HStack>
            </Flex>
            {isOn ? (
              <>
                <EdgeTimeline
                  date={selectedDate}
                  plan={device.plan}
                  deviceid={device.deviceId}
                  onUrlChange={updateUrl}
                  p2porigin={device.p2purl}
                ></EdgeTimeline>

                <HStack
                  align="start"
                  spacing={4}
                  wrap="wrap" // Ensures proper wrapping if needed
                >
                  {events.map((event, index) => (
                    <HStack key={index} spacing={2} align="center">
                      <Box
                        w={4}
                        h={4}
                        borderRadius="full"
                        bg={event.color}
                        display="inline-block"
                      />
                      <Text fontSize={{ base: "12px", md: "sm" }}>
                        {event[labelType]}
                      </Text>
                    </HStack>
                  ))}
                </HStack>
              </>
            ) : (
              <>
                <Cloud_Timeline
                  ref={timelineRef}
                  media={(device.mediaUrl || "").replace(/:(?:443|9443)$/, "")}
                  date={selectedDate}
                  plan="DVR"
                  deviceid={device.deviceId}
                  onUrlChange={updateUrl}
                  onTotalDataChange={handleTotalDataChange}
                ></Cloud_Timeline>
              </>
            )}
          </Flex>
        </Box>
        {/* Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          isCentered
          size={"lg"}
        >
          <ModalOverlay bg={modalOverlayBg} />
          <ModalContent
            bg={useColorModeValue(
              theme.colors.custom.lightModeBg,
              theme.colors.custom.darkModeBg,
            )}
            color={textColor}
            width={{ base: "90%", md: "100%" }}
            maxW="656px"
            boxShadow={modalBoxShadow}
          >
            <ModalHeader
              textAlign={"center"}
              p={1}
              mt={3}
              fontSize={"md"}
              color={textColor}
            >
              Cloud Recording Download
            </ModalHeader>
            <ModalBody pb={6} textAlign="center">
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
                      Downloading video...
                    </Text>
                  </VStack>
                </Box>
              )}
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                width="100%"
                // padding="10px"
                p={1}
              >
                <FormControl mb={4} width={{ base: "95%", md: "350px" }}>
                  <FormLabel fontSize="sm" fontWeight="bold">
                    Select Date
                  </FormLabel>
                  <Input
                    type="date"
                    max={new Date().toISOString().split("T")[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    borderRadius="md"
                    border="1px solid"
                    borderColor={secondaryTextColor}
                    color={textColor}
                    _focus={{
                      borderColor: focusColor,
                      boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                    }}
                    _hover={{
                      boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                      borderColor: focusColor, // keep border unchanged
                    }}
                  />
                </FormControl>

                <HStack spacing={4} width={{ base: "95%", md: "350px" }}>
                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="bold">
                      From
                    </FormLabel>
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) =>
                        handleCloudStartTimeChange(e.target.value)
                      }
                      color={textColor}
                      borderRadius="md"
                      border="1px solid"
                      borderColor={secondaryTextColor}
                      disabled={!date}
                      _focus={{
                        borderColor: focusColor,
                        boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                      }}
                      _hover={{
                        boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                        borderColor: focusColor, // keep border unchanged
                      }}
                    />
                    {!date && (
                      <Box
                        position="absolute"
                        top="0"
                        left="0"
                        right="0"
                        bottom="0"
                        onClick={handleClick}
                        cursor="not-allowed"
                      />
                    )}
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="bold">
                      To
                    </FormLabel>
                    <Input
                      type="time"
                      // max={getCurrentTime()}
                      value={endTime}
                      onChange={(e) => handleCloudEndTimeChange(e.target.value)}
                      borderRadius="md"
                      border="1px solid"
                      borderColor={secondaryTextColor}
                      color={textColor}
                      disabled={!date}
                      _focus={{
                        borderColor: focusColor,
                        boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                      }}
                      _hover={{
                        boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                        borderColor: focusColor, // keep border unchanged
                      }}
                    />
                    {!date && (
                      <Box
                        position="absolute"
                        top="0"
                        left="0"
                        right="0"
                        bottom="0"
                        onClick={handleClick}
                        cursor="not-allowed"
                      />
                    )}
                  </FormControl>
                </HStack>
                <HStack mt={4}>
                  {/* <InfoIcon /> */}
                  <Text fontSize="sm" color={secondaryTextColor}>
                    Time must be between 1 and 10 minutes{" "}
                  </Text>
                </HStack>
              </Box>
            </ModalBody>

            <Box
              mt={8}
              borderBottomWidth="2px"
              borderBottomStyle="solid"
              borderColor={borderColor}
            />

            <ModalFooter
              flexDirection="column"
              alignItems="center"
              p={0}
              mt={3}
              mb={3}
            >
              <Flex
                direction={"row"}
                alignItems="center"
                justifyContent="center"
                w="100%"
                gap={4}
              >
                <Button
                  onClick={handleCloseModal}
                  w="144px"
                  h={"34px"}
                  border="1px"
                  background="0"
                  color={closeColor}
                  borderColor={closeColor}
                  _hover={{ background: "none" }}
                  borderRadius={"8px"}
                >
                  Cancel
                </Button>

                <Button
                  onClick={() => handleCloudDownload()}
                  w="144px"
                  h={"34px"}
                  background={useColorModeValue(
                    theme.colors.custom.primary,
                    theme.colors.custom.darkModePrimary,
                  )}
                  color={useColorModeValue(
                    theme.colors.custom.lightModeText,
                    theme.colors.custom.darkModeText,
                  )}
                  fontWeight={"normal"}
                  _hover={{
                    backgroundColor: useColorModeValue(
                      theme.colors.custom.darkModePrimary,
                      theme.colors.custom.primary,
                    ),
                    color: useColorModeValue(
                      theme.colors.custom.darkModeText,
                      theme.colors.custom.lightModeText,
                    ),
                  }}
                  borderRadius={"8px"}
                  // isDisabled={isDownloading}
                  isDisabled={
                    isDownloading ||
                    !startTime ||
                    !endTime ||
                    !isValidRange(startTime, endTime)
                  }
                >
                  Download
                </Button>
              </Flex>
            </ModalFooter>
          </ModalContent>
        </Modal>

        {/* SD Card */}
        <Modal
          isOpen={isSDModalOpen}
          onClose={handleSDCloseModal}
          isCentered
          size={"lg"}
        >
          <ModalOverlay bg={modalOverlayBg} />
          <ModalContent
            bg={useColorModeValue(
              theme.colors.custom.lightModeBg,
              theme.colors.custom.darkModeBg,
            )}
            color={textColor}
            width={{ base: "90%", md: "100%" }}
            maxW="656px"
            boxShadow={modalBoxShadow}
          >
            <ModalHeader
              textAlign={"center"}
              p={1}
              mt={3}
              fontSize={"md"}
              color={textColor}
            >
              SD Card Recording Download
            </ModalHeader>
            <ModalBody
              color={useColorModeValue(
                theme.colors.custom.lightModeText,
                theme.colors.custom.darkModeText,
              )}
            >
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
                      Downloading video...
                    </Text>
                  </VStack>
                </Box>
              )}
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                width="100%"
                // padding="10px"
                p={1}
              >
                <FormControl mb={4} width={{ base: "95%", md: "350px" }}>
                  <FormLabel fontSize="sm" fontWeight="bold">
                    Select Date
                  </FormLabel>
                  <Input
                    type="date"
                    max={new Date().toISOString().split("T")[0]}
                    value={sdDate}
                    onChange={(e) => setSDDate(e.target.value)}
                    borderRadius="md"
                    border="1px solid"
                    borderColor={secondaryTextColor}
                    _focus={{
                      borderColor: focusColor,
                      boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                    }}
                    _hover={{
                      boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                      borderColor: focusColor, // keep border unchanged
                    }}
                  />
                </FormControl>

                <Box spacing={4} width={{ base: "95%", md: "350px" }}>
                  <Flex gap={3}>
                    <FormControl>
                      <FormLabel fontSize="sm" fontWeight="bold">
                        From
                      </FormLabel>
                      <Input
                        type="time"
                        value={sdStartTime}
                        onChange={(e) =>
                          handleSDStartTimeChange(e.target.value)
                        }
                        borderRadius="md"
                        border="1px solid"
                        borderColor={secondaryTextColor}
                        disabled={!sdDate}
                        _focus={{
                          borderColor: focusColor,
                          boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                        }}
                        _hover={{
                          boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                          borderColor: focusColor, // keep border unchanged
                        }}
                      />
                      {!sdDate && (
                        <Box
                          position="absolute"
                          top="0"
                          left="0"
                          right="0"
                          bottom="0"
                          onClick={handleClick}
                          cursor="not-allowed"
                        />
                      )}
                    </FormControl>
                    <FormControl>
                      <FormLabel fontSize="sm" fontWeight="bold">
                        To
                      </FormLabel>
                      <Input
                        type="time"
                        value={sdEndTime}
                        onChange={(e) => handleSDEndTimeChange(e.target.value)}
                        borderRadius="md"
                        border="1px solid"
                        borderColor={secondaryTextColor}
                        disabled={!sdDate}
                        _focus={{
                          borderColor: focusColor,
                          boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                        }}
                        _hover={{
                          boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                          borderColor: focusColor, // keep border unchanged
                        }}
                      />
                      {!sdDate && (
                        <Box
                          position="absolute"
                          top="0"
                          left="0"
                          right="0"
                          bottom="0"
                          onClick={handleClick}
                          cursor="not-allowed"
                        />
                      )}
                    </FormControl>
                  </Flex>
                  <HStack
                    mt={4}
                    justifyContent={"center"}
                    alignItems={"center"}
                  >
                    {/* <InfoIcon /> */}
                    <Text fontSize="sm" color={secondaryTextColor}>
                      Time must be between 1 and 20 minutes{" "}
                    </Text>
                  </HStack>
                </Box>
              </Box>
              {/* Note about duration */}
            </ModalBody>

            <Box
              mt={8}
              borderBottomWidth="2px"
              borderBottomStyle="solid"
              borderColor={borderColor}
            />

            <ModalFooter
              flexDirection="column"
              alignItems="center"
              p={0}
              mt={3}
              mb={3}
            >
              <Flex
                direction={"row"}
                alignItems="center"
                justifyContent="center"
                w="100%"
                gap={4}
              >
                <Button
                  onClick={handleSDCloseModal}
                  w="144px"
                  h={"34px"}
                  border="1px"
                  background="0"
                  color={closeColor}
                  borderColor={closeColor}
                  _hover={{ background: "none" }}
                  borderRadius={"8px"}
                >
                  Cancel
                </Button>

                <Button
                  onClick={() =>
                    handleSDDownload(
                      device.deviceId,
                      sdDate,
                      sdStartTime,
                      sdEndTime,
                    )
                  }
                  w="144px"
                  h={"34px"}
                  background={useColorModeValue(
                    theme.colors.custom.primary,
                    theme.colors.custom.darkModePrimary,
                  )}
                  color={useColorModeValue(
                    theme.colors.custom.lightModeText,
                    theme.colors.custom.darkModeText,
                  )}
                  fontWeight={"normal"}
                  _hover={{
                    backgroundColor: useColorModeValue(
                      theme.colors.custom.darkModePrimary,
                      theme.colors.custom.primary,
                    ),
                    color: useColorModeValue(
                      theme.colors.custom.darkModeText,
                      theme.colors.custom.lightModeText,
                    ),
                  }}
                  isDisabled={
                    isDownloading ||
                    !sdStartTime ||
                    !sdEndTime ||
                    !isValidRange(sdStartTime, sdEndTime)
                  }
                  borderRadius={"8px"}
                >
                  Download
                </Button>
              </Flex>
            </ModalFooter>
          </ModalContent>
        </Modal>

        {device.cameraType !== "ABD" ? (
          <CameraSettingModal
            isModalOpen={isOpen}
            onClose={onClose}
            activeModal={activeModal}
            selectedDeviceId={selectedDeviceId}
            selectedCameraName={device.cameraName}
            selectedCameraType={device.cameraType}
            setSelectedDeviceId={setSelectedDeviceId}
            setActiveModal={setActiveModal}
          />
        ) : (
          <AbdCameraSettingsModal
            isModalOpen={isOpen}
            onClose={onClose}
            activeModal={activeModal}
            // closeModal={closeModal}
            selectedDeviceId={selectedDeviceId}
            selectedCameraName={device.cameraName}
            selectedCameraType={device.cameraType}
            setSelectedDeviceId={setSelectedDeviceId}
            setActiveModal={setActiveModal}
          />
        )}

        <Modal
          isOpen={isCustomAIEnabled}
          onClose={onClose}
          size="lg"
          isCentered
        >
          <ModalOverlay bg={modalOverlayBg} />
          <ModalContent
            bg={useColorModeValue(
              theme.colors.custom.lightModeBg,
              theme.colors.custom.darkModeBg,
            )}
            color={textColor}
            width={{ base: "90%", md: "100%" }}
            maxW="456px"
            boxShadow={modalBoxShadow}
          >
            <ModalHeader
              textAlign={"center"}
              p={1}
              mt={3}
              fontSize={"md"}
              color={textColor}
            >
              Custom AI
            </ModalHeader>

            <ModalBody
              color={useColorModeValue(
                theme.colors.custom.lightModeText,
                theme.colors.custom.darkModeText,
              )}
            >
              {/* Input Field */}
              <Input
                size="sm"
                placeholder="eg : black car, person with White shirt"
                value={aiValue}
                borderColor={secondaryTextColor}
                borderRadius="10px"
                color={textColor}
                px={4}
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                onChange={(e) => setAiValue(e.target.value)}
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                  borderColor: focusColor, // keep border unchanged
                }}
              />
              <Text
                fontSize="xs"
                color={secondaryTextColor}
                // textAlign="center"
                mt={2}
                fontStyle="italic"
                fontWeight={"semibold"}
              >
                Note: Please enter multiple values separated by commas.
              </Text>
              {/* Save Button */}
              <ModalFooter
                flexDirection="column"
                alignItems="center"
                p={0}
                mt={3}
                mb={3}
              >
                <Flex
                  direction={"row"}
                  alignItems="center"
                  justifyContent="center"
                  w="100%"
                  gap={4}
                >
                  <Button
                    onClick={() => {
                      setIsCustomAIEnabled(false);
                      setAiValue("");
                    }}
                    w="144px"
                    h={"34px"}
                    border="1px"
                    background="0"
                    color={closeColor}
                    borderColor={closeColor}
                    _hover={{ background: "none" }}
                    borderRadius={"8px"}
                  >
                    Cancel
                  </Button>
                  <Button
                    w="144px"
                    h={"34px"}
                    background={useColorModeValue(
                      theme.colors.custom.primary,
                      theme.colors.custom.darkModePrimary,
                    )}
                    color={useColorModeValue(
                      theme.colors.custom.lightModeText,
                      theme.colors.custom.darkModeText,
                    )}
                    fontWeight={"normal"}
                    _hover={{
                      backgroundColor: useColorModeValue(
                        theme.colors.custom.darkModePrimary,
                        theme.colors.custom.primary,
                      ),
                      color: useColorModeValue(
                        theme.colors.custom.darkModeText,
                        theme.colors.custom.lightModeText,
                      ),
                    }}
                    borderRadius={"8px"}
                    onClick={handleSaveAiValue}
                  >
                    Save
                  </Button>
                </Flex>
              </ModalFooter>
            </ModalBody>
          </ModalContent>
        </Modal>
      </>
    );
  },
);

export default PlayerControls;
