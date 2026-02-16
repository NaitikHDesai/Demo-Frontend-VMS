import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  Box,
  Flex,
  Heading,
  Text,
  Input,
  Button,
  Image,
  useColorModeValue,
  InputGroup,
  InputRightElement,
  IconButton,
  useToast,
  FormControl,
  FormLabel,
  ModalFooter,
} from "@chakra-ui/react";
import theme from "../../theme";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  logoutFromAllDevices,
  updatePassword,
} from "../../actions/userActions";

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const toast = useToast();
  const navigate = useNavigate();
  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const handleChangePassword = async () => {
    try {
      const response = await updatePassword(
        oldPassword,
        newPassword,
        confirmPassword
      );

      // Check if the password update was successful
      if (response.success === true) {
        // console.log("Password updated successfully");

        // Toast notification
        toast({
          description: "Password updated successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });

        // Log the user out and navigate to the login page
        await logoutFromAllDevices();
        navigate("/login");
      } else {
        throw new Error(response.message); // Handle failure based on returned message
      }
    } catch (error) {
      console.error("Error during password change:", error.message);
      const errorMessage = error?.message || "An unexpected error occurred";
      toast({
        description: errorMessage,
        status: "error",
        duration: 1500,
        isClosable: true,
      });
    }
  };

  const handleModalClose = () => {
    // Reset all fields and states when modal is closed
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    onClose();
  };
  return (
    <Modal isOpen={isOpen} onClose={handleModalClose} size="lg" isCentered>
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        borderRadius="8px" // Add border radius for rounded corners
        boxShadow={modalBoxShadow} // Add shadow for a floating effect
        w={{ base: "90%", md: "100%", lg: "100%" }}
        bg={modalBg}
        color={textColor}
        maxW="656px"
      >
        <ModalHeader
          textAlign="center"
          p={1}
          mt={2}
          fontSize={"md"}
          fontWeight="bold"
          color={useColorModeValue("black", "white")}
        >
          Change Password
        </ModalHeader>
        {/* <ModalCloseButton /> */}

        <ModalBody direction="column" align="center" justify="center">
          <Text
            fontSize="sm"
            color={secondaryTextColor}
            w={{ sm: "90%", md: "90%", lg: "80%" }}
          >
            Make sure it's at least 8 characters including a number and a
            lowercase letter and special character.
          </Text>
          <Flex
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            width="100%"
            //   padding="10px"
            p={1}
          >
            <form autoComplete="off">
              <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                <FormLabel
                  htmlFor="current-pwd"
                  textAlign="start"
                  color={textColor}
                  fontWeight={"bold"}
                  fontSize={"sm"}
                >
                  Current Password
                </FormLabel>
                <InputGroup mb={1}>
                  <Input
                    id="old-pwd"
                    name="old-pwd"
                    autoComplete="off" // ✅ turn off autocomplete// ✅ correct hint for existing password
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
                    type={showOldPassword ? "text" : "password"}
                    placeholder="Enter current password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    borderColor={secondaryTextColor}
                  />
                  <InputRightElement>
                    <IconButton
                      aria-label={
                        showOldPassword ? "Hide password" : "Show password"
                      }
                      icon={showOldPassword ? <ViewIcon /> : <ViewOffIcon />}
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      size="lg"
                      variant="plain"
                      tabIndex={-1}
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                <FormLabel
                  htmlFor="new-password"
                  textAlign="start"
                  color={textColor}
                  fontWeight={"bold"}
                  fontSize={"sm"}
                >
                  New Password
                </FormLabel>
                <InputGroup mb={1}>
                  <Input
                    id="new-password"
                    name="new-password"
                    autoComplete="off" // ✅ turn off autocomplete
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
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    borderColor={secondaryTextColor}
                  />
                  <InputRightElement>
                    <IconButton
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                      icon={showNewPassword ? <ViewIcon /> : <ViewOffIcon />}
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      size="lg"
                      variant="plain"
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                <FormLabel
                  htmlFor="device-id"
                  textAlign="start"
                  color={textColor}
                  fontWeight={"bold"}
                  fontSize={"sm"}
                >
                  Re-enter Password
                </FormLabel>
                <InputGroup mb={1}>
                  <Input
                    id="confirm-password"
                    name="confirm-password"
                    autoComplete="off" // ✅ turn off autocomplete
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
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    borderColor={secondaryTextColor}
                  />
                  <InputRightElement>
                    <IconButton
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      icon={
                        showConfirmPassword ? <ViewIcon /> : <ViewOffIcon />
                      }
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      size="lg"
                      variant="plain"
                    />
                  </InputRightElement>
                </InputGroup>
                <Text
                  fontSize="sm"
                  color={secondaryTextColor}
                  textAlign={"start"}
                >
                  Both passwords must match.
                </Text>
              </FormControl>
            </form>
          </Flex>
        </ModalBody>

        <Box
          mt={6}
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
              onClick={handleModalClose}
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
              onClick={() => handleChangePassword()}
              w="144px"
              h={"34px"}
              background={useColorModeValue(
                theme.colors.custom.primary,
                theme.colors.custom.darkModePrimary
              )}
              color={textColor}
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
              borderRadius={"8px"}
            >
              Save
            </Button>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ChangePasswordModal;
