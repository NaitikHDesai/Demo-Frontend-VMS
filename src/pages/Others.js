import React, { useState } from "react";
import {
  Box,
  Button,
  VStack,
  Icon,
  Text,
  Image,
  Flex,
  useColorModeValue,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  FormControl,
  FormLabel,
  ModalFooter,
  Input,
  useToast,
  useBreakpointValue,
  Divider,
  Select,
  useColorMode,
  Switch,
} from "@chakra-ui/react";
import { FaRegUser } from "react-icons/fa";
import { GoThumbsup } from "react-icons/go";
import { Link, useNavigate } from "react-router-dom"; // Import Link for navigation
import { RiCalendarScheduleLine } from "react-icons/ri";
import { IoDocumentTextOutline, IoPower } from "react-icons/io5";
import theme from "../theme";
import { logout, logoutFromAllDevices } from "../actions/userActions";
import { addDevice } from "../actions/cameraActions";
import MyProfile from "../components/Modals/MyProfile";
import { TbCoinRupee, TbInfoCircle } from "react-icons/tb";
import { MoonIcon, SunIcon } from "@chakra-ui/icons";
import GuideModel from "../components/Modals/GuideModel";
import AddNewDeviceModel from "../components/Modals/AddNewDeviceModel";
import ChangePasswordModal from "../components/Modals/ChangePasswordModel";
import { useAlert } from "../context/AlertContext";

const menuItems = [
  {
    icon: FaRegUser,
    label: "My Account",
    children: [
      { label: "My Profile", action: "My Profile" },
      { label: "Change Password", action: "changePassword" },
    ],
  },
  { icon: RiCalendarScheduleLine, label: "Events", path: "/events" },
  { icon: IoDocumentTextOutline, label: "Reports", path: "/reports" },
  { icon: TbCoinRupee, label: "Subscription", path: "/subscription" },
  // { icon: GoThumbsup, label: "Server Status", path: "/status" },
  { icon: TbInfoCircle, label: "About ArcisAI", path: "/about" },
  { label: "Support & FAQs", icon: GoThumbsup, path: "/support" },
];

const Others = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [activeModal, setActiveModal] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const { colorMode, toggleColorMode } = useColorMode();
  const [expandedMenu, setExpandedMenu] = useState(null);

  const { clearAlerts } = useAlert();

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const logoutColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const imageSrc = useColorModeValue(
    "/images/ArcisAiLogo.webp",
    "/images/ArcisAiLogoDark.webp"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const logoutClick = async () => {
    clearAlerts()
    await logout();
    toast({
      description: "Logged Out Successfully",
      status: "success",
      duration: 1500,
      isClosable: true,
      position: "bottom-left",
    });
    navigate("/login");
  };

  const openModal = (modal) => {
    setActiveModal(modal);
    onOpen();
    if (modal === "My Profile") {
      setIsProfileOpen(true); // Open the My Profile modal
    }
  };

  const closeModal = () => {
    setActiveModal(null);
    onClose();
  };

  const handleLogoutFromAllDevices = async () => {
    alert("Are you sure you want to Logout from all devices...");
    clearAlerts()
    const response = await logoutFromAllDevices();
    navigate("/login");
  };

  return (
    <Box
      bg={useColorModeValue("white", "custom.darkModeBg")}
      color={useColorModeValue("custom.lightModeText", "custom.darkModeText")}
      p={2}
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      height={"85vh"}
      mt={{ base: "6", md: "16", lg: "0" }}
    >
      {/* Header */}
      <Flex
        textAlign="center"
        mb={6}
        justifyContent="center"
        alignItems="center"
        direction={"column"}
        mt={{ base: 10, md: 0, lg: 0 }}
      >
        <Image
          src={imageSrc}
          alt="ArcisGPT Logo"
          width={{ base: "40%", md: "20%", lg: "20%" }}
          draggable="false"
          onContextMenu={(e) => e.preventDefault()}
          // boxSize={"120px"}
          // margin={"0 0 0 auto"}
          loading="lazy"
          objectFit={"cover"}
        />
        {/* <br /> */}
        <Button
          w={{ base: "60%", md: "40%", lg: "10%" }}
          variant="outline"
          mt={6}
          color={textColor}
          borderColor={secondaryTextColor}
          onClick={() => {
            openModal("addNewDevice");
          }}
        >
          Add new device
        </Button>
      </Flex>

      {/* Menu Items */}

      <VStack align="stretch" spacing={3} p={2} flex={0}>
        {menuItems.map((item, index) => (
          <Link
            key={index}
            to={item.path}
            draggable="false"
            onContextMenu={(e) => e.preventDefault()}
          >
            <Flex
              align="center"
              p={1}
              _hover={{
                // Add background color on hover if needed
                "& > *": {
                  color: textColor, // Set hover color to white for both icon and text
                  fontWeight: "700", // Optional: Change font weight on hover for both icon and text
                },
              }}
              onClick={() => {
                if (item.children) {
                  setExpandedMenu((prev) => (prev === index ? null : index));
                } else if (item.action) {
                  openModal(item.action);
                } else if (item.path) {
                  navigate(item.path);
                }
              }}
            >
              <Box color="textColor" fontSize="23px" filter="none" p={0}>
                <Icon as={item.icon} />{" "}
                {/* Use Chakra UI's Icon component to render the icon */}
              </Box>
              <Text
                fontWeight="normal"
                fontSize="18px"
                ml={4}
                color="textColor"
                fontStyle="normal"
                lineHeight="normal"
                letterSpacing="-0.28px"
              >
                {item.label}
              </Text>
            </Flex>
            {/* Submenu */}
            {item.children && expandedMenu === index && (
              <VStack
                align="start"
                pl={10}
                pt={1}
                spacing={1}
                transition="all 0.2s ease-in-out"
              >
                {item.children.map((subItem, subIndex) => (
                  <Flex
                    key={subIndex}
                    align="center"
                    w="full"
                    px={3}
                    py={1}
                    borderRadius="md"
                    cursor="pointer"
                    onClick={() => {
                      if (subItem.action) {
                        openModal(subItem.action);
                      } else if (subItem.path) {
                        navigate(subItem.path);
                      }
                    }}
                  >
                    <Box
                      w={1.5}
                      h={1.5}
                      bg="custom.primary"
                      borderRadius="full"
                      mr={3}
                    />
                    <Text fontSize="md" color={textColor}>
                      {subItem.label}
                    </Text>
                  </Flex>
                ))}
              </VStack>
            )}
          </Link>
        ))}

        <Flex
          align="center"
          w="full"
          p={1}
          borderRadius="md"
          cursor="pointer"
          // justify=""
          gap={3}
        >
          <Flex align="center">
            <Icon
              as={colorMode === "light" ? SunIcon : MoonIcon}
              color={textColor}
              boxSize={5}
            />
            <Text fontWeight="normal" fontSize="18px" color={textColor} ml={4}>
              Theme
            </Text>
          </Flex>
          <Switch
            colorScheme="purple"
            isChecked={colorMode === "dark"}
            onChange={toggleColorMode}
            sx={{
              "& .chakra-switch__track": {
                bg:
                  colorMode === "dark"
                    ? "custom.darkModePrimary !important"
                    : "custom.primary !important",
              },
              "& .chakra-switch__thumb": {
                bg:
                  colorMode === "dark"
                    ? "custom.primary !important"
                    : "custom.darkModePrimary !important",
              },
            }}
          />
        </Flex>

        <Flex
          align="center"
          w="full"
          p={1} // Increased padding for better spacing
          borderRadius="md"
          cursor="pointer"
          // _hover={{ bg: "red.50" }} // Enhance hover for logout
          transition="all 0.2s ease"
          onClick={() => {
            openModal("logout");
          }}
        >
          <Icon
            as={IoPower}
            boxSize={5}
            color={logoutColor}
            fontWeight="semibold"
          />
          <Text fontSize="lg" color={logoutColor} fontWeight="semibold" ml={4}>
            Logout
          </Text>
        </Flex>
      </VStack>

      <Box mt="auto" px={4} pt={4} pb={3}>
        <Divider borderColor="grey" mb={2} />
        <Text
          fontSize="sm"
          textAlign="center"
          color={useColorModeValue(
            "custom.lightSecondaryText",
            "custom.darkSecondaryText"
          )}
          userSelect="none"
        >
          v0.9.40
        </Text>
      </Box>

      {isOpen && activeModal === "My Profile" && (
        <MyProfile isOpen={isOpen} onClose={onClose} />
      )}

      {/* Add Device Id Modal */}
      {isOpen && activeModal === "addNewDevice" && (
        <AddNewDeviceModel
          isOpen={isOpen}
          onClose={onClose}
          activeModal={activeModal}
          closeModal={closeModal}
        />
      )}
      {/* Logout Modal */}
      <Modal
        isOpen={isOpen && activeModal === "logout"}
        onClose={onClose}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          borderRadius="8px" // Add border radius for rounded corners
          boxShadow={modalBoxShadow} // Add shadow for a floating effect
          w={{ base: "90%", md: "100%", lg: "100%" }}
          bg={useColorModeValue(
            theme.colors.custom.lightModeBg,
            theme.colors.custom.darkModeBg
          )}
          color={textColor}
          maxW="656px"
        >
          <ModalHeader
            textAlign="center"
            fontSize={"md"} // Adjust font size for mobile
            fontWeight="bold"
            color={useColorModeValue("black", "white")}
          >
            Oh no! You're leaving... are you sure
          </ModalHeader>
          <ModalBody>
            <Flex direction="column" align="center" justify="center" mt={1}>
              <Icon
                as={IoPower}
                color={closeColor}
                boxSize={{ base: "55px", md: "55px" }}
                mb={4}
              />
              <Text
                textAlign="center"
                color={useColorModeValue(
                  theme.colors.custom.lightSecondaryText,
                  theme.colors.custom.darkSecondaryText
                )}
                fontSize="13px" // Adjust font size for mobile
                mt={2}
              >
                You will be signed out of your account. If you have unsaved
                changes, they will be lost.
              </Text>
            </Flex>
          </ModalBody>

          <Box
            w={"82%"}
            justifyContent={"center"}
            alignItems={"center"}
            ml={8}
            mt={2}
          >
            <Flex mt={6} borderTop="1px solid" borderColor={borderColor} pt={2}>
              <Button
                color={closeColor}
                variant="link"
                onClick={() => handleLogoutFromAllDevices()}
                fontSize={"xs"}
                textDecoration="underline"
              >
                LOGOUT FROM ALL DEVICES
              </Button>
            </Flex>
          </Box>

          <Box
            mt={4}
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
                onClick={onClose}
                w="144px"
                h={"34px"}
                border="1px"
                background="0"
                color={closeColor}
                borderColor={closeColor}
                borderRadius={"8px"}
                _hover={{ background: "none" }}
              >
                Cancel
              </Button>

              <Button
                w="144px"
                h={"34px"}
                background={useColorModeValue(
                  theme.colors.custom.primary,
                  theme.colors.custom.darkModePrimary
                )}
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
                fontWeight="normal"
                _hover={{
                  backgroundColor: useColorModeValue(
                    theme.colors.custom.darkModePrimary,
                    theme.colors.custom.primary
                  ),
                  color: useColorModeValue(
                    theme.colors.custom.darkModeText,
                    theme.colors.custom.lightModeText
                  ),
                }}
                onClick={logoutClick}
                borderRadius={"8px"}
              >
                Logout
              </Button>
            </Flex>
          </ModalFooter>

          {/* <Divider mt={2} />
          <Flex justifyContent={"center"}>
            <Button
              p={0}
              colorScheme="red"
              variant="ghost"
              textDecoration={"underline"}
              size="sm"
              w={"200px"}
              onClick={() => handleLogoutFromAllDevices()}
            >
              Logout from All Devices
            </Button>
          </Flex> */}
        </ModalContent>
      </Modal>

      {isOpen && activeModal === "changePassword" && (
        <ChangePasswordModal isOpen={isOpen} onClose={onClose} />
      )}

      {/* <GuideModel
        images={images}
        isHelpOpen={isHelpOpen}
        onHelpClose={onHelpClose}
      /> */}
    </Box>
  );
};

export default Others;
