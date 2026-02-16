import { Icon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Flex,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import React from "react";
import { CiCircleRemove } from "react-icons/ci";
import theme from "../../theme";
import { removeUserCamera } from "../../actions/cameraActions";
import { FaExclamation } from "react-icons/fa6";

function RemoveUserCamera({
  isOpen,
  onClose,
  activeModal,
  fetchAllCameras,
  selectedDeviceId,
  closeModal,
  setCameras,
}) {
  const toast = useToast();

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

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const handleRemoveCamera = async () => {
    try {
      const response = await removeUserCamera(selectedDeviceId);
      toast({
        description: "Camera Removed Successfully",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
      setCameras([]);
      fetchAllCameras(1);
      closeModal();
    } catch (error) {
      console.error("Error removing camera:", error);
      toast({
        description: error.message || "Something went wrong",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen && activeModal === "removeUserCamera"}
      onClose={onClose}
      isCentered
      size={"lg"}
    >
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        borderRadius="8px" // Add border radius for rounded corners
        boxShadow={modalBoxShadow}
        // boxShadow="lg"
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
          mt={2}
          fontSize={"md"}
          fontWeight="bold"
          color={useColorModeValue("black", "white")}
        >
          Remove Camera
        </ModalHeader>
        <ModalBody>
          <Flex direction="column" align="center" justify="center" mt={4}>
            <Icon as={FaExclamation} color={closeColor} boxSize="55px" mb={4} />
            <Text
              textAlign="center"
              mt={3}
              fontSize="sm"
              color={useColorModeValue("orange.600", "orange.300")}
            >
              Note: This will also remove the camera <br /> from any assigned
              groups.
            </Text>

            <Text
              textAlign="center"
              color={useColorModeValue(
                theme.colors.custom.lightSecondaryText,
                theme.colors.custom.darkSecondaryText
              )}
              fontSize="sm"
              mt={4}
            >
              Are you sure you want to remove camera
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
              whiteSpace="normal" // allows wrapping only if needed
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
              whiteSpace="normal"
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
              onClick={handleRemoveCamera}
              borderRadius={"8px"}
            >
              Yes, sure
            </Button>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default RemoveUserCamera;
