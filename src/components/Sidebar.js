import { useState, useEffect } from "react";
import {
  Box,
  Flex,
  VStack,
  Text,
  useColorModeValue,
  Divider,
  Tooltip,
  Image,
  useBreakpointValue,
} from "@chakra-ui/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MdOutlineSpaceDashboard } from "react-icons/md";
import { TbDeviceCctv } from "react-icons/tb";
import {
  RiCalendarScheduleLine,
  RiCheckboxMultipleBlankLine,
  RiInformation2Line,
  RiMoneyRupeeCircleLine,
} from "react-icons/ri";
import { IoDocumentTextOutline, IoSettingsOutline } from "react-icons/io5";
import { SiOpenai } from "react-icons/si";

import { GoThumbsup } from "react-icons/go";
function Sidebar({ isSidebarExpanded, setSidebarExpanded }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedItem, setSelectedItem] = useState(
    localStorage.getItem("selectedItem") || "Dashboard"
  );

  const isMobile = useBreakpointValue({ base: true, md: false });
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const selectedBgColor = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  );

  const filterColor = useColorModeValue(
    "brightness(0) invert(0)",
    "brightness(0) invert(1)"
  );

  const sideBarTitleText = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  // Arraylist of menu items
  const menuItems = [
    {
      label: "Dashboard",
      icon: <MdOutlineSpaceDashboard />,
      path: "/dashboard",
    },
    { label: "Camera", icon: <TbDeviceCctv />, path: "/cameras" },
    {
      label: "Multiscreen",
      icon: <RiCheckboxMultipleBlankLine />,
      path: "/multiscreen",
    },
    { label: "Events", icon: <RiCalendarScheduleLine />, path: "/events" },
    { label: "Reports", icon: <IoDocumentTextOutline />, path: "/reports" },
    {
      labelSrc: "ArcisGPT",
      iconSrc: "/images/ArcisGptSideBarLogo.svg",
      path: "/arcisGPT",
    },
    { label: "Support & FAQs", icon: <GoThumbsup />, path: "/support" },

    {
      label: "Subscription",
      icon: <RiMoneyRupeeCircleLine />,
      path: "/subscription",
    },
    { label: "About Arcis", icon: <RiInformation2Line />, path: "/about" },
    // { label: "Server Status", icon: <GoThumbsup />, path: "/status" },
  ];

  // Update selectedItem in state and localStorage
  const handleItemClick = (label, path) => {
    setSelectedItem(label);
    localStorage.setItem("selectedItem", label); // Save selected item to localStorage

    // Close sidebar if "ArcisGPT" is clicked
    if (label === "ArcisGPT") {
      setSidebarExpanded(false);
    }
  };

  // Redirect to /dashboard on first load if no other path is selected
  useEffect(() => {
    if (location.pathname === "/") {
      navigate("/login");
      setSelectedItem("Dashboard");
    } else {
      const foundItem = menuItems.find(
        (item) => item.path === location.pathname
      );
      if (foundItem) {
        setSelectedItem(foundItem.label);
      }
    }
  }, [location, navigate]);

  const getSidebarHeight = () => {
    if (isMobile) {
      return isSidebarExpanded ? "calc(100vh - 100px)" : "auto"; // Full height when expanded
    } else {
      return "75vh";
    }
  };
  return (
    // <Flex>
    <Box
      as="nav"
      boxShadow="1px 2px 20px 1px rgba(0, 0, 0, 0.25)"
      w={
        isSidebarExpanded
          ? ["100%", "150px", "214px"]
          : ["80px", "80px", "80px"]
      }
      transition="width 0.4s ease"
      h={getSidebarHeight()}
      maxH={isMobile ? "calc(100vh - 100px)" : "75vh"} // Prevent overflow
      p={isSidebarExpanded ? 3 : 3}
      position="fixed"
      top="100px"
      left="20px"
      zIndex="1000"
      borderRadius="8px"
      bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
      flexShrink={0}
      style={{ willChange: "width" }}
      overflowX="hidden" // Prevent horizontal overflow
      display="flex"
      flexDirection="column" // Use flexbox layout
    >
      {/* Menu Items Container - Takes available space */}
      <Box flex="1" overflowY="auto" overflowX="hidden" css={{
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": {
          display: "none",
        },
      }}>
        {/* Menu Items */}
        <VStack align="start" spacing={5} p={isSidebarExpanded ? 2 : 2}>
          {menuItems.map((item, index) => (
            <Tooltip
              label={item.label || item.labelSrc}
              hasArrow
              placement="right"
              isDisabled={isSidebarExpanded} // Show tooltip only when the sidebar is not expanded
              key={index}
            >
              <Link
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
                to={item.path}
                key={index}
                onClick={() => handleItemClick(item.label, item.path)}
                style={{ width: "100%" }}
              >
                <Flex
                  cursor="pointer"
                  align="center"
                  w="full"
                  bg={
                    selectedItem === item.label
                      ? `${selectedBgColor}`
                      : "transparent"
                  }
                  p={1.5}
                  borderRadius="8px"
                  _hover={{
                    // Add background color on hover if needed
                    "& > *": {
                      color: textColor, // Set hover color to white for both icon and text
                      fontWeight: "700", // Optional: Change font weight on hover for both icon and text
                      filter: filterColor, // Turns the entire box content black
                      transition: "all 0.2s ease-in-out",
                    },
                  }}
                >
                  <Box
                    color={
                      selectedItem === item.label
                        ? `${textColor}`
                        : `${sideBarTitleText}`
                    }
                    fontSize="23px"
                    flexShrink={0}
                    // filter={
                    //   selectedItem === item.label
                    //     ? "saturate(1%) brightness(20%)"
                    //     : "none"
                    // }
                    // p={1}
                  >
                    {item.iconSrc ? (
                      <Image
                        loading="eager"
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                        src={item.iconSrc}
                        alt={`${item.label} Icon`}
                        boxSize="30px"
                        minW="30px"
                        minH="30px"
                        filter={
                          selectedItem === item.label ? filterColor : "none"
                        }
                        transition="filter 0.2s ease-in-out"
                      />
                    ) : (
                      item.icon
                    )}
                  </Box>

                  {isSidebarExpanded && (
                    <Text
                      ml={item.labelSrc ? 3 : 4}
                      opacity={isSidebarExpanded ? 1 : 0}
                      width={isSidebarExpanded ? "auto" : "0px"}
                      overflow="hidden"
                      whiteSpace="nowrap"
                      textOverflow="ellipsis" // Add ellipsis for long text
                      transition="all 0.3s ease"
                      flex={1}
                      sx={{
                        color:
                          selectedItem === item.label
                            ? `${textColor}`
                            : `${sideBarTitleText}`,
                        fontSize: "14px",
                        fontStyle: "normal",
                        fontWeight: selectedItem === item.label ? "700" : "400",
                        lineHeight: "normal",
                        letterSpacing: "-0.28px",
                      }}
                    >
                      {item.label || item.labelSrc}
                    </Text>
                  )}
                </Flex>
              </Link>
            </Tooltip>
          ))}
        </VStack>
      </Box>
      {/* Bottom Divider + Version */}
      {/* {isSidebarExpanded && ( */}
      <Box
        flexShrink={0} // Prevent shrinking
        width="100%"
        px={4}
        pb={2}
        pt={2}
        borderTop="1px solid"
        borderColor="gray.200"
        // bg={bgColor} // Match sidebar background
      >
        <Flex justify="center" align="center">
          <Text
            fontSize={"14px"}
            letterSpacing="-0.28px"
            color={sideBarTitleText}
          >
            v0.9.40
          </Text>
        </Flex>
      </Box>
      {/* )} */}
    </Box>
    // </Flex>
  );
}

export default Sidebar;
