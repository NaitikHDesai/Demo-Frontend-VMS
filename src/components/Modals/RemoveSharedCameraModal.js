import React from "react";
import { removeSharedCamera } from "../../actions/cameraActions";
import {
  Avatar,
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
import { Icon } from "@chakra-ui/icons";
import { CiCircleRemove } from "react-icons/ci";
import theme from "../../theme";
import { FaExclamation } from "react-icons/fa6";

function RemoveSharedCameraModal({
  isOpen,
  onClose,
  activeModal,
  fetchSharedCameras,
  setSelectedDeviceId,
  selectedDeviceId,
  selectedEmailId,
  closeModal,
}) {
  const toast = useToast();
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

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const email = localStorage.getItem("email");
  const handleRemoveSharedCamera = async () => {
    // console.log("he;llo", selectedEmailId);
    try {
      // Use emailId if it exists; otherwise, fallback to email
      const emailToUse = selectedEmailId || email;
      // // console.log("emailToUse", emailToUse);
      const response = await removeSharedCamera(emailToUse, selectedDeviceId);
      // // console.log("removeSharedCamera", response);

      fetchSharedCameras();
      setSelectedDeviceId(null);
      closeModal();

      toast({
        title: "Camera Access Removed Successfully",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error fetching cameras:", error);
    }
  };
  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );
  return (
    <Modal
      isOpen={isOpen && activeModal === "removeSharedAccess"}
      onClose={onClose}
      isCentered
      size={"lg"}
    >
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        borderRadius="8px" // Add border radius for rounded corners
        boxShadow={modalBoxShadow} // Add shadow for a floating effect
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
          Remove Camera Access
        </ModalHeader>
        <ModalBody>
          <Flex direction="column" align="center" justify="center">
            <Icon as={FaExclamation} color={closeColor} boxSize="55px" mb={4} />

            <Flex align="center">
              <Avatar
                size="sm"
                fontWeight={"extrabold"}
                name={selectedEmailId} // this makes Chakra auto use first letter capitalized
                bg={avatarBg} // or any color you like
                color={textColor}
                mr={2}
              />
              <Text mt="-1">
                {selectedEmailId || localStorage.getItem("email")}
              </Text>
            </Flex>

            <Text
              textAlign="center"
              color={useColorModeValue(
                theme.colors.custom.lightSecondaryText,
                theme.colors.custom.darkSecondaryText
              )}
              mt={4}
              fontSize="sm"
            >
              Are you sure you want to remove access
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
              onClick={handleRemoveSharedCamera}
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

export default RemoveSharedCameraModal;
