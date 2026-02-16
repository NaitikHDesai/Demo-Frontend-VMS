import React from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  useDisclosure,
  Text,
  useToast,
  useColorModeValue,
} from "@chakra-ui/react";
import { updateFirmwareReaction } from "../../actions/userActions";

function FirmwareUpdateNotificationModal({ isOpen, onClose }) {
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

  const handleAccept = async (value) => {
    console.log("Firmware update accepted");
    try {
      const response = await updateFirmwareReaction(value); // Assuming this is an API call
      // console.log("FirmwareUpfate,",response)
      if (response.success) {
        showToast(response.data, "success");
      } else {
        showToast(response.data, "error");
      }
    } catch (error) {
      console.error("Error while updating firmware reaction:", error);
    } finally {
      onClose(); // Close modal regardless of success or failure
    }
  };

  //   React.useEffect(() => {
  //     // Automatically open modal when component mounts
  //     onOpen();
  //   }, [onOpen]);

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size={"md"}>
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        boxShadow={modalBoxShadow}
        w={{ base: "90%", md: "90%", lg: "100%" }}
      >
        <ModalHeader>Update Available</ModalHeader>
        <ModalBody>
          <Text>
            A new firmware update is available.
            <br />
            <br />
            Please update the firmware in the camera by inserting the SD card
            into the camera.
          </Text>
        </ModalBody>
        <ModalFooter>
          <Button
            colorScheme="green"
            mr={3}
            onClick={() => handleAccept(true)}
            borderRadius={"8px"}
          >
            Understood
          </Button>
          <Button
            variant="ghost"
            onClick={() => handleAccept(false)}
            borderRadius={"8px"}
          >
            Cancel
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default FirmwareUpdateNotificationModal;
