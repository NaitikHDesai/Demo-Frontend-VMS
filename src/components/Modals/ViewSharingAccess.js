import {
  Avatar,
  Box,
  Button,
  Divider,
  Flex,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import React, { useState } from "react";
import theme from "../../theme";
import {
  getSharedCamera,
  getSharedEmails,
  removeSharedCamera,
} from "../../actions/cameraActions";
import { CiCircleRemove } from "react-icons/ci";
import { Icon } from "@chakra-ui/icons";
import RemoveSharedCameraModal from "./RemoveSharedCameraModal";

function ViewSharingAccess({
  isModalOpen,
  activeModal,
  setActiveModal,
  closeModal,
  selectedDeviceId,
  sharedEmails,
  setSelectedDeviceId,
  openRemoveAdminShareModal,
}) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedEmailId, setSelectedEmailId] = useState(null);

  const [sharedCameras, setSharedCameras] = useState([]);

  const [totalSharedCameras, setTotalSharedCameras] = useState(0);

  const [isLoading, setIsLoading] = useState(true); // Loading state
  const email = localStorage.getItem("email");

  const toast = useToast();
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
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

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const fetchSharedCameras = async () => {
    try {
      const response = await getSharedCamera();
      // // console.log("getSharedCameras", response);
      setSharedCameras(response.data || []);
      setTotalSharedCameras(response.total || 0);
    } catch (error) {
      console.error("Error fetching cameras:", error);
    } finally {
      setIsLoading(false); // Stop loading when data is fetched
    }
  };

  const handleRemoveSharedCamera = async () => {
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

  return (
    <>
      <Modal
        onClose={closeModal}
        isOpen={isModalOpen && activeModal === "Share Access"}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          boxShadow={modalBoxShadow}
          bg={useColorModeValue(
            theme.colors.custom.lightModeBg,
            theme.colors.custom.darkModeBg
          )}
          color={textColor}
          w={{ base: "90%", md: "100%", lg: "100%" }}
          maxW="656px"
        >
          <ModalHeader
            textAlign={"center"}
            p={1}
            mt={3}
            fontSize={"md"}
            color={textColor}
          >
            Edit Sharing Access Right
          </ModalHeader>
          <ModalBody pb={6} textAlign="center">
            {sharedEmails.length === 0 ? (
              <Text>Seems you've not shared cameras yet...</Text>
            ) : (
              sharedEmails.map((email, index) => (
                <Flex
                  key={index}
                  alignItems="center"
                  justifyContent="space-between"
                  mb={2}
                  fontSize={"sm"}
                >
                  <Flex align="center">
                    <Avatar
                      size="sm"
                      fontWeight={"extrabold"}
                      name={email} // this makes Chakra auto use first letter capitalized
                      bg={avatarBg} // or any color you like
                      color={textColor}
                      mr={2}
                    />
                    <Text mt={-1}>{email}</Text>
                  </Flex>
                  <Button
                    color={closeColor}
                    variant={"unstyled"}
                    fontSize={"sm"}
                    fontWeight={"400"}
                    onClick={() => {
                      openRemoveAdminShareModal(
                        "removeSharedAccess",
                        selectedDeviceId,
                        email
                      );
                    }}
                  >
                    Remove Access
                  </Button>
                </Flex>
              ))
            )}
          </ModalBody>

          <Box
            mt={8}
            borderBottomWidth="2px"
            borderBottomStyle="solid"
            borderColor={borderColor}
          />

          <ModalFooter
            marginRight={"10px"}
            justifyContent={"space-evenly"}
            p={0}
            mt={3}
            mb={3}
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
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default ViewSharingAccess;
