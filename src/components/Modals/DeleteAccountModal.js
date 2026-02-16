import React, { useState } from "react";
import {
  Button,
  Input,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Text,
  VStack,
  useBreakpointValue,
  useColorModeValue,
  Box,
  useToast,
  InputRightElement,
  IconButton,
  InputGroup,
  Flex,
  Icon,
} from "@chakra-ui/react";
import { deleteAccount, logoutFromAllDevices } from "../../actions/userActions";
import { useNavigate } from "react-router-dom";
import theme from "../../theme";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { RiDeleteBinLine } from "react-icons/ri";

function DeleteAccountModal({ isOpen, onClose }) {
  const [inputEmail, setInputEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const toast = useToast();

  const isMobile = useBreakpointValue({ base: true, md: true, lg: false });
  const [showPassword, setShowPassword] = useState(false);

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const avatarBg = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const handleDelete = async () => {
    // console.log(inputEmail, password);
    try {
      const response = await deleteAccount(inputEmail, password);

      // console.log(response);

      // Check if the response was successful
      if (response.success) {
        await logoutFromAllDevices();
        toast({
          // title: "Account Deletion Scheduled",
          description:
            response.message || "Your account will be deleted in 24 hours.",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
        navigate("/login");
      } else {
        toast({
          // title: "Error",
          description: response.message || "Something went wrong.",
          status: "error",
          duration: 1500,
          isClosable: true,
        });
      }
    } catch (error) {
      console.log(error);

      let errorMessage =
        "An unexpected error occurred. Please try again later.";

      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        errorMessage = error.response.data.message;
      }

      toast({
        title: "Error",
        description: errorMessage,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }

    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size={"lg"}>
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        borderRadius="xl"
        boxShadow={modalBoxShadow}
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
          p={1}
          mt={3}
          fontSize={"md"}
          fontWeight="bold"
          color={useColorModeValue("black", "white")}
        >
          Deleting Account
        </ModalHeader>
        {/* <ModalCloseButton /> */}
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
              mb={4}
              color={secondaryTextColor}
              fontSize={"sm"}
              w={{ base: "85%", md: "70%", lg: "70%" }}
            >
              Deleting your account will remove all of the information from our
              database. this cannot be undone.
            </Text>
          </Flex>
          <VStack spacing={4}>
            <Box w={{ base: "85%", md: "70%", lg: "70%" }}>
              <Text fontSize="sm" fontWeight="medium" mb={1}>
                Email
              </Text>
              <Input
                placeholder="Enter your email"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
                borderColor={borderColor}
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                  borderColor: focusColor, // keep border unchanged
                }}
              />
            </Box>

            <Box w={{ base: "85%", md: "70%", lg: "70%" }}>
              <Text fontSize="sm" fontWeight="medium" mb={1}>
                Password
              </Text>
              <InputGroup mb={1}>
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  _placeholder={{
                    color: secondaryTextColor,
                    fontSize: "15px",
                  }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  borderColor={borderColor}
                  _focus={{
                    borderColor: focusColor,
                    boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                  }}
                  _hover={{
                    boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                    borderColor: focusColor, // keep border unchanged
                  }}
                />
                <InputRightElement>
                  <IconButton
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    icon={showPassword ? <ViewIcon /> : <ViewOffIcon />}
                    onClick={() => setShowPassword(!showPassword)}
                    size="lg"
                    variant="plain"
                  />
                </InputRightElement>
              </InputGroup>
            </Box>
          </VStack>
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
              onClick={handleDelete}
              isDisabled={inputEmail === "" || password === ""}
              borderRadius={"8px"}
            >
              Delete Account
            </Button>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default DeleteAccountModal;
