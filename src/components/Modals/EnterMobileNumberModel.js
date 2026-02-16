import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Text,
  Box,
  useToast,
  useColorModeValue,
} from "@chakra-ui/react";
import { useState } from "react";
import theme from "../../theme";
import { sendVerificationForUpdateMobile } from "../../actions/userActions";
import VerifyOtpModal from "./VerifyOtpModel";

const EnterMobileNumberModal = ({ isOpen, onClose }) => {
  const [mobile, setMobile] = useState("");
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const toast = useToast();

  const showToast = (msg, status, id) => {
    if (!toast.isActive(id)) {
      toast({
        id,
        description: msg,
        status,
        duration: 1500,
        position: "bottom-center",
        isClosable: true,
      });
    }
  };

  const textColor = useColorModeValue("custom.lightModeText", "custom.darkModeText");
  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );
  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );
  const focusColor = useColorModeValue("#4E5258", "#A3AEBD");
  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const redColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = "0 8px 40px rgba(0, 0, 0, 0.3)";

  const handleVerifyClick = async () => {
    if (!/^\d{10}$/.test(mobile)) {
      showToast("Enter a valid 10-digit mobile number", "error", "invalid-mobile");
      return;
    }

    try {
      const response = await sendVerificationForUpdateMobile(mobile);
      showToast(response.data || "OTP sent successfully!", "success", "otp-sent");
      setVerifyModalOpen(true);
    } catch (error) {
      showToast("Failed to send OTP", "error", "otp-error");
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} isCentered closeOnOverlayClick={false} closeOnEsc={false}>
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          bg={modalBg}
          color={textColor}
          w={{ base: "90%", md: "90%", lg: "100%" }}
          maxW="456px"
          boxShadow={modalBoxShadow}
        >
          <ModalHeader textAlign="center" p={1} mt={3} fontSize="md">
            Enter Mobile Number
          </ModalHeader>

          <ModalBody textAlign="center">
            <Text fontSize="sm" textAlign="start" color={textColor} fontWeight="bold">
              Mobile Number
            </Text>
            <Input
              mt={3}
              type="tel"
              placeholder="Enter your mobile number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              _placeholder={{ color: secondaryTextColor, fontSize: "15px" }}
              _focus={{
                borderColor: focusColor,
                boxShadow: `0 0 0 0.7px ${focusColor}`,
              }}
              _hover={{
                boxShadow: `0 0 0 0.7px ${focusColor}`,
                borderColor: focusColor,
              }}
              borderColor={secondaryTextColor}
              borderRadius="8px"
            />
            <Text
              fontSize="sm"
              mt={4}
              textAlign="start"
              color={redColor}
              width={{ base: "95%", md: "100%" }}
            >
              <b>Note:</b> Please ensure your mobile number is active and can receive SMS.
            </Text>
          </ModalBody>

          <Box mt={10} borderBottomWidth="2px" borderColor={borderColor} />
          <ModalFooter flexDir="column" alignItems="center" p={0} mt={3} mb={3}>
            <Button
              fontWeight="normal"
              bg={useColorModeValue(
                theme.colors.custom.primary,
                theme.colors.custom.darkModePrimary
              )}
              color={textColor}
              _hover={{
                bg: useColorModeValue(
                  theme.colors.custom.darkSecondaryText,
                  theme.colors.custom.lightSecondaryText
                ),
                color: useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                ),
              }}
              onClick={handleVerifyClick}
            >
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* OTP Verification Modal */}
      <VerifyOtpModal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        mobile={mobile}
        setOtp={setOtp}
        otp={otp}
        showToast={showToast}
        parentClose={onClose}
      />
    </>
  );
};

export default EnterMobileNumberModal;
