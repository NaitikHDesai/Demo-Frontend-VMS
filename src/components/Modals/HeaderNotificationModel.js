import React, { useEffect, useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Box,
  Text,
  VStack,
  HStack,
  Button,
  Icon,
  useColorModeValue,
  Image,
  Flex,
  CloseButton,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
} from "@chakra-ui/react";
import { CheckCircleIcon, WarningIcon, InfoIcon } from "@chakra-ui/icons";
import { FaExclamationTriangle } from "react-icons/fa";
import theme from "../../theme";
import { useAlert } from "../../context/AlertContext";
import { useNavigate } from "react-router-dom";
import NotificationList from "../NotificationList";
import HeaderNotificationDetailsModal from "./HeaderNotificationDetailModel";

const HeaderNotificationModel = ({ isOpen, onClose }) => {
  const { notifications, clearAlerts } = useAlert();
  const navigate = useNavigate();
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0); // 0=All, 1=Edge, 2=Cloud

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const buttonBG = useColorModeValue(
    theme.colors.custom.dashboardCardLight,
    theme.colors.custom.lightSecondaryText
  );
  const buttonColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const textColor = useColorModeValue(
    theme.colors.custom.lightModeText,
    theme.colors.custom.darkModeText
  );

  const bgColor = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const getNotificationIcon = (type) => {
    switch (type) {
      case "success":
        return <CheckCircleIcon color="green.500" boxSize={5} />;
      case "warning":
        return <WarningIcon color="orange.500" boxSize={5} />;
      case "error":
        return <Icon as={FaExclamationTriangle} color="red.500" boxSize={5} />;
      case "info":
        return <InfoIcon color="blue.500" boxSize={5} />;
      default:
        return <InfoIcon color="gray.500" boxSize={5} />;
    }
  };

  const handleClose = () => {
    clearAlerts(); // custom function to reset alerts
    onClose(); // close the modal
  };

  const openDetails = (notification) => {
    setSelectedNotification(notification);
    setIsDetailOpen(true);
  };

  const closeDetails = () => {
    setSelectedNotification(null);
    setIsDetailOpen(false);
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        size={{ base: "full", md: "full", lg: "sm" }}
        isCentered={{ base: true, lg: false }}
      >
        <ModalOverlay bg={modalOverlayBg} />

        <ModalContent
          position={{ base: "relative", lg: "fixed" }}
          top={{ base: "0", lg: "80px" }}
          right={{ base: "0", lg: "3.5%" }}
          h={{ base: "100vh", lg: "calc(100vh - 100px)" }}
          maxH={{ base: "100vh", lg: "75vh" }}
          m={0}
          boxShadow={modalBoxShadow}
          bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
          borderRadius={{ base: "0", lg: "8px" }}
          overflow="hidden"
          display="flex"
          flexDirection="column"
          css={{
            "&::-webkit-scrollbar": { display: "none" },
            "-ms-overflow-style": "none",
            "scrollbar-width": "none",
          }}
        >
          <Flex
            w="100%"
            position="relative"
            alignItems="center"
            justifyContent="space-between"
            // py={1}
            borderBottom={"2px solid"}
            borderColor={borderColor}
          >
            <ModalHeader
              fontSize="xl"
              fontWeight="extrabold"
              color={textColor}
              m={0} // remove default margin
              textAlign="center"
            >
              Notifications
            </ModalHeader>

            <ModalCloseButton
              position="absolute"
              right={2}
              top="50%"
              transform="translateY(-50%)"
              color={textColor}
            />
          </Flex>

          <ModalBody
            pb={6}
            overflowY="auto"
          // css={{
          //   "&::-webkit-scrollbar": { display: "none" },
          //   "-ms-overflow-style": "none",
          //   "scrollbar-width": "none",
          // }}
          >
            {/* {notifications.length === 0 ? (
              <Text fontSize="sm" color={textColor}>
                No notifications yet.
              </Text>
            ) : (
              notifications.map((data, index) => (
                <Box
                  key={index}
                  color={buttonColor}
                  p={4}
                  bg={buttonBG}
                  borderRadius="10px"
                  mb={2}
                >
                  <Flex justifyContent="space-between" alignItems="center">
                    <Text fontWeight="bold" fontSize="lg" color={textColor}>
                      {data.eventType || "Alert"}
                    </Text>
                  </Flex>

                  <Flex alignItems="center" mt={3}>
                    <Text
                      fontSize="12px"
                      fontWeight={400}
                      mr={2}
                      color={textColor}
                    >
                      {data.description}
                    </Text>
                    <Image
                      src={data.imageUrl}
                      alt="event-icon"
                      w="25%"
                      h="auto"
                      objectFit="contain"
                      draggable="false"
                      onContextMenu={(e) => e.preventDefault()}
                    />
                  </Flex>

                  <Button
                    size="xs"
                    color={buttonColor}
                    background={buttonBG}
                    variant="solid"
                    // onClick={() => {
                    //   handleClose();
                    //   navigate("/reports");
                    // }}
                    onClick={() => openDetails(data)}
                  >
                    Details
                  </Button>
                </Box>
              ))
            )} */}

            <Tabs
              variant="unstyled"
              onChange={(index) => setSelectedTab(index)} // track selected tab
            >
              <TabList justifyContent={"space-between"}>
                <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: secondaryTextColor,
                    fontSize: "sm",
                  }}
                  fontSize={"sm"}
                  fontWeight={"400"} width={'100%'}
                >
                  All
                </Tab>
                <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: secondaryTextColor,
                    fontSize: "sm",
                  }}
                  fontSize={"sm"}
                  fontWeight={"400"}
                  width={'100%'}
                >
                  Edge
                </Tab>

                <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: secondaryTextColor,
                    fontSize: "sm",

                  }}
                  fontSize={"sm"}
                  fontWeight={"400"}
                  width={'100%'}
                >
                  Cloud
                </Tab>
              </TabList>

              <TabPanels>
                <TabPanel p={0} pt={2}>
                  <NotificationList
                    notifications={notifications} // All → no filter
                    onSelect={openDetails}
                    handleClose={handleClose}
                  />
                </TabPanel>

                <TabPanel p={0} pt={2}>
                  <NotificationList
                    notifications={notifications.filter(
                      (n) => n.alertType === "edgeAi"
                    )}
                    onSelect={openDetails}
                    handleClose={handleClose}
                  />
                </TabPanel>

                <TabPanel p={0} pt={2}>
                  <NotificationList
                    notifications={notifications.filter(
                      (n) => n.alertType === "cloudAi"
                    )}
                    onSelect={openDetails}
                    handleClose={handleClose}
                  />
                </TabPanel>
              </TabPanels>
            </Tabs>
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* {selectedNotification && (
        <Modal
          isOpen={isDetailOpen}
          onClose={closeDetails}
          size="xl"
          isCentered
        >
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
              {selectedNotification.eventType}{" "}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4} align="stretch">
                <Image
                  src={selectedNotification.imageUrl}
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
                  <strong>Camera:</strong> {selectedNotification.cameraName}
                </Text>
                <Text>
                  <strong>Date & Time:</strong> {selectedNotification.time}
                </Text>
              </Flex>
            </ModalBody>
          </ModalContent>
        </Modal>
      )} */}
      <HeaderNotificationDetailsModal
        isOpen={isDetailOpen}
        onClose={closeDetails}
        notification={selectedNotification}
      />
    </>
  );
};

export default HeaderNotificationModel;
