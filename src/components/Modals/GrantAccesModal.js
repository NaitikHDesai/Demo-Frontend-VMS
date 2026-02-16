import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import React, { useState } from "react";
import theme from "../../theme";
import { shareCamera } from "../../actions/cameraActions";

function GrantAccesModal({
  isOpen,
  onClose,
  activeModal,
  selectedDeviceId,
  selectedCameraName,
  setSelectedDeviceId,
  fetchAllCameras,
  closeModal,
  setCameras
}) {
  const toast = useToast();
  const [shareEmail, setShareEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState(false);
  const sharedBy = localStorage.getItem("name");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleEmailChange = (e) => {
    const email = e.target.value;
    setShareEmail(email);
    setIsEmailValid(validateEmail(email));
  };

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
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

  const handleShareCamera = async () => {
    // Update the camera in the cameras array
    try {
      const response = await shareCamera(selectedDeviceId, shareEmail, selectedCameraName, sharedBy);
      closeModal();
      setSelectedDeviceId(null);
      setShareEmail(null);
      setCameras([]);
      fetchAllCameras();
      toast({
        title: response.message,
        status: "success",
        duration: 1500,
        isClosable: true,
      });
    } catch (error) {
      // console.error("Error updating camera:", error.response.data.message);
      const toastId = "share error";
      if (!toast.isActive(toastId)) {
        toast({
          title: error.response.data.message,
          id: toastId,
          status: "error",
          duration: 1500,
          isClosable: true,
        });
      }
    }
  };
  return (
    <Modal
      onClose={onClose}
      isOpen={isOpen && activeModal === "Share Camera"}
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
        w={{ base: "90%", md: "100%", lg: "100%" }}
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
          Sharing Access Right
        </ModalHeader>
        <ModalBody pb={6} textAlign="center">
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            width="100%"
            //   padding="10px"
            p={1}
          >
            <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
              <FormLabel
                htmlFor="device-name"
                textAlign="start"
                fontSize="sm"
                color={textColor}
                fontWeight={"bold"}
              >
                Device Name:
              </FormLabel>
              <Input
                id="device-name"
                placeholder="Device Name"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                borderColor={secondaryTextColor}
                borderRadius="10px"
                px={4}
                value={selectedCameraName}
                disabled
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                  borderColor: focusColor, // keep border unchanged
                }}
              />
            </FormControl>

            {/* Email of User */}
            <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
              <FormLabel
                htmlFor="device-name"
                textAlign="start"
                color={textColor}
                fontSize="sm"
                fontWeight={"bold"}
              >
                Email Id:
              </FormLabel>
              <Input
                id="device-name"
                placeholder="xyz@abc.com"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                borderColor="gray"
                borderRadius="10px"
                px={4}
                type="email"
                required
                onChange={handleEmailChange}
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                  borderColor: focusColor, // keep border unchanged
                }}
              />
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
              onClick={closeModal}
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
              onClick={() => handleShareCamera()}
              isDisabled={!isEmailValid}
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
              Share Access
            </Button>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default GrantAccesModal;
