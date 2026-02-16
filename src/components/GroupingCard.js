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
  Badge,
} from "@chakra-ui/react";
import theme from "../theme";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { TbDeviceCctv } from "react-icons/tb";
import { BsThreeDotsVertical } from "react-icons/bs";
import {
  deleteGroup,
  getGroupStreamDetails,
  updateGroup,
} from "../actions/groupingActions";
import { useNavigate } from "react-router-dom";
import { DeleteIcon, EditIcon } from "@chakra-ui/icons";
import Select from "react-select";
import { useState } from "react";
import { getAllCameras } from "../actions/cameraActions";
import { RiDeleteBinLine } from "react-icons/ri";
import { IoShareOutline } from "react-icons/io5";
import { HiOutlineEye } from "react-icons/hi";
import {
  shareGroup,
  getSharedEmails,
  removeSharedGroup,
} from "../actions/groupingActions";
import ShareGroupModal from "./Modals/ShareGroupModal";
import ViewGroupSharingAccess from "./Modals/ViewGroupSharingAccess";
import RemoveSharedGroupModal from "./Modals/RemoveSharedGroupModal";

const GroupingCard = ({
  key,
  title,
  location,
  totalCameras,
  color,
  bcolor,
  IconComponent,
  height,
  deviceIds,
  groupID,
  refreshGroups,
  isShared = false,
}) => {
  // console.log("GroupId", groupID);
  const navigate = useNavigate();
  const valueColor = useColorModeValue(
    theme.colors.custom.lightModeText,
    theme.colors.custom.darkModeText
  );

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [activeModal, setActiveModal] = useState("");
  const [groupName, setGroupName] = useState(title);
  const [groupLocation, setGroupLocation] = useState(location);
  const toast = useToast();
  const [didDropdown, setDidDropdown] = useState([]);
  const [selectedDids, setSelectedDids] = useState(deviceIds);
  const [allCameras, setAllCameras] = useState([]);
  const [sharedEmails, setSharedEmails] = useState([]);
  const [selectedEmailId, setSelectedEmailId] = useState(null);

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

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

  const hoverBgColor = useColorModeValue(
    theme.colors.custom.primary,
    theme.colors.custom.darkModePrimary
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

  const handleGroupView = () => {
    navigate(`/groupingView`, { state: { groupID } }); // Navigate to groupView with deviceIds as state
  };

  const handleDelete = async (id) => {
    try {
      const response = await deleteGroup(id);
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
    onClose();
  };

  const openModal = async () => {
    const getAllCamera = await getAllCameras(1, 1000);
    const cameraOptions = getAllCamera.cameras.map((camera) => ({
      value: camera.deviceId,
      label: camera.name,
    }));

    // Get already selected devices
    const preselectedDevices = cameraOptions.filter((camera) =>
      deviceIds.includes(camera.value)
    );

    setAllCameras(cameraOptions);
    setSelectedDids(preselectedDevices);
    setActiveModal("edit");
    onOpen();
  };

  const transformedOptions = didDropdown.map((did) => {
    return {
      value: did.value, // Device ID
      label: did.label, // Camera Name
    };
  });

  const handleSelectChange = (selected) => {
    // console.log("Selected Devices:", selected);
    setSelectedDids(selected);

    // Update available options dynamically when deselecting devices
    const updatedAvailableOptions = allCameras.map((camera) => ({
      ...camera,
      isDisabled:
        selectedDids.length >= 9 &&
        !selectedDids.some((selected) => selected.value === camera.value),
    }));

    setAllCameras(updatedAvailableOptions);
  };

  // Function to check if values have changed
  const hasValuesChanged = () => {
    const selectedDidsValues = selectedDids.map((item) => item.value);

    return (
      groupName.trim() !== title.trim() ||
      groupLocation.trim() !== location.trim() ||
      JSON.stringify(selectedDidsValues) !== JSON.stringify(deviceIds)
    );
  };
  const handleEditGroup = async () => {
    if (!groupName.trim() || !location.trim() || !selectedDids.length) {
      toast({
        title: "Please enter a group name,location and select cameras.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    const regex = /^[a-zA-Z0-9 _-]+$/;

    if (!regex.test(groupName) || !regex.test(groupLocation)) {
      toast({
        description:
          "Only letters, numbers, spaces, underscores, and hyphens are allowed.",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      return;
    }
    if (!hasValuesChanged()) {
      showToast("No changes detected", "info");
      return;
    }
    try {
      const response = await updateGroup(
        groupID,
        groupName,
        groupLocation,
        selectedDids
      );
      // console.log("updateGroup", response);s
      showToast(response.message, "success");

      refreshGroups();
      onClose();
    } catch (error) {
      showToast(error.message || "An error occurred while updating", "error");
    }
  };

  const fetchSharedEmails = async () => {
    try {
      const response = await getSharedEmails(groupID);
      setSharedEmails(response.data || []);
    } catch (error) {
      console.error("Error fetching shared emails:", error);
      setSharedEmails([]);
    }
  };

  const handleShareGroup = async (shareEmail) => {
    try {
      const sharedBy = localStorage.getItem("name");
      const response = await shareGroup(groupID, shareEmail, title, sharedBy);
      showToast(response.message, "success");
      await fetchSharedEmails();
      refreshGroups();
      setActiveModal("viewShareAccess");
      // Keep modal open to show view access
    } catch (error) {
      showToast(
        error.response?.data?.message || "An error occurred while sharing",
        "error"
      );
      throw error; // Re-throw to let modal handle it
    }
  };

  const handleRemoveSharedGroup = async () => {
    try {
      const emailToUse = selectedEmailId;
      const response = await removeSharedGroup(emailToUse, groupID);
      showToast(response.message, "success");
      fetchSharedEmails();
      refreshGroups();
      setActiveModal("");
      onClose();
    } catch (error) {
      showToast(
        error.response?.data?.message || "An error occurred while removing",
        "error"
      );
    }
  };

  const handleRemoveSelfFromSharedGroup = async () => {
    try {
      const userEmail = localStorage.getItem("email");
      const response = await removeSharedGroup(userEmail, groupID);
      showToast(response.message, "success");
      refreshGroups();
      setActiveModal("");
      onClose();
    } catch (error) {
      showToast(
        error.response?.data?.message || "An error occurred while removing",
        "error"
      );
    }
  };

  const openRemoveSharedGroupModal = (modal, groupId, email) => {
    setSelectedEmailId(email);
    setActiveModal(modal);
    onOpen();
  };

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
        p={{ base: "2%", sm: "1.5%", md: "1%" }}
        backgroundColor={cardColor}
        height={height}
      >
        <Flex direction="row" px={{ base: 2, sm: 2.5, md: 3 }} py={1}>
          {/* Vertical ruler */}
          <Box
            width="4px"
            borderRadius="16px"
            bg={secondaryTextColor}
            mr={{ base: 3, sm: 4, md: 6 }}
            mt={3}
            h={"85%"}
          />

          <Stack w="full" spacing={0} py="5px">
            <Flex
              justifyContent="space-between"
              alignItems="flex-start"
              color={useColorModeValue(
                theme.colors.custom.lightModeText,
                theme.colors.custom.darkModeText
              )}
            >
              <Flex
                flexDirection={"column"}
                onClick={handleGroupView}
                cursor={"pointer"}
                w={{ base: "100%", md: "90%", lg: "85%" }}
                minWidth={0}
              >
                <Flex
                  alignItems="center"
                  gap={2}
                  mb={1}
                  flexWrap="nowrap"
                  minWidth={0}
                >
                  <Text
                    fontWeight="700"
                    lineHeight={2.5}
                    letterSpacing="0.5px"
                    whiteSpace="nowrap"
                    overflow="hidden"
                    textOverflow="ellipsis"
                    flexShrink={1}
                    minWidth={0}
                  >
                    {title}
                  </Text>
                  {isShared && (
                    <Badge
                      colorScheme="purple"
                      fontSize="10px"
                      px={2}
                      py={0.5}
                      borderRadius="md"
                      flexShrink={0}
                      whiteSpace="nowrap"
                    >
                      Shared
                    </Badge>
                  )}
                </Flex>

                <Flex
                  alignItems="center"
                  gap={2}
                  opacity={0.95}
                  color={textColor}
                  fontSize="16px"
                >
                  <HiOutlineLocationMarker size={20} />
                  <Text
                    whiteSpace="nowrap"
                    overflow="hidden"
                    textOverflow="ellipsis"
                    minWidth={0}
                  >
                    {location}
                  </Text>
                </Flex>
                <Flex
                  mt={2}
                  alignItems="center"
                  gap={2}
                  fontSize="16px"
                  color={textColor}
                  opacity={0.95}
                >
                  <TbDeviceCctv size={20} />
                  {totalCameras}
                </Flex>
              </Flex>
              <Menu bg={useColorModeValue("custom.primary", "custom.darkModeBg")}>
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
                <MenuList fontSize="14px" bg={useColorModeValue(
                  theme.colors.custom.lightModeBg,
                  theme.colors.custom.darkModeBg
                )}>
                  {!isShared ? (
                    <>
                      <MenuItem
                        background="none"
                        icon={<EditIcon />}
                        onClick={() => {
                          openModal("edit");
                        }}
                        _hover={{
                          backgroundColor: hoverBgColor,
                          color: textColor,
                        }}
                      >
                        Edit
                      </MenuItem>

                      <MenuItem
                        background="none"
                        icon={<IoShareOutline />}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveModal("shareGroup");
                          fetchSharedEmails();
                          onOpen();
                        }}
                        _hover={{
                          backgroundColor: hoverBgColor,
                          color: textColor,
                        }}
                        // isDisabled={sharedEmails.length >= 3}
                        title={sharedEmails.length >= 3 ? "Maximum sharing limit reached (3 users)" : ""}
                      >
                        Grant Access to Another
                      </MenuItem>

                      <MenuItem
                        background="none"
                        icon={<HiOutlineEye />}
                        _hover={{
                          backgroundColor: hoverBgColor,
                          color: textColor,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveModal("viewShareAccess");
                          fetchSharedEmails();
                          onOpen();
                        }}
                      >
                        Edit Shared Access
                      </MenuItem>

                      <MenuItem
                        background="none"
                        icon={<DeleteIcon />}
                        color={closeColor}
                        _hover={{
                          backgroundColor: "red.400",
                          color: textColor,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveModal("delete");
                          onOpen();
                        }}
                      >
                        Delete
                      </MenuItem>
                    </>
                  ) : (
                    <MenuItem
                      background="none"
                      icon={<DeleteIcon />}
                      color={closeColor}
                      _hover={{
                        backgroundColor: "red.400",
                        color: textColor,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveModal("removeSelf");
                        onOpen();
                      }}
                    >
                      Remove Access
                    </MenuItem>
                  )}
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
            Deleting Group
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
                Are you sure you want to delete this Group{" "}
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
                onClick={() => handleDelete(groupID)}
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
            Edit Group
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
                  Group Name:
                </FormLabel>
                <InputGroup>
                  <Input
                    id="device-name"
                    placeholder="Group Name"
                    _placeholder={{
                      color: secondaryTextColor,
                      fontSize: "15px",
                    }}
                    borderColor={secondaryTextColor}
                    borderRadius="10px"
                    color={textColor}
                    px={4}
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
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
                      {groupName?.length} / {MAX_CHARACTERS}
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

              <FormControl width={{ base: "95%", md: "350px" }} mt={4}>
                <FormLabel
                  htmlFor="device-id"
                  textAlign="start"
                  color={useColorModeValue(
                    theme.colors.custom.lightModeText,
                    theme.colors.custom.darkModeText
                  )}
                  fontWeight={"700"}
                >
                  Location:
                </FormLabel>
                <InputGroup>
                  <Input
                    id="device-id"
                    placeholder="Location"
                    _placeholder={{
                      color: secondaryTextColor,
                      fontSize: "15px",
                    }}
                    borderColor={secondaryTextColor}
                    borderRadius="10px"
                    color={textColor}
                    px={4}
                    value={groupLocation}
                    onChange={(e) => setGroupLocation(e.target.value)}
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
                      {groupLocation?.length} / {MAX_CHARACTERS}
                    </Box>
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl width={{ base: "95%", md: "350px" }} mt={4}>
                <FormLabel
                  htmlFor="device-id"
                  textAlign="start"
                  color={textColor}
                  fontWeight={"700"}
                >
                  Select Devices: (Max 9)
                </FormLabel>
                <Select
                  placeholder="Select Devices"
                  _placeholder={{
                    color: secondaryTextColor,
                    fontSize: "15px",
                  }}
                  isMulti
                  value={selectedDids}
                  options={allCameras}
                  onChange={(selectedDids) => {
                    if (selectedDids.length <= 9) {
                      handleSelectChange(selectedDids);
                    }
                  }}
                  isOptionDisabled={(option) =>
                    selectedDids.length >= 9 &&
                    !selectedDids.some(
                      (selected) => selected.value === option.value
                    )
                  }
                  color={textColor}
                  size={{ base: "sm", md: "md" }}
                  styles={{
                    control: (provided) => ({
                      ...provided,
                      borderRadius: "10px", // Ensures borderRadius is applied
                      borderColor: secondaryTextColor,
                      padding: "4px",
                    }),
                    placeholder: (provided) => ({
                      ...provided,
                      color: secondaryTextColor,
                      textAlign: "left", // Aligns the placeholder text to the left
                    }),
                    menu: (provided) => ({
                      ...provided,
                      borderRadius: "10px", // Applies borderRadius to the dropdown menu
                      textAlign: "left",
                    }),
                    option: (provided) => ({
                      ...provided,
                      textAlign: "left", // Aligns options text to the left
                    }),
                  }}
                />
              </FormControl>

              {/* <Text
                                fontSize="sm"
                                mt={2}
                                textAlign="start"
                                color="gray.500"
                                width="350px"
                            >
                                Find this ID in your mail
                            </Text> */}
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
                onClick={() =>
                  handleEditGroup(groupName, groupLocation, selectedDids)
                }
                borderRadius={"8px"}
              >
                Update
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Share Group Modal */}
      <ShareGroupModal
        isOpen={isOpen && activeModal === "shareGroup"}
        onClose={handleCloseModal}
        activeModal={activeModal}
        selectedGroupId={groupID}
        selectedGroupName={title}
        handleShareGroup={handleShareGroup}
        closeModal={() => {
          setActiveModal("");
          onClose();
        }}
        sharedEmailsCount={sharedEmails.length}
      />

      {/* View Sharing Access Modal */}
      <ViewGroupSharingAccess
        isModalOpen={isOpen && activeModal === "viewShareAccess"}
        activeModal={activeModal}
        setActiveModal={setActiveModal}
        closeModal={() => {
          setActiveModal("");
          onClose();
        }}
        selectedGroupId={groupID}
        sharedEmails={sharedEmails}
        setSelectedGroupId={() => { }}
        openRemoveSharedGroupModal={openRemoveSharedGroupModal}
      />

      {/* Remove Shared Group Modal */}
      <RemoveSharedGroupModal
        isOpen={isOpen && activeModal === "removeSharedAccess"}
        onClose={handleCloseModal}
        activeModal={activeModal}
        fetchSharedGroups={fetchSharedEmails}
        setSelectedGroupId={() => { }}
        selectedGroupId={groupID}
        selectedEmailId={selectedEmailId}
        closeModal={() => {
          setActiveModal("");
          onClose();
        }}
        handleRemoveSharedGroup={handleRemoveSharedGroup}
      />

      {/* Remove Self from Shared Group Modal */}
      <Modal
        isOpen={isOpen && activeModal === "removeSelf"}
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
            Remove Group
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
                Are you sure you want to remove the group{" "}
                <strong>{title}</strong> from your account? <br /> You will no longer have access to this group.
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
                onClick={handleRemoveSelfFromSharedGroup}
                borderRadius={"8px"}
              >
                Remove
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default GroupingCard;
