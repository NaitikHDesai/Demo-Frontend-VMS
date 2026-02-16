// src/components/HeaderNotificationDetailsModal.js
import React from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  VStack,
  Text,
  Image,
  Flex,
  useColorModeValue,
} from "@chakra-ui/react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";

const HeaderNotificationDetailsModal = ({ isOpen, onClose, notification }) => {

  const offlineImage = useColorModeValue("/images/offline-alert-light.png", "/images/offline-alert-dark.png")

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const modalBg = useColorModeValue(
    "custom.lightModeBg",
    "custom.darkModeBg"
  )

  if (!notification) return null; // nothing selected, nothing to render

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={"md"} isCentered>
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        bg={modalBg}
        color={textColor}
        w={{ base: "90%", md: "90%", lg: "100%" }}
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
          {notification.eventType}
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <TransformWrapper>
            <TransformComponent>
              <VStack spacing={4} align="stretch">
                <Image
                  src={notification.eventType === "Offline"
                    ? offlineImage
                    : notification.imageUrl}
                  alt="Detailed Event"
                  w="100%"
                  maxH="400px"
                  objectFit="contain"
                  borderRadius="lg"
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                />
              </VStack>
            </TransformComponent>
          </TransformWrapper>
          <Flex flexDirection={{ base: "column", md: "row" }} mt={2} mb={3} gap={{ base: 0, md: 4 }}>
            <Text>
              <strong>Camera:</strong> {notification.cameraName}
            </Text>
            <Text>
              <strong>Date & Time:</strong> {notification.time}
            </Text>
          </Flex>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default HeaderNotificationDetailsModal;
