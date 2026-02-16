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
  Link,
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
  Center,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { getAllCameras, getOnlineCameras } from "../actions/cameraActions";
import {
  getAiCameras,
  getDataByDate,
  getModelNames,
} from "../actions/aiActions";
import { FiCalendar, FiMoreVertical } from "react-icons/fi";
import { edgeEvent } from "../actions/settingsActions";
import Player from "../components/Player";
import JessibucaPlayer from "react-jessibuca";
import MobileHeader from "../components/MobileHeader";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@chakra-ui/icons";
import { PiSlidersHorizontalBold } from "react-icons/pi";
import theme from "../theme";
import { IoSearchOutline } from "react-icons/io5";
import NoCameraFound from "../components/NoCameraFound";
import NoEventsFound from "../components/NoEventsFound";
import DatePicker from "react-datepicker";
import EdgeEvents from "../components/EdgeEvents";
import Calendar from "../components/Calendar";
import CloudEvents from "../components/CloudEvents";

const Events = () => {
  const [activeTab, setActiveTab] = useState("");

  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const tabBg = useColorModeValue("#F1EFFE", "#5F4BB6");
  const tabActiveColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const selectedTab = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  );
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const tabInactiveColor = useColorModeValue("#65758B", "custom.tabDarkMode");
  const [pageNumber, setPageNumber] = useState(1); // Current page state
  const [cloudPages, setCloudPages] = useState(1);

  const handleNextPage = () => {
    // console.log("pages :: ", pageNumber, cloudPages);
    if (pageNumber < cloudPages) {
      const nextPage = pageNumber + 1;
      setPageNumber(nextPage); // Update state
    }
    // console.log("page number :: ", pageNumber);
  };

  const handlePrevPage = () => {
    if (pageNumber > 1) {
      const prevPage = pageNumber - 1;
      setPageNumber(prevPage); // Update state
    }
  };

  return (
    <Box p={3} maxW="1440px" mx="auto" mb={{ base: "20", md: "5" }}>
      <MobileHeader title="Events" />

      {/* Tabs */}
      <Tabs
        variant="unstyled"
        mt={{ base: "12", md: "16", lg: "0" }}
        // mb={{ base: "0", md: "16", lg: "0" }}
        borderRadius="10px"
        mx="auto"
        h={{ base: "auto", md: "auto" }}
      // w={{ base: "100%", sm: "80%", md: "60%", lg: "35%" }}
      // w={{ base: "100%", md: "30%" }}
      >
        <Flex alignItems="center" justifyContent="center">
          <TabList
            variant="filled"
            bg={useColorModeValue(
              "custom.tabInactiveLightBg",
              "custom.tabInactiveDarkBg"
            )}
            borderRadius="10px"
            boxShadow="1px 1px 10px 0px rgba(0, 0, 0, 0.13) inset"
            width={{ base: "100%", md: "100%", lg: "35%" }}
            borderColor="gray.200"
          >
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
              w="50%" // Full width on mobile
              h="full"
              onClick={() => setActiveTab("Edge Events")} // Set activeTab to 'Edge Events'
            >
              Edge Events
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
              h="full" // Ensure full height for consistency
              w="50%"
              onClick={() => setActiveTab("Cloud Events")} // Set activeTab to 'Edge Events'
            >
              Cloud Events
            </Tab>
          </TabList>
        </Flex>

        <TabPanels>
          {/* Edge Events */}
          <TabPanel p={0} pt={2}>
            <EdgeEvents />
          </TabPanel>

          {/* Cloud Events */}
          <TabPanel p={0} pt={2}>
            <CloudEvents />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default Events;
