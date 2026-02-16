import {
  Box,
  Stack,
  Avatar,
  Text,
  Grid,
  useColorModeValue,
  Flex,
  MenuButton,
  IconButton,
  Menu,
  MenuItem,
  MenuList,
  useToast,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  FormControl,
  FormLabel,
  Input,
  InputGroup,
  InputRightElement,
  Icon,
  SimpleGrid,
  Checkbox,
  InputLeftElement,
} from "@chakra-ui/react";
/** To this */
import { keyframes } from "@emotion/react";
import theme from "../theme";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { TbDeviceCctv } from "react-icons/tb";
import { BsThreeDotsVertical } from "react-icons/bs";
import { deleteGroup, getGroupStreamDetails } from "../actions/groupingActions";
import { useNavigate } from "react-router-dom";
import { DeleteIcon, EditIcon } from "@chakra-ui/icons";
import Select from "react-select";
import { useEffect, useState } from "react";
import { getAllCameras } from "../actions/cameraActions";
import { RiDeleteBinLine } from "react-icons/ri";
import { MdWifiTethering } from "react-icons/md";
import { FaWifi } from "react-icons/fa6";
import {
  deleteABD,
  generateConfig,
  searchDevice,
  updateABD,
} from "../actions/abdAction";
import { IoSearchOutline } from "react-icons/io5";

const pulse = keyframes`
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5);
  }
  70% {
    transform: scale(1.05);
    box-shadow: 0 0 0 25px rgba(59, 130, 246, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const AbdCard = ({
  key,
  title,
  location,
  channel,
  deviceId,
  color,
  bcolor,
  IconComponent,
  height,
  abdId,
  refreshGroups,
  assignDevice,
}) => {
  // console.log("GroupId", groupID);
  const navigate = useNavigate();
  const valueColor = useColorModeValue(
    theme.colors.custom.lightModeText,
    theme.colors.custom.darkModeText
  );

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [activeModal, setActiveModal] = useState("");
  const [abdName, setAbdName] = useState(title);
  const [groupLocation, setGroupLocation] = useState(location);
  const toast = useToast();
  const [didDropdown, setDidDropdown] = useState([]);
  //   const [selectedDids, setSelectedDids] = useState(deviceIds);
  const [allCameras, setAllCameras] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading,setIsLoading]=useState(false);
  const [searchedIp, setSearchedIp] = useState([]);
  const [tempSelectedDeviceIps, setTempSelectedDeviceIps] = useState([]);
  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const [ipSearch, setIpSearch] = useState("");
  const [filteredIps, setFilteredIps] = useState([]);
  const [deviceCredentials, setDeviceCredentials] = useState({});


  const MAX_CHARACTERS = 15;

  const showToast = (msg, status) => {
    toast({
      description: msg,
      status: status,
      duration: 1500,
      position: "bottom-center",
      isClosable: true,
    });
  };
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const cardColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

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

  const checkboxColor = "custom.primary";
  const handleGroupView = () => {
    navigate(`/abdView`, { state: { abdId } }); // Navigate to groupView with deviceIds as state
  };

  const handleDelete = async (id) => {
    try {
      const response = await deleteABD(id);
      refreshGroups();
      showToast(response.message, "success");
    } catch (error) {
      showToast(error.message, "error");
      refreshGroups();
      onClose();
    }
  };

  const handleCloseModal = () => {
    setActiveModal("");
    setTempSelectedDeviceIps([]); // Uncheck all selected IPs
    setDeviceCredentials({}); // Clear all username/password inputs
    setIpSearch(""); // (optional) clear search field
    onClose(); // close modal
  };

  const openModal = async () => {
    const getAllCamera = await getAllCameras(1, 1000);
    const cameraOptions = getAllCamera.cameras.map((camera) => ({
      value: camera.deviceId,
      label: camera.name,
    }));

    setAllCameras(cameraOptions);
    setActiveModal("edit");
    onOpen();
  };

  const handleEditGroup = async () => {
    //     if (!abdName.trim() || !location.trim() || !selectedDids.length) {

    if (!abdName.trim()) {
      toast({
        title: "Please enter a abd name",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    const regex = /^[a-zA-Z0-9 _-]+$/;

    if (!regex.test(abdName)) {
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
      const response = await updateABD(
        abdId,
        abdName
        // groupLocation,
        // selectedDids
      );
      // console.log("updateGroup", response);s
      showToast(response.message, "success");

      refreshGroups();
      onClose();
    } catch (error) {
      showToast(error.message || "An error occurred while updating", "error");
    }
  };

  // start scanning device
  const triggerScan = async () => {
    try {
      setIsScanning(true);
      setSearchedIp([]);

      const response = await searchDevice(deviceId);

      const rawIps = response?.data?.devices || [];
      // console.log("RAW IPs:", rawIps);

      // Extract actual IP strings
      const ips = rawIps.map((d) =>
        (d.device_ip || d.ip || d.ipAddress || "").trim().toLowerCase()
      );

      // console.log("Normalized scanned IPs:", ips);

      // Set for UI display (store raw format)
      setSearchedIp(rawIps);

      // Assigned IPs
      const assignedIps = assignDevice?.length
        ? assignDevice.map((d) => d.ip?.trim()?.toLowerCase())
        : [];

      // console.log("Assigned IPs:", assignedIps);

      // Pre-select already assigned IPs
      const precheckedIps = ips.filter((ip) => assignedIps.includes(ip));
      // console.log("Prechecked IPs:", precheckedIps);

      setTempSelectedDeviceIps(precheckedIps);

      // Preload credentials
      const preloadedCreds = {};
      ips.forEach((ip) => {
        const assigned = assignDevice?.find(
          (d) => d.ip?.trim()?.toLowerCase() === ip
        );

        preloadedCreds[ip] = {
          username: assigned?.username || "admin",
          password: assigned?.password || "",
          mac_address: assigned?.macAddress,
          onvif_port: assigned?.onvif_port,
        };
      });

      // console.log("Preloaded creds:", preloadedCreds);
      setDeviceCredentials(preloadedCreds);

      setIsScanning(false);
    } catch (err) {
      console.error(err);
      setIsScanning(false);
    }
  };

  const handleTempCheckboxChange = (e) => {
    const ip = e.currentTarget.value; // string: "192.168.8.31"
    const deviceData = JSON.parse(e.currentTarget.dataset.device);

    const checked = e.target.checked;

    // console.log("FULL DEVICE:", deviceData);

    if (checked) {
      // ADD device
      setTempSelectedDeviceIps((prev) => [...prev, ip]);

      setDeviceCredentials((prev) => ({
        ...prev,
        [ip]: {
          username: "admin",
          password: "",
          mac_address: deviceData.mac_address,
          onvif_port: deviceData.onvif_port,
          // ...deviceData, // includes mac_address, onvif_port, model, etc.
        },
      }));
    } else {
      // REMOVE device
      setTempSelectedDeviceIps((prev) => prev.filter((i) => i !== ip));

      setDeviceCredentials((prev) => {
        const updated = { ...prev };
        delete updated[ip]; // remove credentials cleanly
        return updated;
      });
    }
  };

  const createConfig = async () => {
    try {
      setIsLoading(true);
      // console.log(tempSelectedDeviceIps);
      const payload = tempSelectedDeviceIps.map((ip) => {
        // console.log("DEVICE CREDENTIALS:", deviceCredentials[ip]);

        return {
          ip,
          username: deviceCredentials[ip]?.username || "admin",
          password: deviceCredentials[ip]?.password || "",
          macAddress: deviceCredentials[ip].mac_address || "",
          onvifPort: deviceCredentials[ip].onvif_port || "",
        };
      });

      const response = await generateConfig(deviceId, payload);
      // console.log("Generated Config Response:", response);
      showToast(response.message, "success");
    } catch (error) {
      console.error(error);
      showToast("Failed to assigned device", "error");
      setIsScanning(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!ipSearch.trim()) {
      setFilteredIps(searchedIp);
    } else {
      const searchLower = ipSearch.toLowerCase();

      const filtered = searchedIp.filter((item) =>
        item.device_ip?.toLowerCase().includes(searchLower)
      );

      setFilteredIps(filtered);
    }
  }, [ipSearch, searchedIp]);

  return (
    <Box
      borderRadius="8px"
      overflow="hidden"
      boxShadow="0px 5px 22px 0px rgba(0, 0, 0, 0.04), 0px 0px 0px 1px rgba(0, 0, 0, 0.06)"
      key={key}
      backgroundColor={cardColor}
    >
      <Grid
        width="100%"
        templateColumns={{ base: "repeat(1, 1fr)" }}
        gap={4}
        p="1%"
        backgroundColor={cardColor}
        height={height}
      >
        <Flex direction="row" px={3} py={1}>
          {/* Vertical ruler */}
          <Box
            width="4px"
            borderRadius="16px"
            bg={secondaryTextColor} // or use your theme color like theme.colors.custom.primary
            mr={6}
            mt={3}
            h={"85%"}
          />

          <Stack w="full" spacing={0} py="5px">
            <Flex
              justifyContent="space-between"
              color={useColorModeValue(
                theme.colors.custom.lightModeText,
                theme.colors.custom.darkModeText
              )}
            >
              <Flex
                flexDirection={"column"}
                // onClick={handleGroupView}
                cursor={"pointer"}
                w={"85%"}
              >
                <Text fontWeight="700" lineHeight={2.5} letterSpacing="0.5px">
                  {title}
                </Text>

                {/* <Flex
                  alignItems="center"
                  gap={2}
                  opacity={0.95}
                  color={textColor}
                  fontSize="16px"
                >
                  <HiOutlineLocationMarker size={20} />
                  {location}
                </Flex> */}

                <Flex
                  mt={2}
                  alignItems="center"
                  gap={2}
                  fontSize="16px"
                  color={textColor}
                  opacity={0.95}
                >
                  <TbDeviceCctv size={20} />
                  {channel}
                </Flex>
              </Flex>
              <Menu>
                <MenuButton
                  as={IconButton}
                  aria-label="More options"
                  icon={<BsThreeDotsVertical />}
                  variant="unstyled"
                  size="md"
                  fontSize={"xl"}
                  color={textColor}
                  mr="-10px"
                />
                <MenuList>
                  <MenuItem
                    icon={<MdWifiTethering size={15} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModal("scanDevice");
                      onOpen();
                      triggerScan();
                    }}
                  >
                    Scan
                  </MenuItem>

                  <MenuItem
                    icon={<EditIcon />}
                    onClick={() => {
                      openModal("edit");
                    }}
                  >
                    Edit
                  </MenuItem>

                  <MenuItem
                    icon={<DeleteIcon />}
                    color={closeColor}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModal("delete");
                      onOpen();
                    }}
                  >
                    Delete
                  </MenuItem>
                </MenuList>
              </Menu>
            </Flex>
          </Stack>
        </Flex>
      </Grid>

      <Modal
        isOpen={isOpen && activeModal === "delete"}
        onClose={handleCloseModal}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          bg={useColorModeValue(
            theme.colors.custom.lightModeBg,
            theme.colors.custom.darkModeBg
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
            Deleting ABD
          </ModalHeader>
          <ModalBody>
            <Flex
              direction="column"
              justifyContent={"center"}
              alignItems={"center"}
            >
              <Icon
                mt={2}
                as={RiDeleteBinLine}
                color={closeColor}
                boxSize="65px"
                mb={4}
              />
              <Text
                justifyContent={"center"}
                alignItems={"center"}
                textAlign="center"
                mb={2}
                color={secondaryTextColor}
                fontSize={"sm"}
                w={{ base: "85%", md: "70%", lg: "70%" }}
              >
                Are you sure you want to delete this device{" "}
                <strong>{title}</strong> ? <br /> This action cannot be undone.
              </Text>
            </Flex>
          </ModalBody>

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
                  theme.colors.custom.darkModePrimary
                )}
                color={textColor}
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
                onClick={() => handleDelete(abdId)}
                borderRadius={"8px"}
              >
                Delete
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal
        isOpen={isOpen && activeModal === "edit"}
        onClose={handleCloseModal}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          w={{ base: "90%", md: "100%", lg: "100%" }}
          bg={useColorModeValue(
            theme.colors.custom.lightModeBg,
            theme.colors.custom.darkModeBg
          )}
          maxW="656px"
          color={"black"}
          boxShadow={modalBoxShadow}
        >
          <ModalHeader
            textAlign={"center"}
            p={1}
            mt={3}
            fontSize={"md"}
            color={textColor}
          >
            Edit ABD
          </ModalHeader>
          <ModalBody textAlign="center">
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              width="100%"
              //   padding="10px"
              p={1}
            >
              <FormControl width={{ base: "95%", md: "350px" }} mt={1}>
                <FormLabel
                  htmlFor="device-name"
                  textAlign="start"
                  color={useColorModeValue(
                    theme.colors.custom.lightModeText,
                    theme.colors.custom.darkModeText
                  )}
                  fontWeight={"700"}
                >
                  ABD Name:
                </FormLabel>
                <InputGroup>
                  <Input
                    id="device-name"
                    placeholder="ABD Name"
                    _placeholder={{
                      color: secondaryTextColor,
                      fontSize: "15px",
                    }}
                    borderColor={secondaryTextColor}
                    borderRadius="10px"
                    color={textColor}
                    px={4}
                    value={abdName}
                    onChange={(e) => setAbdName(e.target.value)}
                    _focus={{
                      borderColor: focusColor,
                      boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                    }}
                    _hover={{
                      boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                      borderColor: focusColor, // keep border unchanged
                    }}
                    maxLength={MAX_CHARACTERS}
                  />
                  <InputRightElement width={"4em"}>
                    <Box color={secondaryTextColor} fontSize="sm">
                      {abdName?.length} / {MAX_CHARACTERS}
                    </Box>
                  </InputRightElement>
                </InputGroup>
                {/* <Text
                  fontSize="sm"
                  color={
                    (groupName?.length || 0) >= 15 ? "red.500" : "gray.500"
                  }
                  textAlign="right"
                  // mt={1}
                >
                  {groupName?.length || 0}/15 character
                </Text> */}
              </FormControl>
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
                w="144px"
                h={"34px"}
                border="1px"
                background="0"
                color={closeColor}
                borderColor={closeColor}
                _hover={{ background: "none" }}
                onClick={onClose}
                borderRadius={"8px"}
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
                // isDisabled={!cameraName.trim() || !deviceId.trim()} // Disable if fields are empty
                fontWeight={"normal"}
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
                onClick={() => handleEditGroup(abdName)}
                borderRadius={"8px"}
              >
                Update
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal
        isOpen={isOpen && activeModal === "scanDevice"}
        onClose={handleCloseModal}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          bg={useColorModeValue(
            theme.colors.custom.lightModeBg,
            theme.colors.custom.darkModeBg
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
            Scanning Devices
          </ModalHeader>
          <ModalBody p={0}>
            {isScanning ? (
              <Flex
                w="100%"
                h="100%"
                align="center"
                justify="center"
                py={8} // optional padding for breathing space
              >
                <Box
                  w="150px"
                  h="150px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  borderRadius="full"
                  bg="white"
                  animation={`${pulse} 1.5s infinite`}
                  boxShadow="0 0 15px rgba(59, 130, 246, 0.3)"
                >
                  <FaWifi size={48} color="#3b82f6" />
                </Box>
              </Flex>
            ) : searchedIp?.length > 0 ? (
              <Box width="100%" p={4}>
                <Flex justifyContent="space-between" alignItems="center">
                  {/* 🔍 Search input (same as AI Camera section) */}
                  <InputGroup maxW="60%">
                    <InputLeftElement>
                      <IconButton
                        icon={
                          <IoSearchOutline
                            size="22px"
                            fontWeight="bold"
                            color={textColor}
                          />
                        }
                        variant="ghost"
                        aria-label="Search"
                        _hover={{ bg: "transparent" }}
                        _focus={{ boxShadow: "none" }}
                        _active={{ bg: "transparent" }}
                      />
                    </InputLeftElement>
                    <Input
                      placeholder="Search IP"
                      _placeholder={{
                        color: secondaryTextColor,
                        fontSize: "15px",
                      }}
                      _focus={{
                        borderColor: focusColor,
                        boxShadow: `0 0 0 0.35px ${focusColor}`,
                      }}
                      _hover={{
                        boxShadow: `0 0 0 0.3px ${focusColor}`,
                        borderColor: focusColor,
                      }}
                      borderColor={secondaryTextColor}
                      borderRadius="10px"
                      color={textColor}
                      value={ipSearch}
                      onChange={(e) => setIpSearch(e.target.value)}
                    />
                  </InputGroup>

                  {/* Max and Deselect all */}
                  <Flex alignItems="center" gap={4}>
                    <Text
                      fontSize="sm"
                      textDecoration="underline"
                      color={secondaryTextColor}
                      userSelect="none"
                    >
                      Max {channel}
                    </Text>

                    <Text
                      fontSize="sm"
                      textDecoration="underline"
                      color={secondaryTextColor}
                      cursor="pointer"
                      _hover={{ textDecoration: "none" }}
                      onClick={() => setTempSelectedDeviceIps([])}
                      opacity={tempSelectedDeviceIps.length === 0 ? 0.5 : 1}
                      pointerEvents={
                        tempSelectedDeviceIps.length === 0 ? "none" : "auto"
                      }
                    >
                      Deselect all
                    </Text>
                  </Flex>
                </Flex>

                {/* Total count */}
                <Text
                  fontSize="md"
                  fontWeight="bold"
                  display="flex"
                  mt={3}
                  mb={3}
                >
                  Total IPs found (
                  {ipSearch ? filteredIps.length : searchedIp?.length || 0})
                </Text>

                {/* IP list */}
                <Box
                  mt={1}
                  px={3}
                  maxH={"40vh"}
                  overflowY={"auto"}
                  sx={{
                    "&::-webkit-scrollbar": { width: "4px" },
                    "&::-webkit-scrollbar-thumb": {
                      background: "rgba(0,0,0,0.5)",
                      borderRadius: "4px",
                    },
                    "&::-webkit-scrollbar-track": { background: "transparent" },
                  }}
                >
                  {(ipSearch ? filteredIps : searchedIp).map((ip) => {
                    // console.log("hello,", ip);
                    const isChecked = tempSelectedDeviceIps.includes(
                      ip.device_ip
                    );
                    const creds = deviceCredentials[ip.device_ip] || {
                      username: "admin",
                      password: "",
                    };

                    return (
                      <Flex
                        key={ip.mac_address}
                        align="center"
                        justify="space-between"
                        borderWidth="1px"
                        borderRadius="8px"
                        p={2}
                        mb={2}
                        gap={3}
                      >
                        {/* ✅ Checkbox + IP */}
                        <Checkbox
                          value={ip.device_ip}
                          //  data-device={JSON.stringify(ip)}
                          inputProps={{
                            "data-device": JSON.stringify(ip),
                          }}
                          onChange={handleTempCheckboxChange}
                          isChecked={isChecked}
                          isDisabled={
                            tempSelectedDeviceIps.length >= channel &&
                            !isChecked
                          }
                          sx={{
                            "& .chakra-checkbox__control": {
                              _checked: {
                                bg: checkboxColor,
                                borderColor: checkboxColor,
                                color: "black",
                              },
                            },
                          }}
                        >
                          <Text whiteSpace="nowrap">{ip.device_name}</Text>
                        </Checkbox>

                        {/* ✅ Username & Password (only when checked) */}
                        {isChecked && (
                          <Flex
                            align="center"
                            gap={2}
                            flex="1"
                            justify="flex-end"
                          >
                            <FormControl maxW="150px">
                              <Input
                                size="sm"
                                placeholder="Username"
                                borderRadius="10px"
                                color={textColor}
                                px={4}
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
                                value={creds.username}
                                onChange={(e) =>
                                  setDeviceCredentials((prev) => ({
                                    ...prev,
                                    [ip.device_ip]: {
                                      ...prev[ip.device_ip],
                                      username: e.target.value,
                                    },
                                  }))
                                }
                              />
                            </FormControl>
                            <FormControl maxW="150px">
                              <Input
                                size="sm"
                                placeholder="Password"
                                type="password"
                                borderColor={secondaryTextColor}
                                value={creds.password}
                                borderRadius="10px"
                                color={textColor}
                                px={4}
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
                                onChange={(e) =>
                                  setDeviceCredentials((prev) => ({
                                    ...prev,
                                    [ip.device_ip]: {
                                      ...prev[ip.device_ip],
                                      password: e.target.value,
                                    },
                                  }))
                                }
                              />
                            </FormControl>
                          </Flex>
                        )}
                      </Flex>
                    );
                  })}
                </Box>
              </Box>
            ) : (
              <Flex
                direction="column"
                align="center"
                justify="center"
                py={8}
                textAlign="center"
                color="gray.500"
              >
                <FaWifi size={40} color="gray" />
                <Text mt={3} fontSize="md" fontWeight="medium">
                  No ABD found
                </Text>
              </Flex>
            )}
          </ModalBody>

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
                  theme.colors.custom.darkModePrimary
                )}
                color={textColor}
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
                borderRadius={"8px"}
                 isLoading={isLoading}
                  disabled={isLoading ||searchedIp.length === 0 }
                // disabled={searchedIp.length === 0}
                onClick={async () => {
                  await createConfig(); // wait for it to finish
                  handleCloseModal(); // then close the modal
                }}
              >
                Save
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default AbdCard;
