// components/NotificationList.js

import React from "react";
import {
  Box,
  Button,
  Flex,
  Image,
  SimpleGrid,
  Text,
  Tooltip,
  useColorModeValue,
} from "@chakra-ui/react";
import theme from "../theme";
import { IoIosArrowForward } from "react-icons/io";

const NotificationList = ({ notifications, onSelect }) => {

  const offlineImage = useColorModeValue("/images/offline-alert-light.png", "/images/offline-alert-dark.png")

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

  const gridBorderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const redColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  if (notifications.length === 0) {
    return (
      <Box
        w="100%"
        py={6}
        px={4}
        textAlign="center"
        border="1px dashed"
        borderColor={gridBorderColor}
        borderRadius="lg"
        bg={buttonBG}
        mt={2}
      >
        <Text fontSize="sm" color={textColor} fontWeight="medium">
          No new Notifications right now.
        </Text>
      </Box>
    );
  }

  return (
    <SimpleGrid columns={{ base: 1, sm: 2, md: 2, lg: 1 }} spacing={3} mt={2}>
      {notifications.map((data, index) => {
        const isOffline = data.eventType === "Offline";
        const offlineTooltip = "Not available for Offline Alerts";

        return (
          <Box
            key={index}
            color={buttonColor}
            // p={4}
            pt={4}
            pb={2}
            px={4}
            bg={buttonBG}
            borderRadius="8px"
          // mb={2}
          >
            <Flex justifyContent="space-between" alignItems="center">
              <Text fontWeight="bold" fontSize="lg" color={textColor}>
                {data.eventType || "Alert"}
              </Text>
            </Flex>

            <Flex alignItems="center" mt={2}>
              <Text fontSize="12px" fontWeight={400} mr={2} color={redColor}>
                {data.description}
              </Text>
              <Image
                src={isOffline ? offlineImage : data.imageUrl}
                alt="event-icon"
                w={isOffline ? "20%" : "30%"}
                h="auto"
                objectFit="contain"
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
                loading="lazy"
              />
            </Flex>

            <Tooltip label={offlineTooltip} isDisabled={!isOffline}>
              <Button
                size="sm"
                color={textColor}
                opacity={8}
                background={buttonBG}
                variant="unstyled"
                onClick={() => {
                  if (isOffline) return;
                  onSelect(data)
                }}
                rightIcon={<IoIosArrowForward size={14} />}
                fontWeight={"400"}
                display="flex"
                alignItems="center"
                justifyContent="center"
                mt={2}
                isDisabled={isOffline}
              >
                View details
              </Button>
            </Tooltip>
          </Box>
        );
      })}
    </SimpleGrid>
  );
};

export default NotificationList;
