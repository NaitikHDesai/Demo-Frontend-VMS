import React, { useState } from "react";
import {
  Box,
  Flex,
  IconButton,
  Image,
  Button,
  Switch,
  Badge,
  ChakraProvider,
  Text,
  useColorMode,
  Tooltip,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  FormControl,
  FormLabel,
  Input,
  ModalFooter,
  useDisclosure,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useColorModeValue,
  Divider,
  Icon,
  useToast,
  Tabs,
  TabList,
  TabPanels,
  TabPanel,
  Tab,
  Img,
  HStack,
} from "@chakra-ui/react";
import { BellIcon } from "@chakra-ui/icons";
import { TbUser } from "react-icons/tb";
import { SlLock } from "react-icons/sl";
import { CgLogOff } from "react-icons/cg";
import {
  logout,
  logoutFromAllDevices,
  userProfile,
} from "../actions/userActions";
import { useNavigate } from "react-router-dom";
import theme from "../theme";
import { FaRegBell, FaRegUser } from "react-icons/fa6";
import { PiListBulletsBold } from "react-icons/pi";
import { IoPower } from "react-icons/io5";
import { addDevice } from "../actions/cameraActions";
import MyProfile from "./Modals/MyProfile";
import { SiOpenai } from "react-icons/si";
import GuideModel from "./Modals/GuideModel";
import AddNewDeviceModel from "./Modals/AddNewDeviceModel";
import { color } from "framer-motion";
import ChangePasswordModal from "./Modals/ChangePasswordModel";
import { useAlert } from "../context/AlertContext";
import HeaderNavigationModal from "./Modals/HeaderNotificationModel";

const Header = ({
  toggleTextVisibility,
  isSidebarExpanded,
  setSidebarExpanded,
}) => {
  //   const { colorMode, toggleColorMode } = useColorMode();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { colorMode, toggleColorMode } = useColorMode();
  const [activeModal, setActiveModal] = useState(null);
  const [deviceId, setDeviceId] = useState("");
  const [cameraName, setCameraName] = useState("");
  const [profileDetails, setProfileDetails] = useState("");


  const {
    isOpen: isNotificationOpen,
    onOpen: onNotificationOpen,
    onClose: onNotificationClose,
  } = useDisclosure();

    const {
    isOpen: isChangePasswordOpen,
    onOpen: onChangePaswordOpen,
    onClose: onChangePasswordClose,
  } = useDisclosure();

  const { alertCount, resetAlertCount, clearAlerts } = useAlert();

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );


  const alertTextColor=useColorModeValue("custom.darkModeText","custom.lightModeText",)

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const gptBg = useColorModeValue(
    " custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const helpBg = useColorModeValue("custom.primary", "custom.darkModePrimary");

  const toast = useToast();
  // const theme = useTheme();
  const navigate = useNavigate();
  //   const [isSidebarExpanded, setSidebarExpanded] = useState(true);

  const handleSidebarToggle = () => {
    setSidebarExpanded(!isSidebarExpanded);
  };

  const logoutClick = async () => {
    clearAlerts();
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

  const handleLogoutFromAllDevices = async () => {
    alert("Are you sure you want to Logout from all devices...");
    clearAlerts();
    const response = await logoutFromAllDevices();
    navigate("/login");
  };

  const openModal = (modal) => {
    setActiveModal(modal);
    onOpen();
  };

  const closeModal = () => {
    setActiveModal(null);
    onClose();
  };

  const openProfileModal = (modal) => {
    setActiveModal(modal);
    onOpen();
  };

  const closeProfileModal = () => {
    setActiveModal(null);
    onClose();
  };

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
  return (
    <Box
      px={6}
      shadow="md"
      w="100%"
      h="75px"
      position={"fixed"}
      boxShadow="0px 2px 20px 1px rgba(0, 0, 0, 0.25)"
      bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
      color={textColor}
    >
      <Flex h={20} alignItems="center" justifyContent="space-between">
        {/* Company Logo - Left Side */}
        <Flex alignItems="center" gap={4}>
          <IconButton
            size="lg"
            variant="ghost"
            aria-label="Open sidebar"
            colorScheme="white"
            icon={
              // <Image
              //   src="./images/slider.png"
              //   boxSize="24px"
              //   onClick={handleSidebarToggle}
              // />
              <PiListBulletsBold
                fontSize="27px"
                onClick={handleSidebarToggle}
              />
            }
          />
          <Image
            src={imageSrc}
            alt="ArcisAI Logo"
            h="23px"
            maxW="150px"
            onClick={() => navigate("/dashboard")}
            cursor={"pointer"}
            draggable="false"
            onContextMenu={(e) => e.preventDefault()}
            loading="lazy"
          />
        </Flex>

        {/* Center Section */}
        <Flex alignItems="center" justifyContent="space-between" gap={6}>
          <Flex
            alignItems="center"
            // gap={2}
            cursor="pointer"
            onClick={() => navigate("/arcisGPT")}
          >
            {/* <Box
              // bg={useColorModeValue(
              //   theme.colors.custom.primary,
              //   theme.colors.custom.darkModePrimary
              // )}
              display={"flex"}
              justifyContent={"center"}
              alignItems={"center"}
            > */}
            {/* <SiOpenai
                size={"25px"}
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
              /> */}
            <Image
              src="/images/ArcisGPTWithoutBg.svg"
              boxSize="40px"
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
              bg={gptBg}
              borderRadius={"50%"}
              mr={2}
            />
            {/* </Box> */}
            <Text
              fontWeight="normal"
              fontSize="md"
              color={useColorModeValue(
                theme.colors.custom.lightModeText,
                theme.colors.custom.darkModeText
              )}
            >
              ArcisGPT
            </Text>
          </Flex>

          <Button
            variant="outline"
            // size="md"
            w="144px"
            h="34px"
            px={6}
            fontSize={"sm"}
            borderRadius="md"
            _hover={{ bg: theme.colors.custom.primary, color: "black" }}
            transition="all 0.2s"
            fontWeight="400"
            color={textColor}
            onClick={() => {
              openModal("addNewDevice");
            }}
            borderColor={textColor}
          >
            Add New Device
          </Button>

          <Button
            variant={"solid"}
            size="md"
            px={6}
            borderRadius="md"
            bg={helpBg}
            transition="all 0.2s"
            fontWeight="400"
            color={textColor}
            onClick={() => navigate("/support")}
            fontSize={"sm"}
            _hover={"none"}
            w="144px"
            h="34px"
          >
            Help
          </Button>

          {/* Right Section */}
          <Flex alignItems="center" gap={3}>
            <Text color={textColor} fontSize={"sm"}>
              Light
            </Text>
            <Switch
              size="sm"
              // colorScheme="purple"
              isChecked={colorMode === "dark"} // Bind Switch to the color mode state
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

            <Text color={textColor} fontSize={"sm"}>
              Dark
            </Text>
          </Flex>

          <Box
            mr={4}
            position="relative"
            display="inline-block"
            cursor="pointer"
            p={1.5} // Add padding around the bell to give space for the badge
            onClick={onNotificationOpen}
          >
            <FaRegBell size="20px" color={textColor} />

            {alertCount > 0 && (
              <Badge
                position="absolute"
                top="0"
                right="0"
                transform="translate(25%, -30%)" // Move badge slightly out of the icon's bounding box
                bg={closeColor}
                color={alertTextColor}
                borderRadius="full"
                fontSize="0.65rem"
                px={1.5}
                py={0.5}
                zIndex={1}
              >
                {alertCount > 99 ? "99+" : alertCount}
              </Badge>
            )}
          </Box>

          <Box ml={-8}>
            {" "}
            {/* 👈 minus margin only for user */}
            <Menu bg={useColorModeValue("custom.primary", "custom.darkModeBg")}>
              <MenuButton
                as={Button}
                p={0}
                variant="outlined"
                cursor="pointer"
                border={0}
                background="none"
              >
                <Box display="flex" alignItems="center" justifyContent="center">
                  <FaRegUser size="20px" color={textColor} />
                </Box>
              </MenuButton>

              <MenuList
                zIndex="1"
                borderRadius="md" // Use Chakra's predefined sizes for consistency
                boxShadow="md" // Use a slightly stronger shadow for depth
                padding={2} // Use a smaller padding for a more compact look
                h="auto"
                bg={useColorModeValue(
                  theme.colors.custom.lightModeBg,
                  theme.colors.custom.darkModeBg
                )}
              >
                <MenuItem
                  background="none"
                  border={0}
                  display="flex"
                  // alignItems="center"
                  justifyContent="center"
                  color={secondaryTextColor}
                >
                  {localStorage.getItem("name")}
                </MenuItem>
                <Divider my={1} w={"100%"} color={secondaryTextColor} />{" "}
                {/* Divider added */}
                <MenuItem
                  background="none"
                  border={0}
                  _hover={{
                    bg: "gray.200",
                    color: "black",
                    transform: "scale(1.02)",
                    transition: "all 0.2s",
                  }} // Add hover effect
                  display="flex" // Ensure icons and text are aligned
                  alignItems="center" // Center the items vertically
                  onClick={() => openProfileModal("My Profile")}
                >
                  My Account
                </MenuItem>
                {/* Commented The Billing and Services */}
                {/* <MenuItem
                background="none"
                border={0}
                _hover={{
                  bg: "gray.200",
                  color: "black",
                  transform: "scale(1.02)",
                  transition: "all 0.2s",
                }} // Add hover effect
                display="flex" // Ensure icons and text are aligned
                alignItems="center" // Center the items vertically
              >
                Billings and Services
              </MenuItem> */}
                {/* <MenuItem
                background="none"
                border={0}
                _hover={{
                  bg: "gray.200",
                  color: "black",
                  transform: "scale(1.02)",
                  transition: "all 0.2s",
                }} // Add hover effect
                display="flex" // Ensure icons and text are aligned
                alignItems="center" // Center the items vertically
              >
                Action History
              </MenuItem> */}
                <MenuItem
                  background="none"
                  border={0}
                  _hover={{
                    bg: "gray.100",
                    color: "black",
                    transform: "scale(1.02)",
                    transition: "all 0.2s",
                  }} // Add hover effect
                  display="flex"
                  alignItems="center"
                  // onClick={() => navigate("/changePassword")}
                  onClick={onChangePaswordOpen}
                >
                  Change Password
                </MenuItem>
                <Divider my={1} w={"100%"} /> {/* Divider added */}
                <MenuItem
                  background="none"
                  border={0}
                  icon={<CgLogOff fontSize="20px" color={closeColor} />}
                  onClick={() => {
                    openModal("logout");
                  }}
                  color={closeColor} // Use Chakra's color palette for consistency
                  _hover={{
                    bg: "red.50",
                    color: "red.800",
                    transform: "scale(1.02)",
                    transition: "all 0.2s",
                  }} // Add hover effect
                  display="flex"
                  alignItems="center"
                >
                  Logout
                </MenuItem>
              </MenuList>
            </Menu>
          </Box>
        </Flex>
      </Flex>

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
          borderRadius="10px" // Add border radius for rounded corners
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
            fontSize={"md"}
            fontWeight="bold"
            color={useColorModeValue("black", "white")}
          >
            Oh no! You're leaving... are you sure
          </ModalHeader>
          <ModalBody>
            <Flex direction="column" align="center" justify="center" mt={2}>
              <Icon as={IoPower} color={closeColor} boxSize="65px" mb={4} />
              <Text
                textAlign="center"
                color={useColorModeValue(
                  theme.colors.custom.lightSecondaryText,
                  theme.colors.custom.darkSecondaryText
                )}
                fontSize="13px"
                mt={2}
              >
                You will be signed out of your account. If you have unsaved
                changes, they will be lost.
              </Text>
            </Flex>
          </ModalBody>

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
          <Box
            w={"80%"}
            justifyContent={"center"}
            alignItems={"center"}
            ml={16}
            mt={8}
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
                borderRadius="8px"
              >
                Logout
              </Button>
            </Flex>
          </ModalFooter>

          {/* <ModalFooter justifyContent="center" >
          </ModalFooter> */}
        </ModalContent>
      </Modal>
      {/* <GuideModel
        images={images}
        isHelpOpen={isHelpOpen}
        onHelpClose={onHelpClose}
      /> */}
      {/* My Profile MOdal */}
      {isOpen && activeModal === "My Profile" && (
        <MyProfile isOpen={isOpen} onClose={onClose} />
      )}

      {/* {isOpen && activeModal === "changePassword" && ( */}
        <ChangePasswordModal isOpen={isChangePasswordOpen} onClose={onChangePasswordClose} />
      {/* )} */}

      <HeaderNavigationModal isOpen={isNotificationOpen} onClose={onNotificationClose} />
    </Box>
  );
};

export default Header;
