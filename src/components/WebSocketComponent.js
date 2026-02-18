import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  CloseButton,
  Flex,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
  useDisclosure,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { io } from "socket.io-client";
import theme from "../theme";
import { useNavigate } from "react-router-dom";
import { useAlert } from "../context/AlertContext";

const WebSocketComponent = () => {
  const email = localStorage.getItem("email"); // Get the logged-in user's email
  // const socketURL = `wss://alert.arcisai.io:5082`; // WebSocket URL
  const socketURL = process.env.REACT_APP_SOCKET_URL;
  const toast = useToast();
  const navigate = useNavigate();
  const isMobile = () => window.innerWidth < 992;
  // const { incrementAlertCount } = useAlert();
  const { addNotification } = useAlert();

  const buttonBG = useColorModeValue(
    theme.colors.custom.primary,
    theme.colors.custom.darkModePrimary,
  );

  const toastBg = useColorModeValue(
    theme.colors.custom.dashboardCardLight,
    theme.colors.custom.lightSecondaryText,
  );

  const buttonColor = useColorModeValue(
    theme.colors.custom.lightModeText,
    theme.colors.custom.darkModeText,
  );

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [alertData, setAlertData] = useState(null);
  const offlineImage = useColorModeValue(
    "/images/offline-alert-light.png",
    "/images/offline-alert-dark.png",
  );

  const formatEventType = (eventType, deviceSN, timeStamp) => {
    const formattedTime = new Date(timeStamp).toLocaleString();
    switch (eventType) {
      case "Human Detection":
        return `Alert! A person has been detected near ${deviceSN} at ${formattedTime}.`;
      case "Face Detection":
        return `Face Identified! A face was detected by ${deviceSN} at ${formattedTime}.`;
      case "LineCross Detection":
        return `Security Alert! Someone has crossed the virtual boundary set on ${deviceSN} at ${formattedTime}.`;
      case "REGIONENTER":
        return `Entry Alert! A subject has entered a monitored region on ${deviceSN} at ${formattedTime}.`;
      case "REGIONEXIT":
        return `Exit Alert! A subject has left a monitored region on ${deviceSN} at ${formattedTime}.`;
      case "OBJREMOVE":
        return `Missing Object Alert! An object has disappeared from the monitored area on ${deviceSN} at ${formattedTime}.`;
      case "Motion Detection":
        return `Motion Detected! Unexpected movement detected by ${deviceSN} at ${formattedTime}.`;
      case "UNATTENDED":
        return `Unattended Object Alert! A new object has appeared in a restricted area on ${deviceSN} at ${formattedTime}.`;
      case "Offline":
        return `Your camera ${deviceSN} went offline at ${formattedTime}.`;
      default:
        return `Alert received from ${deviceSN} at ${formattedTime}.`;
    }
  };

  useEffect(() => {
    if (!email) {
      // console.error("Email not found in localStorage");
      return;
    }

    const socket = io(socketURL, {
      transports: ["websocket"], // Use WebSocket transport
      reconnection: true, // Enable reconnection
      reconnectionAttempts: 10, // Retry 10 times before giving up
      reconnectionDelay: 3000, // Initial delay between attempts (3 seconds)
      reconnectionDelayMax: 5000, // Maximum delay between attempts (5 seconds)
    });


    socket.on("connect", () => {
      // console.log("Socket.IO connection established");
    });
    socket.on("alert", (data) => {
      // incrementAlertCount(); // 🔴 increments real-time alert count

      // console.log("Received Socket.IO message:", data);
      // Check if the alert matches the logged-in user's email
      if (data.email === email) {
        // Format the alert data
        const deviceSN = data.cameraname || "N/A";
        const timeStamp = data.timeStamp || "N/A";
        const image = data.imageUrl
          ? `https://alert.arcisai.io${data.imageUrl}`
          : "N/A";

        const alertType = data.alerType || "N/A";
        const eventType = formatEventType(data.eventType, deviceSN, timeStamp);
        // Trigger a toast notification
        const alertInfo = {
          cameraName: deviceSN,
          time: timeStamp,
          eventType: data.eventType,
          image,
          alertType,
        };

        {
          data.eventType === "Offline"
            ? toast({
                title: "AI Alert",
                status: "info",
                duration: 3500,
                isClosable: true,
                position: isMobile() ? "top-center" : "top-right",

                render: ({ onClose }) => (
                  <>
                    <Box
                      color={buttonColor}
                      pl={4}
                      pr={4}
                      pb={4}
                      pt={3}
                      w={"100%"}
                      maxW={"300px"}
                      h="auto"
                      // maxH={'90vh'}
                      bg={toastBg}
                      borderRadius="10px"
                      boxShadow="lg"
                      transition="all 0.3s ease"
                      _hover={{ boxShadow: "xl" }} // Adds a hover effect for interaction
                    >
                      <Flex justifyContent="space-between" alignItems="center">
                        <Text
                          fontWeight="bold"
                          fontSize="lg"
                          color={buttonColor}
                        >
                          {data.eventType}
                        </Text>
                        <CloseButton onClick={onClose} size={"sm"} />
                      </Flex>

                      <Flex alignItems="center" mt={2} mb={2}>
                        <Text
                          fontSize={"12px"}
                          fontWeight={400}
                          lineHeight={"normal"}
                          mr={2}
                          color={buttonColor}
                        >
                          {eventType}
                        </Text>
                        <Image
                          src={offlineImage}
                          alt="event-icon"
                          w={"20%"}
                          h={"auto"}
                          objectFit="contain" // Ensures the image fits well inside its container
                        />
                      </Flex>

                      {/* <Button
                      size="xs"
                      color={buttonColor}
                      onClick={() => {
                        setAlertData(alertInfo);
                        onOpen(); // open modal
                        // onClose(); // close toast
                      }}
                      background={buttonBG}
                      variant={"solid"}
                      w="30%" // Makes the button span the full width
                      mt={3}
                    >
                      Details
                    </Button> */}
                    </Box>
                  </>
                ),
              })
            : addNotification({
                id: timeStamp,
                type: "info",
                eventType: data.eventType || "Alert",
                cameraName: data.cameraname || "Unknown camera",
                time: timeStamp,
                description: formatEventType(
                  data.eventType,
                  data.cameraname || "N/A",
                  timeStamp,
                ),
                imageUrl: data.imageUrl
                  ? `https://alert.arcisai.io${data.imageUrl}`
                  : "N/A",
                alertType: data.alertType || "N/A",
                // rawData: data // Optional: store full raw data from socket if needed
              });
        }
      }
    });

    socket.on("disconnect", (reason) => {
      console.warn("Socket.IO connection closed:", reason);
      if (reason === "io server disconnect") {
        // The server explicitly disconnected the client, reconnect manually
        socket.connect();
      }
    });
    socket.on("connect_error", (error) => {
      console.error("Socket.IO connection error:", error);
    });

    // 🔥 Listen for logout trigger
    window.addEventListener("disconnectSocket", () => {
      socket.disconnect();
      socket.io.opts.reconnection = false;
      // console.log("Socket disconnected as user logged out");
    });

    // Cleanup WebSocket connection on component unmount
    return () => {
      socket.disconnect();
      window.removeEventListener("disconnectSocket", () => {});
    };
  }, [email, socketURL, toast]);

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)",
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)",
  );

  return (
    <>
      {alertData && (
        <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
          <ModalOverlay bg={modalOverlayBg} />
          <ModalContent
            w={{ base: "90%", md: "90%", lg: "100%" }}
            borderRadius={"2xl"}
            boxShadow={modalBoxShadow}
          >
            <ModalHeader
              fontSize={{ base: "lg", md: "2xl" }}
              fontWeight={"bold"}
            >
              {alertData.eventType}{" "}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4} align="stretch">
                <Image
                  src={alertData.image}
                  alt="Detailed Event"
                  w="100%"
                  maxH="400px"
                  objectFit="contain"
                  borderRadius="lg"
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                />
              </VStack>
              <Flex flexDirection="column" gap={3} mt={2}>
                <Text>
                  <strong>Camera:</strong> {alertData.cameraName}
                </Text>
                <Text>
                  <strong>Date & Time:</strong> {alertData.time}
                </Text>
              </Flex>
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
    </>
  );
};

export default WebSocketComponent;
