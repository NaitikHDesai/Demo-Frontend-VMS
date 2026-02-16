import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Text,
  Box,
  Flex,
  PinInput,
  PinInputField,
  useColorModeValue,
} from "@chakra-ui/react";
import { useEffect, useState, useRef } from "react";
import theme from "../../theme";
import { verifyMobileOtpForChangeMobile } from "../../actions/userActions";

const VerifyOtpModal = ({
  isOpen,
  onClose,
  mobile,
  otp,
  setOtp,
  showToast,
  parentClose,
}) => {
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );
  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );
  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = "0 8px 40px rgba(0, 0, 0, 0.3)";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lastSubmittedOtpRef = useRef(null); // Track last submitted OTP to prevent re-submission

  const handleMobileOtpSubmit = async () => {
    if (isSubmitting) return; // Prevent multiple submissions
    setIsSubmitting(true);
    if (!otp || !/^\d+$/.test(otp)) {
      showToast("Please enter a valid numeric OTP", "error", "invalid-otp");
      return;
    }

    try {
      const response = await verifyMobileOtpForChangeMobile(mobile, otp);
      showToast(
        response.message || "Mobile Number Updated Successfully",
        "success",
        "otp-success"
      );
      setOtp("");
      lastSubmittedOtpRef.current = null; // Reset ref on success
      onClose();
      parentClose();
    } catch (error) {
      showToast(
        error?.response?.data?.error || "OTP verification failed",
        "error",
        "otp-failed"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset ref when modal closes
  useEffect(() => {
    if (!isOpen) {
      lastSubmittedOtpRef.current = null;
    }
  }, [isOpen]);

  // Auto-submit when all 6 digits are entered
  useEffect(() => {
    if (otp && typeof otp === 'string') {
      // Reset ref if OTP is shorter than 6 (user is editing)
      if (otp.length < 6) {
        lastSubmittedOtpRef.current = null;
        return;
      }
      if (otp.length === 6 && isOpen && !isSubmitting && otp.match(/^\d{6}$/)) {
        // Only submit if this OTP hasn't been submitted before
        if (lastSubmittedOtpRef.current !== otp) {
          lastSubmittedOtpRef.current = otp;
          handleMobileOtpSubmit();
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp, isOpen, isSubmitting]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      isCentered
      closeOnOverlayClick={false}
    >
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        bg={modalBg}
        color={textColor}
        w={{ base: "90%", md: "90%", lg: "100%" }}
        maxW="456px"
        boxShadow={modalBoxShadow}
      >
        <ModalHeader textAlign="center" p={1} mt={3} fontSize="md">
          Verify Mobile Number
        </ModalHeader>

        <ModalBody textAlign="center">
          <Box mt={4} mb={2}>
            <Text
              fontSize="sm"
              textAlign="start"
              color={textColor}
              fontWeight="medium"
            >
              Enter the verification code sent to your mobile number:
            </Text>

            <Box
              mt={2}
              display="inline-block"    
            //   bg={useColorModeValue("gray.100", "gray.700")}
              px={3}
              py={1}
              borderRadius="md"
              fontWeight="bold"
              letterSpacing="wide"
              fontSize="md"
              color={textColor}
            >
              {/* {mobile ? `XXXXXXX${mobile.slice(-3)}` : ""} */}
              {mobile}
            </Box>
          </Box>

          <Flex justifyContent="space-between" mt={4}>
            <PinInput
              otp
              size="lg"
              type="number"
              onChange={setOtp}
              focusBorderColor={useColorModeValue(
                "custom.primary",
                "custom.darkModePrimary"
              )}
            >
              {Array.from({ length: 6 }, (_, index) => (
                <PinInputField key={index} borderColor="gray.300" />
              ))}
            </PinInput>
          </Flex>
        </ModalBody>

        <Box mt={5} borderBottomWidth="2px" borderColor={borderColor} />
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
            onClick={handleMobileOtpSubmit}
          >
            Submit
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default VerifyOtpModal;
