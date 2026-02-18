import { useState, useEffect } from "react";
import { Flex, Box, Text, Image, useColorModeValue } from "@chakra-ui/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MdOutlineSpaceDashboard } from "react-icons/md";
import { TbDeviceCctv } from "react-icons/tb";
import { RiCheckboxMultipleBlankLine } from "react-icons/ri";
import { FaBars } from "react-icons/fa6";
import theme from "../theme";

const navItems = [
  { icon: <MdOutlineSpaceDashboard />, label: "Dashboard", path: "/dashboard" },
  { icon: <TbDeviceCctv />, label: "Camera", path: "/cameras" },
  {
    iconSrc: "/images/ArcisGPTWithoutBg.svg",
    label: "ArcisGPT",
    isLogo: true,
    path: "/arcisGPT",
  },
  {
    icon: <RiCheckboxMultipleBlankLine />,
    label: "MultiScreen",
    path: "/multiscreen",
  },
  { icon: <FaBars />, label: "Other", path: "/others" },
];

function MobileBottomNav({ isMobileView }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Dashboard");
  const gptBg = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  useEffect(() => {
    if (isMobileView) {
      const currentPath = location.pathname;
      const matchingTab = navItems.find((item) => item.path === currentPath);
      if (matchingTab) {
        setActiveTab(matchingTab.label);
      }
    }
  }, [location.pathname, isMobileView, navigate]);

  const handleTabClick = (label, isLogo) => {
    setActiveTab(label);
    navigate(navItems.find((n) => n.label === label)?.path || "/dashboard");
  };

  const activeColor = useColorModeValue(
    theme.colors.custom.lightModeText,
    theme.colors.custom.darkModeText
  );
  const inactiveColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  return (
    <Box
      position="fixed"
      bottom="0"
      left="0"
      right="0"
      zIndex="999"
      bg={useColorModeValue(
        "custom.mobileLightNavBg",
        "custom.mobileDarkNavBG"
      )}
      boxShadow="0px -1px 10px rgba(0, 0, 0, 0.1)"
      borderTopRadius="16px"
      pb="env(safe-area-inset-bottom)" // ✅ Handles iPhone gesture bar space
    >
      <Flex
        justifyContent="space-around"
        alignItems="center"
        w="100%"
        h="74px"
        px={3}
      >
        {navItems.map((item, index) => {
          const isActive = activeTab === item.label;

          if (item.isLogo) {
            return (
              <Box
                key={index}
                onClick={() => handleTabClick(item.label, item.isLogo)}
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Image
                  src={item.iconSrc}
                  bg={gptBg}
                  borderRadius="50%"
                  alt={`${item.label} Icon`}
                  boxSize="60px"
                  draggable="false"
                  loading="lazy"
                />
              </Box>
            );
          }

          return (
            <Link to={item.path} key={index} style={{ flex: 1 }}>
              <Box
                textAlign="center"
                p={1}
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                onClick={() => handleTabClick(item.label, item.isLogo)}
              >
                <Box
                  fontSize="28px"
                  color={isActive ? activeColor : inactiveColor}
                >
                  {item.icon}
                </Box>
                <Text
                  fontSize="11px"
                  fontWeight={isActive ? "bold" : "normal"}
                  color={isActive ? activeColor : inactiveColor}
                >
                  {item.label}
                </Text>
              </Box>
            </Link>
          );
        })}
      </Flex>
    </Box>
  );
}

export default MobileBottomNav;
