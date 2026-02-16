import React from "react";
import {
  Box,
  Button,
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
  useDisclosure,
  useToast,
  Span,
  ModalCloseButton,
  Heading,
  ModalBody,
  Flex,
  Icon,
} from "@chakra-ui/react";
import { resendOtp } from "../../actions/userActions";
import theme from "../../theme";
import { FaExclamation } from "react-icons/fa6";

const VerifyUserModal = ({
  isOpen,
  onClose,
  sendLoader,
  handleResendAndNavigate,
}) => {
  const toast = useToast();
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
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

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} isCentered size={"lg"}>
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
          {/* Heading */}
          <ModalHeader
            textAlign={"center"}
            p={1}
            fontSize={"md"}
            mt={3}
            color={textColor}
          >
            Account Verification Required
          </ModalHeader>

          {/* Message */}
          <ModalBody textAlign="center">
            <Flex
              direction="column"
              justifyContent={"center"}
              alignItems={"center"}
            >
              <Icon
                mt={2}
                as={FaExclamation}
                color={closeColor}
                boxSize="55px"
                mb={4}
              />
              <Text fontSize="sm" color={secondaryTextColor} mt={4}>
                Email already registered but not verified. <br />
                Please verify to activate your account.
              </Text>
            </Flex>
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
                fontWeight="normal"
                isLoading={sendLoader}
                loadingText="Sending..."
                w="144px"
                h={"34px"}
                _hover={{
                  backgroundColor: useColorModeValue(
                    "custom.darkModePrimary",
                    "custom.primary"
                  ),
                  color: useColorModeValue(
                    "custom.darkModeText",
                    "custom.lightModeText"
                  ),
                }}
                background={useColorModeValue(
                  "custom.primary",
                  "custom.darkModePrimary"
                )}
                color={textColor}
                borderRadius={"8px"}
                onClick={handleResendAndNavigate}
              >
                Send OTP
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default VerifyUserModal;
