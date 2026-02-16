import {
  Box,
  Flex,
  Text,
  Tabs,
  TabList,
  Tab,
  Input,
  InputGroup,
  IconButton,
  SimpleGrid,
  Button,
  useColorModeValue,
  InputLeftElement,
  HStack,
  Tag,
  Tooltip,
  Skeleton,
  InputRightElement,
  Icon,
  useDisclosure,
  useToast,
  RadioGroup,
  VStack,
  Radio,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  Spinner,
  Fade,
  Portal,
} from "@chakra-ui/react";
import { useEffect, useState, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getAllCameras,
  getSharedCamera,
  getSharedEmails,
  updateCamera,
} from "../actions/cameraActions";
import { MdGridView } from "react-icons/md";
import { TfiLayoutListThumb } from "react-icons/tfi";
import { IoSearchOutline } from "react-icons/io5";
import { LuLayoutList } from "react-icons/lu";

import theme from "../theme";
import { ChevronUpIcon } from "@chakra-ui/icons";
import NoCameraFound from "../components/NoCameraFound";
import MobileHeader from "../components/MobileHeader";
import RenameDeviceModal from "../components/Modals/RenameDeviceModal";
import CameraSettingModal from "../components/Modals/CameraSettingModal";
import GrantAccesModal from "../components/Modals/GrantAccesModal";
import RemoveSharedCameraModal from "../components/Modals/RemoveSharedCameraModal";
import RemoveUserCamera from "../components/Modals/RemoveUserCamera";
import WifiModal from "../components/Modals/WifiModal";
import ViewSharingAccess from "../components/Modals/ViewSharingAccess";
import CameraCard from "../components/CameraCard";
import GridViewSkeleton from "../components/Skeleton/GridViewSkeleton";
import ListViewSkeleton from "../components/Skeleton/ListViewSkeleton";
import AbdCameraSettingsModal from "../components/Modals/AbdCameraSettingsModal";

const Cameras = () => {
  const toast = useToast();
  const [isGridView, setGridView] = useState(() => {
    // Load the view preference from localStorage on initialization
    const savedView = localStorage.getItem("cameraView");
    return savedView ? savedView === "grid" : true; // Default to Grid View
  });
  const [tempView, setTempView] = useState(
    isGridView ? "Grid View" : "List View"
  ); // Temporary state for the selection
  const [cameras, setCameras] = useState([]);
  const [sharedCameras, setSharedCameras] = useState([]);
  const [sortStatus, setSortStatus] = useState("online");
  const [isLoading, setIsLoading] = useState(true); // Loading state
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(isGridView ? 6 : 20);
  // const tabBg = useColorModeValue("#F1EFFE", "#5F4BB6");
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [activeModal, setActiveModal] = useState(null);
  const [selectedCameraId, setSelectedCameraId] = useState(null);
  const [selectedCameraName, setSelectedCameraName] = useState(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const [selectedCameraType, setSelectedCameraType] = useState(null);
  const [selectedEmailId, setSelectedEmailId] = useState(null);
  const [activeTab, setActiveTab] = useState("General");
  const [camerasTab, setCamerasTab] = useState("My Cameras");
  const [timeZoneOffset, setTimeZoneOffset] = useState("+00:00"); // Initial timezone value
  const MAX_CHARACTERS = 30;
  const [sharedEmails, setSharedEmails] = useState([]);
  const [totalCameras, setTotalCameras] = useState(0);
  const [totalSharedCameras, setTotalSharedCameras] = useState(0);
  // OTA Setting States
  const [otaVersion, setOtaVersion] = useState("");
  const [isWiFiModalOpen, setWiFiModalOpen] = useState(false); // Manage modal state
  const [timer, setTimer] = useState(120);
  const [hasFetched, setHasFetched] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true); // Track if more data is available

  const [isLoadingMore, setIsLoadingMore] = useState(false); // Loading state for infinite scroll
  const [showScrollToTop, setShowScrollToTop] = useState(false);

  const [abdDeviceCount, setAbdDeviceCount] = useState("");
  const scrollContainerRef = useRef(null); // Reference to scroll container
  const sentinelRef = useRef(null);
  const searchInputRef = useRef(null);

  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const footerBorderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const handleTimeZoneChange = (event) => {
    setTimeZoneOffset(event.target.value);
  };

  const openModal = (modal, cameraId, cameraName) => {
    setActiveModal(modal);
    setSelectedCameraId(cameraId);
    setSelectedCameraName(cameraName);
    onOpen();
  };

  const openSettingsModal = (modal, deviceId, cameraName, productType) => {
    setOtaVersion("");
    setActiveModal(modal);
    // setQRModalOpen(true);
    setSelectedDeviceId(deviceId);
    setSelectedCameraName(cameraName);
    setSelectedCameraType(productType);
    onOpen();
  };

  const openShareModal = (modal, deviceId, name) => {
    setActiveModal(modal);
    setSelectedDeviceId(deviceId);
    setSelectedCameraName(name);
    onOpen();
  };

  const openShareAccessModal = (modal, deviceId) => {
    fetchSharedEmails(deviceId);
    setActiveModal(modal);
    setSelectedDeviceId(deviceId);
    onOpen();
  };

  const openRemoveSharedCameraModal = (modal, deviceId) => {
    setActiveModal(modal);
    setSelectedDeviceId(deviceId);
    onOpen();
  };

  const openRemoveCamera = (modal, deviceId) => {
    setActiveModal(modal);
    setSelectedDeviceId(deviceId);
    onOpen();
  };

  const openRemoveAdminShareModal = (modal, deviceId, email) => {
    setActiveModal(modal);
    setSelectedEmailId(email);
    setSelectedDeviceId(deviceId);
    onOpen();
  };

  const closeModal = () => {
    setActiveModal(null);
    setActiveTab("General");
    onClose();
  };

  const handleUpdateCameraName = async (name) => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast({
        title: "Camera name cannot be empty.",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      return;
    }
    const isValidName = /^[a-zA-Z0-9 _-]+$/.test(trimmedName);
    if (!isValidName) {
      toast({
        description:
          "Only letters, numbers, spaces, underscores, and hyphens are allowed.",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      return;
    }
    try {
      const response = await updateCamera(selectedCameraId, trimmedName);
      // console.log("Rename success:", response);

      if (response.success) {
        toast({
          title: response.message,
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else {
        toast({
          title: response.message || "Failed to update camera name.",
          status: "error",
          duration: 1500,
          isClosable: true,
        });
      }

      closeModal();
      setSelectedCameraId(null);
      setCameras([]);
      setSelectedCameraName(null);
      fetchAllCameras(1);
    } catch (error) {
      console.error("Error updating camera:", error);
      toast({
        title: error.response.data.message,
        status: "error",
        duration: 1500,
        isClosable: true,
      });
    }
  };

  const tabActiveColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const onlineBackgroundColor = useColorModeValue(
    "rgba(0,128,0,0.2)",
    "rgba(0,128,0,0.5)"
  );

  const offlineBackgroundColor = useColorModeValue(
    "rgba(128,0,0,0.2)",
    "rgba(128,0,0,0.5)"
  );

  const onlineFontColor = useColorModeValue(
    "custom.lightModeGreen",
    "custom.darkModeGreen"
  );

  const offlineFontColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const selectedTab = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  );

  const textRevColor = useColorModeValue(
    "custom.darkModeText",
    "custom.lightModeText"
  );

  const fetchAllCameras = async (resetData = false) => {
    try {
      if (resetData) {
        setIsLoading(true);
        setPage(1);
      } else {
        setIsLoadingMore(true);
      }

      const currentPage = resetData ? 1 : page;
      const response = await getAllCameras(
        currentPage,
        itemsPerPage,
        search,
        sortStatus
      );

      if (resetData) {
        // Reset data for new search/filter
        setCameras(response.cameras || []);
        setPage(1);
      } else {
        // Append data for infinite scroll
        setCameras((prevCameras) => [
          ...prevCameras,
          ...(response.cameras || []),
        ]);
      }

      setTotalPages(response.totalPages || 0);
      setTotalCameras(response.total || 0);

      setAbdDeviceCount(response.abdCount || 0);
      // Check if there's more data to load
      setHasMoreData(currentPage < (response.totalPages || 0));
    } catch (error) {
      console.error("Error fetching cameras:", error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
      setHasFetched(true);
    }
  };

  // Load more data for infinite scroll
  const loadMoreData = useCallback(() => {
    // console.log('loadMoreData called:', { isLoadingMore, hasMoreData, isLoading, page });
    if (!isLoadingMore && hasMoreData && !isLoading) {
      setPage((prevPage) => {
        // console.log('Setting page from', prevPage, 'to', prevPage + 1);
        return prevPage + 1;
      });
    }
  }, [isLoadingMore, hasMoreData, isLoading, page]);

  // Scroll event handler
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const threshold = 100;

    // console.log('Scroll detected:', { scrollTop, scrollHeight, clientHeight });

    if (scrollHeight - scrollTop - clientHeight < threshold) {
      // console.log('Loading more data...');
      loadMoreData();
    }
  }, [loadMoreData]);

  // Throttled scroll handler
  const throttledHandleScroll = useCallback(() => {
    let timeoutId;
    return () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleScroll, 100);
    };
  }, [handleScroll]);

  const fetchSharedCameras = async () => {
    try {
      setIsLoading(true);
      const response = await getSharedCamera();
      // console.log("getSharedCameras", response);
      setSharedCameras(response.data || []);
      setTotalSharedCameras(response.data.length || 0);
    } catch (error) {
      console.error("Error fetching cameras:", error);
    } finally {
      setIsLoading(false); // Stop loading when data is fetched
    }
  };

  const fetchSharedEmails = async (deviceId) => {
    try {
      // setIsLoading(true);
      const response = await getSharedEmails(deviceId);
      setSharedEmails(response.data);
      // console.log("getSharedEmails", response);
    } catch (error) {
      console.error("Error fetching cameras:", error);
    } finally {
      setIsLoading(false); // Stop loading when data is fetched
    }
  };

  // Utility function to calculate the time difference
  const getTimeAgo = (timestamp) => {
    const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds
    const timeDiffInSeconds = currentTime - timestamp;

    if (timeDiffInSeconds < 60) {
      return `${timeDiffInSeconds} seconds ago`;
    } else if (timeDiffInSeconds < 3600) {
      const minutes = Math.floor(timeDiffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    } else if (timeDiffInSeconds < 86400) {
      const hours = Math.floor(timeDiffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    } else {
      const days = Math.floor(timeDiffInSeconds / 86400);
      return `${days} day${days > 1 ? "s" : ""} ago`;
    }
  };

  const updateCameraData = () => {
    setCameras((prevCameras) =>
      prevCameras.map((camera) => {
        const storedData = localStorage.getItem(
          `deviceImage_${camera.deviceId}`
        );
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          return {
            ...camera,
            imageUrl:
              parsedData.imageUrl || "https://view.arcisai.io/images/icon2.png", // Default fallback
            lastOpened: getTimeAgo(parsedData.timestamp),
          };
        }
        return {
          ...camera,
          imageUrl: "https://view.arcisai.io/images/icon2.png", // Default fallback
          lastOpened: "N/A",
        };
      })
    );
  };

  const handleViewChange = (isGrid) => {
    setGridView(isGrid);
    setItemsPerPage(isGrid ? 6 : 20); // Set itemsPerPage to 20 for list view, 6 for grid view
    // Reset data when view changes
    setCameras([]);
    setPage(1);
    setHasMoreData(true);
  };

  const handleSearch = () => {
    const input = search;

    if (input.startsWith(" ")) {
      toast({
        description: "No spaces allowed at the beginning",
        status: "warning",
        duration: 1500,
        isClosable: true,
      });
      setSearch("");
      return;
    }

    const isValidChars = /^[a-zA-Z0-9\s\-&_]*$/.test(input);
    if (!isValidChars) {
      toast({
        description: "Invalid search input",
        status: "warning",
        duration: 1500,
        isClosable: true,
      });
      setSearch("");
      return;
    }

    fetchAllCameras(page, 6, input); // All good, trigger fetch
  };

  // Handle click for sorting
  const handleSort = (status) => {
    if (status === sortStatus) {
      return;
    }
    setSortStatus(status);
    // sortCameras(status);
    setCameras([]);
    setPage(1);
    setHasMoreData(true);
    // console.log(status);
  };

  const handleCameraClick = (cameraId, status) => {
    navigate(`/camera/${cameraId}`, { state: { status } });
  };

  const handleOpenModal = (modalType) => {
    setActiveModal(modalType);
    onOpen();
  };

  const handleApply = () => {
    // Update the main state based on temporary selection
    if (tempView === "Grouping") {
      navigate("/grouping"); // Navigate only when "Grouping" is selected
    } else if (tempView === "ABD") {
      navigate("/abd");
    } else {
      setGridView(tempView === "Grid View");
    }
    onClose(); // Close the drawer
  };

  useEffect(() => {
    // Save the current view preference to localStorage whenever it changes
    localStorage.setItem("cameraView", isGridView ? "grid" : "list");

    // Set interval to update camera data from localStorage
    const intervalId = setInterval(updateCameraData, 5000);

    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, [isGridView]); // Depend on `isGridView` and `page`

  //
  useEffect(() => {
    // console.log("Fetching initial data...");
    setCameras([]);
    setPage(1);
    setHasMoreData(true);
    fetchAllCameras(true); // Reset data
  }, [sortStatus, isGridView]); // Only sortStatus and isGridView

  useEffect(() => {
    if (page > 1) {
      // console.log("Loading more data for page:", page);
      fetchAllCameras(false); // Append data
    }
  }, [page]);

  useEffect(() => {
    if (isWiFiModalOpen) {
      setTimer(120); // Reset timer when modal opens
      const countdown = setInterval(() => {
        setTimer((prev) => {
          if (prev === 1) {
            clearInterval(countdown);
            setWiFiModalOpen(false);
            toast({
              title: "Reboot your camera before generating QR",
              status: "warning",
              duration: 1500,
              isClosable: true,
            });
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(countdown);
    }
  }, [isWiFiModalOpen, toast]);

  useEffect(() => {
    fetchSharedCameras();
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const rootEl = scrollContainerRef.current || null;

    const observerOptions = {
      root: null,
      rootMargin: "0px 0px 400px 0px", // preload earlier
      threshold: 0.0,
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && hasMoreData && !isLoadingMore) {
          // console.log('⚡ Sentinel visible — requesting more data');

          // Show spinner immediately
          setIsLoadingMore(true);

          // Small artificial delay for smoothness
          setTimeout(() => {
            loadMoreData();
          }, 800); // adjust time as needed
        }
      });
    }, observerOptions);

    io.observe(sentinel);
    return () => io.disconnect();
  }, [loadMoreData]);

  useEffect(() => {
    const handleSlashFocus = (e) => {
      if (
        e.key === "/" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleSlashFocus);
    return () => window.removeEventListener("keydown", handleSlashFocus);
  }, []);

  const getEffectiveScroller = useCallback(() => {
    const isScrollable = (node) => {
      if (!node) return false;
      const style = window.getComputedStyle(node);
      const oy = style.overflowY;
      return (
        (oy === "auto" || oy === "scroll") &&
        node.scrollHeight > node.clientHeight
      );
    };

    // Prefer your ref if it's truly scrollable
    if (isScrollable(scrollContainerRef.current))
      return scrollContainerRef.current;

    // Walk up ancestors to find the first scrollable container
    let curr = scrollContainerRef.current?.parentElement || null;
    while (curr) {
      if (isScrollable(curr)) return curr;
      curr = curr.parentElement;
    }

    // Fallback to the document scroller (i.e., window)
    return document.scrollingElement || document.documentElement;
  }, []);

  useEffect(() => {
    const scroller = getEffectiveScroller();
    if (!scroller) return;

    const readScrollTop = () => {
      // If scroller is the document, use window/document values
      if (
        scroller === document.scrollingElement ||
        scroller === document.documentElement
      ) {
        return (
          window.scrollY ||
          document.documentElement.scrollTop ||
          document.body.scrollTop ||
          0
        );
      }
      return scroller.scrollTop;
    };

    const handleScroll = () => {
      const y = readScrollTop();
      setShowScrollToTop(y > 200);
    };

    // Prime once so the button is correct on first render
    handleScroll();

    // If using the document scroller, listen on window
    const target =
      scroller === document.scrollingElement ||
      scroller === document.documentElement
        ? window
        : scroller;

    target.addEventListener("scroll", handleScroll, { passive: true });
    return () => target.removeEventListener("scroll", handleScroll);
  }, [getEffectiveScroller, page]);

  const scrollToTop = () => {
    const scroller = getEffectiveScroller();
    if (
      scroller === document.scrollingElement ||
      scroller === document.documentElement
    ) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      scroller.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <Box
      p={3}
      maxW="1440px"
      mx="auto"
      // mb={{ base: "20", md: "16", lg: "0" }}
      ref={scrollContainerRef}
      overflowY="visible" // was auto
      height="auto" // was 100vh
    >
      {/* Mobile Header */}
      <MobileHeader title="Camera" />

      {/* Tabs for Camera view */}
      <Flex
        align="center"
        // justifyContent="space-between"
        w="100%"
        mt={{ base: "12", md: "16", lg: "0" }}
        justifyContent="center"
        position="relative"
        gap={2}
      >
        {/* Centered Tabs */}
        <Tabs
          variant="filled"
          bg={useColorModeValue(
            "custom.tabInactiveLightBg",
            "custom.tabInactiveDarkBg"
          )}
          borderRadius="10px"
          boxShadow="1px 1px 10px 0px rgba(0, 0, 0, 0.13) inset"
          // mx="auto"
          // minH="35px"
          w={{ base: "100%", sm: "80%", md: "100%", lg: "35%" }}
          onChange={(index) =>
            setCamerasTab(["My Cameras", "Shared Cameras"][index])
          }
        >
          <TabList justifyContent="center">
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
              fontSize={"16px"}
              fontWeight="normal"
              color={textColor}
              // h="full" // Ensure full height for consistency
              w={{ base: "50%", md: "50%" }} // Full width on mobile
            >
              My Cameras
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
              fontSize={"16px"}
              fontWeight="normal"
              color={textColor}
              w={{ base: "50%", md: "50%" }} // Full width on mobile
              // h="full" // Ensure full height for consistency
            >
              Shared Cameras
            </Tab>
          </TabList>
        </Tabs>

        <InputGroup
          display={{ base: "none", md: "none", lg: "flex" }}
          w={{ base: "100%", sm: "80%", md: "60%", lg: "30%" }}
          fontSize={"12px"}
          right="0"
          position="absolute"
        >
          {/* Hides search input on mobile */}
          <Input
            autoComplete="off" // ✅ explicitly disable autocomplete
            name="search-camera" // ✅ unique name, not "email" or "username"
            id="search-camera" // ✅ unique id
            inputMode="text"
            ref={searchInputRef}
            maxLength={MAX_CHARACTERS}
            placeholder="Search Camera Name or Device ID"
            _placeholder={{ color: secondaryTextColor, fontSize: "15px" }}
            _focus={{
              borderColor: focusColor,
              boxShadow: ` 0 0 0 0.35px ${focusColor}`,
            }}
            _hover={{
              boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
              borderColor: focusColor, // keep border unchanged
            }}
            borderColor={secondaryTextColor}
            color={textColor}
            borderRadius={"10px"}
            value={search}
            // onChange: store user input directly
            h="37px"
            onChange={(e) => {
              setSearch(e.target.value); // Always update input value
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
          />
          <InputLeftElement>
            <IconButton
              icon={<IoSearchOutline size="20px" />}
              onClick={handleSearch}
              variant="ghost"
              aria-label="Search"
              _hover={{ bg: "transparent" }} // Remove background on hover
              _focus={{ boxShadow: "none" }} // Remove focus outline
              _active={{ bg: "transparent" }} // Remove background on active state
            />
          </InputLeftElement>
          <InputRightElement width={"4em"}>
            <Box color={secondaryTextColor} fontSize="sm">
              {search?.length} / {MAX_CHARACTERS}
            </Box>
          </InputRightElement>
        </InputGroup>
        {/* Search Bar aligned to the end */}
      </Flex>

      {/* Filter and Camera Status */}
      <Box w="100%" mt={2}>
        {/* Camera title and Grouping */}
        <HStack width="100%">
          <Text
            fontSize="20px"
            fontWeight="700"
            display={{ base: "none", md: "none", lg: "flex" }}
          >
            {camerasTab === "My Cameras" ? (
              isLoading || !hasFetched ? (
                <Skeleton width="11vw" height="30px" borderRadius="md" />
              ) : (
                <Fade in={true}>
                  <Text>
                    {sortStatus === "online"
                      ? `Online Cameras (${totalCameras})`
                      : sortStatus === "offline"
                      ? `Offline Cameras (${totalCameras})`
                      : `All Cameras (${totalCameras})`}
                  </Text>
                </Fade>
              )
            ) : isLoading || !hasFetched ? (
              <Skeleton width="7vw" height="30px" borderRadius="md" />
            ) : (
              `Shared Cameras (${totalSharedCameras})`
            )}
          </Text>
        </HStack>

        {/* Filter & View Icons */}
        {camerasTab === "My Cameras" && (
          <>
            <Box mt={2}>
              {" "}
              {/* Added margin-top for spacing */}
              <InputGroup
                maxW="full"
                display={{ base: "flex", md: "flex", lg: "none" }}
              >
                <InputLeftElement>
                  <IconButton
                    icon={<IoSearchOutline size="20px" />}
                    onClick={handleSearch}
                    variant="ghost"
                    aria-label="Search"
                    _hover={{ bg: "transparent" }} // Remove background on hover
                    _focus={{ boxShadow: "none" }} // Remove focus outline
                    _active={{ bg: "transparent" }} // Remove background on active state
                  />
                </InputLeftElement>
                <Input
                  type="search"
                  enterKeyHint="search"
                  maxLength={MAX_CHARACTERS}
                  placeholder="Search Camera Name or Device ID"
                  _placeholder={{ color: secondaryTextColor, fontSize: "14px" }}
                  _focus={{
                    borderColor: focusColor,
                    boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                  }}
                  _hover={{
                    boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                    borderColor: focusColor, // keep border unchanged
                  }}
                  borderColor={secondaryTextColor}
                  color={textColor}
                  borderRadius={"10px"}
                  value={search}
                  // onChange: store user input directly
                  onChange={(e) => {
                    setSearch(e.target.value); // Always update input value
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSearch();
                    }
                  }}
                  sx={{
                    // Remove clear icon in Chrome, Edge, Safari
                    "::-webkit-search-decoration": { display: "none" },
                    "::-webkit-search-cancel-button": { display: "none" },
                    "::-webkit-search-results-button": { display: "none" },
                    "::-webkit-search-results-decoration": { display: "none" },
                  }}
                />
                <InputRightElement width={"4.5em"}>
                  <Box color={secondaryTextColor} fontSize="sm">
                    {search?.length} / {MAX_CHARACTERS}
                  </Box>
                </InputRightElement>
              </InputGroup>
            </Box>
            <HStack
              justify="space-between"
              width="100%"
              display={{ base: "flex", md: "flex" }}
            >
              {/* Left Side: Filter and Clear BUttons */}
              <HStack
                mt={{ base: 3, md: 3, lg: 1 }}
                justify="space-between"
                width="100%"
              >
                <Box>
                  <HStack spacing={2}>
                    {" "}
                    {/* Added HStack with spacing for space between tags */}
                    <Tag
                      variant="unstyled"
                      borderColor={textColor}
                      border={"1px solid"}
                      color={textColor}
                      bg={
                        sortStatus === "online"
                          ? onlineBackgroundColor
                          : "rgba(0,0,0,0)"
                      }
                      _hover={{ bg: onlineBackgroundColor }}
                      onClick={() => handleSort("online")}
                      cursor={"pointer"}
                    >
                      <Box
                        w={2}
                        h={2}
                        bg={onlineFontColor}
                        borderRadius="full"
                        mr={1}
                      />
                      Online
                    </Tag>
                    <Tag
                      variant="unstyled"
                      borderColor={textColor}
                      border={"1px solid"}
                      color={textColor}
                      bg={
                        sortStatus === "offline"
                          ? offlineBackgroundColor
                          : "transparent"
                      }
                      _hover={{ bg: offlineBackgroundColor }}
                      onClick={() => handleSort("offline")}
                      cursor="pointer"
                    >
                      <Box
                        w={2}
                        h={2}
                        bg={offlineFontColor}
                        borderRadius="full"
                        mr={1}
                      />
                      Offline
                    </Tag>
                    {sortStatus === "online" || sortStatus === "offline" ? (
                      <Tag
                        variant="unstyled"
                        onClick={() => handleSort(null)}
                        cursor={"pointer"}
                        border={"1px solid"}
                        borderColor={textColor}
                        _hover={{ bg: bgColor }}
                      >
                        Clear
                      </Tag>
                    ) : null}
                  </HStack>
                </Box>

                <Flex
                  display={{ base: "flex", md: "flex", lg: "none" }} // Shows on small screens, hides on medium+ screens
                  align="center" // Centers items vertically
                  gap={0} // Adds a small gap between the icon and text
                  cursor={"pointer"}
                  onClick={() => handleOpenModal("filterOptions")}
                >
                  <IconButton
                    aria-label="View Option"
                    icon={<Icon as={LuLayoutList} boxSize="16px" />}
                    variant="plain" // No background color for the button
                    size="sm"
                  />
                  <Text fontSize="16px">View by</Text>{" "}
                  {/* Text for the button */}
                </Flex>
              </HStack>
              {abdDeviceCount > 0 && (
                <Link
                  to="/abd"
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <Button
                    variant="outline"
                    size="md"
                    height={"30px"}
                    px={6}
                    borderRadius="md"
                    _hover={{ bg: theme.colors.custom.primary, color: "black" }}
                    transition="all 0.2s"
                    fontWeight="normal"
                    color={textColor}
                    borderColor={secondaryTextColor}
                    display={{ base: "none", md: "none", lg: "flex" }}
                  >
                    ABD Devices
                  </Button>
                </Link>
              )}

              {/* View Options as Tabs */}
              <Link
                to="/grouping"
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
              >
                <Button
                  variant="outline"
                  size="md"
                  height={"30px"}
                  px={6}
                  borderRadius="md"
                  _hover={{ bg: theme.colors.custom.primary, color: "black" }}
                  transition="all 0.2s"
                  fontWeight="normal"
                  color={textColor}
                  borderColor={secondaryTextColor}
                  display={{ base: "none", md: "none", lg: "flex" }}
                >
                  Grouping
                </Button>
              </Link>

              {/* Right Side: View Options */}
              <Tabs
                variant="unstyled"
                display={{ base: "none", md: "none", lg: "flex" }}
                index={isGridView ? 0 : 1} // Sync tabs with isGridView state
                onChange={(index) => handleViewChange(index === 0)} // Update state on tab change
              >
                <TabList
                  position="relative" // make sure TabList is relative
                  width="111px"
                  height="28px"
                  border="1px solid"
                  borderColor={secondaryTextColor}
                  borderRadius="10px"
                  overflow="hidden"
                >
                  {/* Animated highlight */}
                  <Box
                    position="absolute"
                    top="0"
                    left={isGridView ? "0%" : "50%"} // move between left and right tab
                    width="50%" // highlight covers half
                    height="100%"
                    bg="custom.primary"
                    // borderRadius="10px"
                    transition="left 0.3s ease" // smooth animation
                    zIndex="0"
                  />
                  <Tooltip
                    hasArrow
                    label="Grid View"
                    placement="bottom"
                    bg="rgba(0, 0, 0)"
                    color="white"
                  >
                    <Tab
                      position="relative"
                      zIndex="1" // keep tab content above highlight
                      color={isGridView ? "black" : secondaryTextColor}
                    >
                      <Icon
                        as={MdGridView}
                        boxSize="20px"
                        aria-label="Grid View"
                      />
                    </Tab>
                  </Tooltip>

                  <Tooltip
                    hasArrow
                    label="List View"
                    placement="bottom"
                    bg="rgba(0, 0, 0)"
                    color="white"
                  >
                    <Tab
                      position="relative"
                      zIndex="1"
                      color={!isGridView ? "black" : secondaryTextColor}
                    >
                      <Icon
                        as={TfiLayoutListThumb}
                        boxSize="20px"
                        aria-label="List View"
                      />
                    </Tab>
                  </Tooltip>
                </TabList>
              </Tabs>
            </HStack>
          </>
        )}

        {/* Online and Offline Tags */}
      </Box>

      {camerasTab === "My Cameras" && (
        <>
          {/* Camera Grid */}
          {isLoading || !hasFetched ? (
            isGridView ? (
              // Grid View Skeleton Loader
              <GridViewSkeleton />
            ) : (
              // List View Skeleton Loader
              <ListViewSkeleton />
            )
          ) : cameras.length === 0 && hasFetched ? (
            <NoCameraFound
              title="Cameras"
              description="It looks like you have not activated any Cameras yet"
            />
          ) : (
            <>
              {isGridView ? (
                <SimpleGrid
                  columns={{ base: 1, sm: 2, md: 2, lg: 3 }}
                  spacingX={{ base: 6, sm: 8, md: 12, lg: 16 }}
                  spacingY={{ base: 4, sm: 6, md: 8, lg: 8 }}
                  mt={{ base: 3, md: 4, lg: 6 }}
                  w="100%"
                >
                  {cameras.map((camera, index) => {
                    // Get the image URL from localStorage or fall back to default
                    const storedData = localStorage.getItem(
                      `deviceImage_${camera.deviceId}`
                    );
                    const imageUrl = camera.lastImage
                      ? camera.lastImage
                      : "https://view.arcisai.io/images/icon2.png";
                    const timestamp = camera.timestamp
                      ? camera.timestamp
                      : null;

                    return (
                      <CameraCard
                        index={index}
                        camera={camera}
                        page={"Cameras"}
                        viewType={isGridView ? "grid" : "list"}
                        openSettingsModal={openSettingsModal}
                        openShareAccessModal={openShareAccessModal}
                        openModal={openModal}
                        openShareModal={openShareModal}
                        openRemoveCamera={openRemoveCamera}
                        openRemoveSharedCameraModal={
                          openRemoveSharedCameraModal
                        }
                      />
                    );
                  })}
                </SimpleGrid>
              ) : (
                <SimpleGrid
                  columns={{ base: 1, sm: 2, md: 3, lg: 4 }}
                  spacingX={{ base: 6, sm: 8, md: 12, lg: 16 }}
                  spacingY={{ base: 3, sm: 4, md: 6, lg: 6 }}
                  mt={{ base: 4, md: 4, lg: 6 }}
                  w="100%"
                >
                  {cameras.map((camera, index) => {
                    const storedData = localStorage.getItem(
                      `deviceImage_${camera.deviceId}`
                    );
                    const imageUrl = camera.lastImage
                      ? camera.lastImage
                      : "https://view.arcisai.io/images/icon2.png";
                    const timestamp = camera.timestamp
                      ? camera.timestamp
                      : null;

                    return (
                      <CameraCard
                        index={index}
                        camera={camera}
                        page={"Cameras"}
                        viewType={isGridView ? "grid" : "list"}
                        openSettingsModal={openSettingsModal}
                        openShareAccessModal={openShareAccessModal}
                        openModal={openModal}
                        openShareModal={openShareModal}
                        openRemoveCamera={openRemoveCamera}
                        openRemoveSharedCameraModal={
                          openRemoveSharedCameraModal
                        }
                      />
                    );
                  })}
                </SimpleGrid>
              )}

              {/* Loading indicator for infinite scroll */}
              {isLoadingMore && (
                <Flex justify="center" mt={6} my={4}>
                  <Spinner size="lg" speed="0.65s" />
                </Flex>
              )}

              {/* End of data indicator */}
              {!hasMoreData && cameras.length > 0 && (
                <Flex justify="center" mt={6} mb={4}>
                  <Text color={secondaryTextColor} fontSize="sm">
                    No more cameras to load
                  </Text>
                </Flex>
              )}
            </>
          )}
        </>
      )}

      {camerasTab === "Shared Cameras" ? (
        sharedCameras.length > 0 ? (
          <>
            <SimpleGrid
              columns={{ base: 1, sm: 2, md: 2, lg: 3 }}
              spacing={6}
              mt={4}
              w="100%"
            >
              {sharedCameras.map((camera, index) => (
                <CameraCard
                  camera={camera}
                  index={index}
                  page={"sharedCamera"}
                  openRemoveSharedCameraModal={openRemoveSharedCameraModal}
                />
              ))}
            </SimpleGrid>
          </>
        ) : (
          <NoCameraFound
            title="Shared Camera "
            description="It looks like you haven't been granted access to any camera yet!"
          />
        )
      ) : null}

      <Box ref={sentinelRef} h="1px" aria-hidden="true" />

      <Portal>
        <Fade in={showScrollToTop} unmountOnExit>
          <Tooltip label="Go to top" fontSize="12px" hasArrow bg={textColor}>
            <IconButton
              icon={<ChevronUpIcon boxSize={6} />}
              aria-label="Go to top"
              position="fixed"
              bottom={{ base: 20, md: 20, lg: 6 }}
              right={{ base: 3, md: 3, lg: 6 }}
              borderRadius="full"
              size="lg"
              bg={textColor} // uses your existing color tokens
              color={textRevColor}
              boxShadow="md"
              _hover={{ opacity: 0.9 }}
              onClick={scrollToTop}
              zIndex="tooltip"
              border={{ base: "2px solid", md: "2px solid", lg: "none" }}
              borderColor={{
                base: textRevColor,
                md: textRevColor,
                lg: "transparent",
              }}
            />
          </Tooltip>
        </Fade>
      </Portal>

      {/* Modal for Sharing Camera */}
      <GrantAccesModal
        isOpen={isOpen}
        onClose={onClose}
        activeModal={activeModal}
        selectedDeviceId={selectedDeviceId}
        selectedCameraName={selectedCameraName}
        setSelectedDeviceId={setSelectedDeviceId}
        fetchAllCameras={fetchAllCameras}
        setCameras={setCameras}
        closeModal={closeModal}
      />

      {/* Modal for Managing Sharing Access */}
      <ViewSharingAccess
        isModalOpen={isOpen}
        activeModal={activeModal}
        setActiveModal={setActiveModal}
        closeModal={closeModal}
        selectedDeviceId={selectedDeviceId}
        sharedEmails={sharedEmails}
        setSelectedDeviceId={setSelectedDeviceId}
        openRemoveAdminShareModal={openRemoveAdminShareModal}
      />

      {/* Modal for Rename Device */}
      <RenameDeviceModal
        isOpen={isOpen}
        onClose={closeModal}
        activeModal={activeModal}
        selectedCameraName={selectedCameraName}
        setSelectedCameraName={setSelectedCameraName}
        handleUpdateCameraName={handleUpdateCameraName}
        closeModal={closeModal}
        theme={theme}
        textColor={textColor}
      />

      {/* Modal for Camera Settings */}
    {selectedCameraType!=="ABD" ?(
      <CameraSettingModal
        isModalOpen={isOpen}
        onClose={closeModal}
        activeModal={activeModal}
        closeModal={closeModal}
        selectedDeviceId={selectedDeviceId}
        selectedCameraName={selectedCameraName}
        selectedCameraType={selectedCameraType}
        setSelectedDeviceId={setSelectedDeviceId}
        setActiveModal={setActiveModal}
      />
      ):
      <AbdCameraSettingsModal
        isModalOpen={isOpen}
        onClose={closeModal}
        activeModal={activeModal}
        closeModal={closeModal}
        selectedDeviceId={selectedDeviceId}
        selectedCameraName={selectedCameraName}
        selectedCameraType={selectedCameraType}
        setSelectedDeviceId={setSelectedDeviceId}
        setActiveModal={setActiveModal}
      />
      }

      {/* removeSharedAccess Modal */}
      <RemoveSharedCameraModal
        isOpen={isOpen}
        onClose={onClose}
        activeModal={activeModal}
        fetchSharedCameras={fetchSharedCameras}
        setSelectedDeviceId={setSelectedDeviceId}
        selectedDeviceId={selectedDeviceId}
        selectedEmailId={selectedEmailId}
        closeModal={closeModal}
      />
      {/* remove user camera Modal */}
      <RemoveUserCamera
        isOpen={isOpen}
        onClose={onClose}
        setCameras={setCameras}
        activeModal={activeModal}
        fetchAllCameras={fetchAllCameras}
        selectedDeviceId={selectedDeviceId}
        closeModal={closeModal}
      />
      {/* Smart Quality Camera Modal */}
      <WifiModal
        isWiFiModalOpen={isWiFiModalOpen}
        setWiFiModalOpen={setWiFiModalOpen}
        selectedDeviceId={selectedDeviceId}
      />

      {/* slide up modal for mobile view */}
      <Drawer
        isOpen={isOpen && activeModal === "filterOptions"}
        placement="bottom"
        onClose={onClose}
      >
        <DrawerOverlay />
        <DrawerContent borderTopRadius="md" bg={modalBg}>
          <DrawerHeader textAlign="center" fontSize="md">
            View By
          </DrawerHeader>
          <DrawerBody>
            <RadioGroup
              onChange={setTempView} // Update temporary state on selection
              value={tempView} // Use temporary state to show the selection
              sx={{
                "& .chakra-radio__control": {
                  borderColor: secondaryTextColor, // border color
                },
                "& .chakra-radio__control[data-checked]": {
                  borderColor: secondaryTextColor, // border color when selected
                  bg: secondaryTextColor, // fill dot color
                },
                "& .chakra-radio__label[data-checked]": {
                  color: textColor, // label text color when checked
                },
              }}
              color={secondaryTextColor}
            >
              <VStack align="start" spacing={4} mb={6}>
                <Radio value="Grid View">Grid View</Radio>
                <Radio value="List View">List View</Radio>
                <Radio value="ABD">ABD Device</Radio>
                <Radio value="Grouping">Grouping</Radio>
              </VStack>
            </RadioGroup>
          </DrawerBody>
          <DrawerFooter
            justifyContent="center"
            gap={4}
            borderTopWidth="1px"
            borderTopStyle="solid"
            borderColor={footerBorderColor}
            py={2}
          >
            <Button
              bg={bgColor}
              h={"34px"}
              w={"144px"}
              color={textColor}
              fontWeight={"normal"}
              onClick={handleApply}
            >
              Apply
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Box>
  );
};

export default Cameras;
