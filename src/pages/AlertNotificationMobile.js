// AlertNotificationMobile.js
import React, { useEffect, useState } from "react";
import {
  Box,
  SimpleGrid,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  useColorModeValue,
} from "@chakra-ui/react";
import { useLocation } from "react-router-dom";
import MobileHeader from "../components/MobileHeader";
import { useAlert } from "../context/AlertContext";
import NotificationList from "../components/NotificationList";
import HeaderNotificationDetailsModal from "../components/Modals/HeaderNotificationDetailModel";

const AlertNotificationMobile = () => {
  const { notifications, clearAlerts } = useAlert();
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const location = useLocation();

  const openDetails = (notification) => {
    setSelectedNotification(notification);
    setIsDetailOpen(true);
  };

  const closeDetails = () => {
    setSelectedNotification(null);
    setIsDetailOpen(false);
  };

  // Clear alerts only when navigating away from /notification
  useEffect(() => {
    return () => {
      if (location.pathname === "/notification") {
        clearAlerts();
      }
    };
  }, [location.pathname]);

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  return (
    <Box p={3} maxW="1440px" mx="auto" mb={{ base: "20", md: "5" }}>
      <MobileHeader title="Notifications" />
      <Box
        display={{ base: "block", md: "block", lg: "none" }}
        mt={{ base: "12", md: "7" }}
        p={0}
      >
        <Tabs variant="unstyled">
          <TabList
            justifyContent={{ base: "space-between", md: "space-evenly" }}
          >
            <Tab
              _selected={{
                fontWeight: "bold",
                borderBottom: "4px solid",
                borderColor: secondaryTextColor,
                fontSize: "sm",
              }}
              fontSize="sm"
              fontWeight="400"
              width={'100%'}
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
              fontSize="sm"
              fontWeight="400"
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
              fontSize="sm"
              fontWeight="400"

              width={'100%'}
            >
              Cloud
            </Tab>
          </TabList>

          <TabPanels>
            {/* All Alerts */}
            <TabPanel p={0} pt={4}>
              <NotificationList
                notifications={notifications}
                onSelect={openDetails}
              />
            </TabPanel>

            {/* Edge Alerts */}
            <TabPanel p={0} pt={4}>
              <NotificationList
                notifications={notifications.filter(
                  (n) => n.alertType === "edgeAi"
                )}
                onSelect={openDetails}
              />
            </TabPanel>

            {/* Cloud Alerts */}
            <TabPanel p={0} pt={4}>
              <NotificationList
                notifications={notifications.filter(
                  (n) => n.alertType === "cloudAi"
                )}
                onSelect={openDetails}
              />
            </TabPanel>
          </TabPanels>
        </Tabs>

        {/* <SimpleGrid
          columns={{ base: 1, sm: 2, md: 2 }}
          spacing={2}
          mt={{ base: "12", md: "15", lg: "0" }}
        >
          <NotificationList
            notifications={notifications}
            onSelect={openDetails}
          />
        </SimpleGrid> */}
        <HeaderNotificationDetailsModal
          isOpen={isDetailOpen}
          onClose={closeDetails}
          notification={selectedNotification}
        />
      </Box>
    </Box>
  );
};

export default AlertNotificationMobile;
