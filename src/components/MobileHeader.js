import React from "react";
import {
  Badge,
  Box,
  Flex,
  Heading,
  HStack,
  IconButton,
  useColorModeValue,
  useDisclosure,
} from "@chakra-ui/react";
import { IoIosArrowBack, IoMdNotificationsOutline } from "react-icons/io";
import { FaRegBell } from "react-icons/fa6";
import { useAlert } from "../context/AlertContext";
import HeaderNavigationModal from "./Modals/HeaderNotificationModel";
import { useNavigate } from "react-router-dom";

const MobileHeader = ({ title }) => {
  const naviagte = useNavigate();
  const {
    isOpen: isNotificationOpen,
    onOpen: onNotificationOpen,
    onClose: onNotificationClose,
  } = useDisclosure();

  const { alertCount, resetAlertCount } = useAlert();

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const alertTextColor = useColorModeValue(
    "custom.darkModeText",
    "custom.lightModeText"
  );
  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  return (
    <Box display={{ base: "block", md: "block", lg: "none" }}>
      <Box
        bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
        w="100%"
        position="fixed"
        top="0"
        left="0"
        zIndex="1000"
        p={3}
        pt={{ base: 10, md: 10, lg: 0 }}
        // borderRadius="16px 16px"
      >
        <Flex align="center" justify="space-between" position="relative">
          {/* Back Button or Placeholder */}
          <Box>
            {title !== "Dashboard" ? (
              // <IconButton
              //   icon={<IoIosArrowBack size="20px" />}
              //   aria-label="Go Back"
              //   variant="plain"
              //   onClick={() => window.history.back()} // Navigate back in browser history
              // />

              <IoIosArrowBack
                size="20px"
                aria-label="Go Back"
                onClick={() => window.history.back()}
              />
            ) : (
              <Box w="40px" /> // Placeholder to maintain alignment
            )}
          </Box>

          {/* Center Title */}
          <Heading
            as="h6"
            fontSize="19px"
            fontWeight="550"
            position="absolute"
            left="50%"
            transform="translateX(-50%)"
          >
            {title}
          </Heading>

          {/* Right Content (Notifications Icon) */}
          <HStack spacing={1}>
            <Box
              mr={4}
              position="relative"
              display="inline-block"
              cursor="pointer"
              p={1.5} // Add padding around the bell to give space for the badge
              onClick={() => naviagte("/notification")}
            >
              <FaRegBell size="20px" color={textColor} />

              {alertCount > 0 && (
                <Badge
                  position="absolute"
                  top="0"
                  right="0"
                  transform="translate(25%, -30%)" // Move badge slightly out of the icon's bounding box
                  bg={closeColor}
                  color={alertTextColor}
                  borderRadius="full"
                  fontSize="0.65rem"
                  px={1.5}
                  py={0.5}
                  zIndex={1}
                >
                  {alertCount > 99 ? "99+" : alertCount}
                </Badge>
              )}
            </Box>
          </HStack>
        </Flex>
      </Box>
    </Box>
  );
};

export default MobileHeader;
