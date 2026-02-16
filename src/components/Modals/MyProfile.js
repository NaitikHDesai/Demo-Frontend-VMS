import { CheckIcon, EditIcon, InfoIcon } from "@chakra-ui/icons";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Tab,
  TabList,
  Tabs,
  Text,
  TabPanel,
  ModalFooter,
  Button,
  Flex,
  IconButton,
  ModalCloseButton,
  TabPanels,
  Input,
  VStack,
  useColorModeValue,
  useToast,
  useBreakpointValue,
  Box,
  Stack,
  useDisclosure,
  Tooltip,
  PinInputField,
  PinInput,
  HStack,
  Skeleton,
} from "@chakra-ui/react";
import React, { useState, useEffect } from "react";
import {
  sendVerificationForUpdateMobile,
  UpdateName,
  userProfile,
  verifyMobileOtpForChangeMobile,
} from "../../actions/userActions";
import theme from "../../theme";
import { TbEdit, TbEditOff } from "react-icons/tb"; // Import the check icon
import { IoCheckmarkOutline } from "react-icons/io5";
import DeleteAccountModal from "./DeleteAccountModal";
import { FiMail, FiPhone, FiUser } from "react-icons/fi";
import { AiOutlineInfo } from "react-icons/ai";
import VerifyOtpModal from "./VerifyOtpModel";
// import { CheckIcon } from "react-icons/fa"; // Import the check icon from react-icons/fa

function MyProfile({ isOpen, onClose }) {
  const [profileDetails, setProfileDetails] = useState({
    name: "N/A",
    mobile: "N/A",
    email: "N/A",
  });
  const [editedDetails, setEditedDetails] = useState(profileDetails);
  const [fieldBeingEdited, setFieldBeingEdited] = useState(""); // Track the field being edited
  const [nameChanged, setNameChanged] = useState(false); // Track if name has changed
  const [mobileChanged, setMobileChanged] = useState(false); // Track if mobile has changed
  const [emailChanged, setEmailChanged] = useState(false); // Track if email has changed
  const [verifyModalField, setVerifyModalField] = useState(null); // Track the verification modal
  const [otp, setOtp] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // Track loading state
  const {
    isOpen: isDeleteModal,
    onOpen: onDeleteModalOpen,
    onClose: onCloseDeleteModal,
  } = useDisclosure();

  const isMobile = useBreakpointValue({ base: true, md: true, lg: false });

  const toast = useToast();
  const showToast = (msg, status) => {
    toast({
      description: msg,
      status: status,
      duration: 1500,
      position: "bottom-center",
      isClosable: true,
    });
  };

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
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

  const infoBgColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const skeletonStartColor = useColorModeValue("gray.200", "gray.700");
  const skeletonEndColor = useColorModeValue("gray.300", "gray.600");

  const fetchUserDetails = async () => {
    setIsLoading(true);
    try {
      const response = await userProfile();
      // console.log("Fetched user profile:", response);
      // Make sure the response has up-to-date values
      const user = response.data;

      setProfileDetails({
        name: user.name || "N/A",
        mobile: user.mobile || "N/A",
        email: user.email || "N/A",
      });
    } catch (error) {
      console.error("Error fetching user Details:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  useEffect(() => {
    setEditedDetails(profileDetails);
  }, [profileDetails]);

  useEffect(() => {
    if (isOpen) {
      fetchUserDetails();
    }
  }, [isOpen]);

  const handleEditToggle = (field) => {
    setFieldBeingEdited((prev) => {
      if (prev === field) {
        return "";
      } else {
        // Clear "N/A" when starting to edit
        setEditedDetails((prevDetails) => ({
          ...prevDetails,
          [field]: prevDetails[field] === "N/A" ? "" : prevDetails[field],
        }));
        return field;
      }
    });
  };

  const handleInputChange = (e, field) => {
    const updatedDetails = { ...editedDetails, [field]: e.target.value };
    setEditedDetails(updatedDetails); // Update the field value

    // Track if the field value has changed
    if (field === "name")
      setNameChanged(updatedDetails.name !== profileDetails.name);
    if (field === "mobile")
      setMobileChanged(updatedDetails.mobile !== profileDetails.mobile);
    if (field === "email")
      setEmailChanged(updatedDetails.email !== profileDetails.email);
  };

  const handleUpdateName = async () => {
    const name = editedDetails.name.trim();

    const maxLength = 30;
    const minLength = 3;
    const nameRegex = /^[a-zA-Z0-9][a-zA-Z0-9\s-_]*$/; // starts with alphanumeric, allows space/dash/underscore

    if (!name) {
      showToast("Name cannot be empty.", "error");
      return;
    }

    if (name.length < minLength) {
      showToast(`Name must be at least ${minLength} characters.`, "error");
      return;
    }

    if (name.length > maxLength) {
      showToast(`Name cannot exceed ${maxLength} characters.`, "error");
      return;
    }

    if (!nameRegex.test(name)) {
      showToast(
        "Name can only contain letters, numbers, spaces, dashes, and underscores.",
        "error"
      );
      return;
    }

    try {
      const response = await UpdateName(editedDetails.name);
      if (response.status === 200) {
        localStorage.setItem("name", editedDetails.name);
        showToast(response.data.data, "success");
        fetchUserDetails();
        setFieldBeingEdited("");
        setNameChanged(false);
      } else {
        showToast(response.data.data, "error");
      }
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const handleVerifyClick = async (field) => {
    try {
      // Check if the number is empty
      if (!editedDetails.mobile) {
        showToast("Mobile number cannot be blank", "error");
        return;
      }

      // Check if the number contains any spaces
      if (/\s/.test(editedDetails.mobile)) {
        showToast("Mobile number cannot contain spaces", "error");
        return;
      }

      // Check if the number contains any non-digit characters
      if (!/^\d{10}$/.test(editedDetails.mobile)) {
        showToast(
          "Mobile number must be 10 digits and contain only numbers",
          "error"
        );
        return;
      }

      setVerifyModalField(field); // Open the verify modal for the selected field
      const response = await sendVerificationForUpdateMobile(
        editedDetails.mobile
      );
      showToast(response.data, "info");
      // console.log("send otppp", repsonse);
    } catch (error) {
      showToast("Failed to send OTP", "error");
      console.error("Error fetching user Details:", error);
    }
  };

  const handleMobileOtpSubmit = async () => {
    // Check if OTP is empty
    if (!otp) {
      showToast("OTP cannot be blank", "error");
      return;
    }

    // Check if OTP contains any spaces
    if (/\s/.test(otp)) {
      showToast("OTP cannot contain spaces", "error");
      return;
    }

    // Check if OTP contains only digits
    if (!/^\d+$/.test(otp)) {
      showToast("OTP must contain only digits", "error");
      return;
    }
    try {
      const response = await verifyMobileOtpForChangeMobile(
        editedDetails.mobile,
        otp
      );
      // console.log("handlemobileupdate", response);
      fetchUserDetails();
      closeVerifyModal();
      setFieldBeingEdited("");
      setMobileChanged(false);
      onClose();
      // toast.success("Mobile Number Updated Successfully");
      showToast(response.message, "success");
    } catch (error) {
      console.error("Error fetching user Details:", error);
      // toast.error("Failed to update mobile number. Please try again.");
      showToast(error.response.data.error, "error");
    }
  };

  const closeVerifyModal = () => {
    setVerifyModalField(null); // Close the verify modal
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        isCentered
        size={"lg"}
      // height="400px"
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
            My Profile
          </ModalHeader>
          {/* <ModalCloseButton onClick={onClose} /> */}
          <ModalBody>
            <Tabs variant="unstyled" mt={-2} color={textColor}>
              <TabList>
                <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: secondaryTextColor,
                    fontSize: "sm",
                  }}
                >
                  Account
                </Tab>

                {/* <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: useColorModeValue(
                      theme.colors.custom.primary,
                      theme.colors.custom.darkModeText
                    ),
                  }}
                  fontSize={{ base: "xs", md: "sm" }}
                >
                  Access and security
                </Tab>
                <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: useColorModeValue(
                      theme.colors.custom.primary,
                      theme.colors.custom.darkModeText
                    ),
                  }}
                  fontSize={{ base: "xs", md: "sm" }}
                >
                  Notification and email
                </Tab> */}
              </TabList>
              <TabPanels>
                {/* Account Tab */}
                <TabPanel>
                  <VStack spacing={4} align="stretch">
                    {/* User Name Row */}
                    <Stack
                      direction={{ base: "column", md: "row" }}
                      spacing={6}
                      justify="space-between"
                      align={{ base: "stretch", md: "flex-start" }}
                      wrap="wrap"
                    >
                      {/* User Name */}
                      <Flex
                        flexDirection="column"
                        w={{ base: "100%", md: "30%" }}
                      >
                        <Flex align="center" justify="space-between">
                          <Flex align="center">
                            <FiUser
                              style={{
                                marginRight: "6px",
                                fontWeight: "bold",
                                fontSize: "14px",
                              }}
                            />
                            <Text fontSize={"sm"} fontWeight={"bold"}>
                              User name
                            </Text>
                          </Flex>
                          <IconButton
                            icon={
                              fieldBeingEdited === "name" ? (
                                <TbEditOff />
                              ) : (
                                <TbEdit />
                              )
                            }
                            aria-label="Edit name"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditToggle("name")}
                          />
                        </Flex>
                        {isLoading ? (
                          <Skeleton
                            height="20px"
                            width="60%"
                            mt={1}
                            startColor={skeletonStartColor}
                            endColor={skeletonEndColor}
                          />
                        ) : fieldBeingEdited === "name" ? (
                          <Flex align="center" w="100%" mt={1}>
                            <Input
                              value={editedDetails.name}
                              onChange={(e) => handleInputChange(e, "name")}
                              w="100%"
                              h={8}
                              color={textColor}
                              _placeholder={{
                                color: secondaryTextColor,
                                fontSize: "sm",
                              }}
                              fontSize={"sm"}
                              borderColor={secondaryTextColor}
                              _focus={{
                                borderColor: focusColor,
                                boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                              }}
                              _hover={{
                                boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                                borderColor: focusColor, // keep border unchanged
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleUpdateName();
                                }
                              }}
                            />
                            {nameChanged && (
                              <IoCheckmarkOutline
                                color="green"
                                size={20}
                                onClick={() => handleUpdateName()}
                                cursor="pointer"
                                style={{ marginLeft: "8px" }}
                              />
                            )}
                          </Flex>
                        ) : (
                          <Text
                            mt={1}
                            color={secondaryTextColor}
                            fontSize={"sm"}
                          >
                            {profileDetails.name}
                          </Text>
                        )}
                      </Flex>

                      {/* Mobile Number */}
                      <Flex
                        flexDirection="column"
                        w={{ base: "100%", md: "30%" }}
                      >
                        <Flex align="center" justify="space-between">
                          <Flex align="center">
                            <FiPhone
                              style={{
                                marginRight: "6px",
                                fontWeight: "bold",
                                fontSize: "14px",
                              }}
                            />
                            <Text fontSize={"sm"} fontWeight={"bold"}>
                              Mobile number
                            </Text>
                          </Flex>
                          <IconButton
                            aria-label="Edit mobile"
                            icon={
                              fieldBeingEdited === "mobile" ? (
                                <TbEditOff />
                              ) : (
                                <TbEdit />
                              )
                            }
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditToggle("mobile")}
                          />
                        </Flex>
                        {isLoading ? (
                          <Skeleton
                            height="20px"
                            width="60%"
                            mt={1}
                            startColor={skeletonStartColor}
                            endColor={skeletonEndColor}
                          />
                        ) : fieldBeingEdited === "mobile" ? (
                          <Flex align="center" w="100%" mt={2}>
                            <Input
                              value={editedDetails.mobile}
                              onChange={(e) => {
                                const onlyDigits = e.target.value.replace(
                                  /\D/g,
                                  ""
                                );
                                handleInputChange(
                                  {
                                    ...e,
                                    target: { ...e.target, value: onlyDigits },
                                  },
                                  "mobile"
                                );
                              }}
                              w="100%"
                              h={8}
                              color={textColor}
                              _placeholder={{
                                color: secondaryTextColor,
                                fontSize: "sm",
                              }}
                              fontSize={"sm"}
                              borderColor={secondaryTextColor}
                              _focus={{
                                borderColor: focusColor,
                                boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                              }}
                              _hover={{
                                boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                                borderColor: focusColor, // keep border unchanged
                              }}
                              type="tel"
                              maxLength={10}
                            />
                            {mobileChanged && (
                              <Text
                                // variant="text"
                                color="green"
                                fontSize="xs"
                                fontWeight={600}
                                ml={2}
                                cursor="pointer"
                                onClick={() => handleVerifyClick("mobile")}
                              >
                                Verify
                              </Text>
                            )}
                          </Flex>
                        ) : (
                          <Text
                            color={secondaryTextColor}
                            fontSize={"sm"}
                            mt={1}
                          >
                            {profileDetails.mobile}
                          </Text>
                        )}
                      </Flex>

                      {/* Email */}
                      <Flex
                        flexDirection="column"
                        w={{ base: "100%", md: "30%" }}
                      >
                        <Flex align="center" justify="space-between">
                          <Flex align="center" mt={1.5}>
                            <FiMail
                              style={{
                                marginRight: "6px",
                                fontWeight: "bold",
                                fontSize: "14px",
                              }}
                            />
                            <Text fontSize={"sm"} fontWeight={"bold"}>
                              Email
                            </Text>
                          </Flex>
                          {/* Uncomment if editing is needed */}
                          {/* <IconButton
                            aria-label="Edit email"
                            icon={
                              fieldBeingEdited === "email" ? (
                                <TbEditOff />
                              ) : (
                                <TbEdit />
                              )
                            }
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditToggle("email")}
                          /> */}
                        </Flex>
                        {/* For editable email field, uncomment below */}
                        {/* {fieldBeingEdited === "email" ? (
                          <Flex align="center" mt={2}>
                            <Input
                              value={editedDetails.email}
                              onChange={(e) => handleInputChange(e, "email")}
                              w="100%"
                              color={textColor}
                              _placeholder={{ color: "gray.400" }}
                              _focus={{
                                borderColor: theme.colors.custom.primary, // Custom purple border color on focus
                                boxShadow: `0 0 0 1px ${theme.colors.custom.primary}`, // Custom purple box shadow
                              }}
                            />
                            {emailChanged && (
                              <Text color="green" fontSize="sm" ml={1}>
                                Verify
                              </Text>
                            )}
                          </Flex>
                        ) : ( */}
                        {isLoading ? (
                          <Skeleton
                            height="20px"
                            width="70%"
                            mt={2}
                            startColor={skeletonStartColor}
                            endColor={skeletonEndColor}
                          />
                        ) : (
                          <Text mt={2} color={secondaryTextColor} fontSize={"sm"}>
                            {profileDetails.email}
                          </Text>
                        )}
                        {/* )}{" "} */}
                      </Flex>
                    </Stack>

                    {/* Action Buttons */}
                    <Flex
                      justify="flex-start"
                      mt={20}
                      borderTop="1px solid"
                      borderColor={borderColor}
                      pt={2}
                    >
                      <Button
                        color={closeColor}
                        variant="link"
                        onClick={onDeleteModalOpen}
                        fontSize={"xs"}
                        textDecoration="underline"
                      >
                        DELETE ACCOUNT
                      </Button>
                      <Tooltip
                        label="This will permanently delete your account"
                        hasArrow
                        placement="top"
                      >
                        {" "}
                        <IconButton
                          aria-label="More info"
                          icon={<AiOutlineInfo />}
                          color={textColor}
                          fontSize={"sm"}
                          bg={infoBgColor}
                          borderRadius={"full"}
                          size="xs"
                          ml={2}
                          variant="ghost"
                        />{" "}
                      </Tooltip>
                    </Flex>
                  </VStack>
                </TabPanel>

                {/* Other Tabs */}
                {/* <TabPanel>
                  <p>Access and security content</p>
                </TabPanel>
                <TabPanel>
                  <p>Notification and email content</p>
                </TabPanel> */}
              </TabPanels>
            </Tabs>
          </ModalBody>

          {/* <ModalFooter>
            <Button colorScheme="blue" onClick={onClose}>
              Save Changes
            </Button>
          </ModalFooter> */}

          <Box
            borderBottomWidth="2px"
            borderBottomStyle="solid"
            borderColor={borderColor}
            mt={-3}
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
                onClick={onClose}
                borderRadius={"8px"}
              >
                Save
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
      {/* Mobile verification modal */}
      {/* <Modal isOpen={!!verifyModalField} onClose={closeVerifyModal} isCentered>
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          w={{ base: "90%", md: "90%", lg: "100%" }}
          boxShadow={modalBoxShadow}
        >
          <ModalHeader>
            Verify {verifyModalField === "mobile" ? "Mobile Number" : "Email"}
          </ModalHeader>
          <ModalBody>
            <Text mb={4}>
              Enter the verification code sent to your{" "}
              {verifyModalField === "mobile" ? "mobile number" : "email"}:
            </Text>
            <HStack justify="center" spacing={4}>
              <PinInput
                otp
                size="lg"
                type="number"
                onChange={(value) => setOtp(value)} // Updates the OTP value in state
                focusBorderColor={useColorModeValue(
                  "custom.primary",
                  "custom.darkModePrimary"
                )}
              >
                {Array.from({ length: 6 }, (_, index) => (
                  <PinInputField
                    key={index}
                    borderColor="gray.300"
                    // _focus={{
                    //   borderColor: useColorModeValue(
                    //     "custom.primary",
                    //     "custom.darkModePrimary"
                    //   ),
                    //   boxShadow: "0 0 0 1px custom.primary",
                    // }}
                  />
                ))}
              </PinInput>
            </HStack>
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={handleMobileOtpSubmit}
              fontWeight="normal"
              _hover={{
                backgroundColor: useColorModeValue(
                  "custom.darkModePrimary",
                  "custom.primary"
                ),
                color: textColor,
              }}
              background={useColorModeValue(
                "custom.primary",
                "custom.darkModePrimary"
              )}
              color={textColor}
            >
              Submit
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      ; */}

      <VerifyOtpModal
        isOpen={verifyModalField}
        onClose={() => closeVerifyModal()}
        mobile={editedDetails.mobile}
        setOtp={setOtp}
        otp={otp}
        showToast={showToast}
        parentClose={onClose}
      />
      <DeleteAccountModal
        isOpen={isDeleteModal}
        onClose={onCloseDeleteModal}
      // email={editedDetails.email}
      />
    </>
  );
}

export default MyProfile;
