import React from "react";
import {
  Box,
  Text,
  Icon,
  VStack,
  useColorModeValue,
  Flex,
} from "@chakra-ui/react";
import { TbCalendarCancel } from "react-icons/tb";
import { FiCloudOff } from "react-icons/fi";
import theme from "../theme";

const NoEventsFound = ({ title, description, isModal }) => {
  // ✅ Always call hooks at the top level
  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );
  const bgColor = useColorModeValue("white", "custom.darkModeBg");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  return (
    <>
      {isModal ? (
        <Flex
          direction="column"
          align="center"
          justify="center"
          color={secondaryTextColor}
          gap={3}
        >
          <FiCloudOff size="48px" color={secondaryTextColor} />
          <Text fontSize="lg" fontWeight="semibold">
            No Cloud Events are Activated
          </Text>
          <Text
            fontSize="sm"
            color={secondaryTextColor}
            // maxW="300px"
            textAlign="center"
          >
            It seems no AI cameras are currently enabled for cloud events.
            Please check your device settings.
          </Text>
        </Flex>
      ) : (
        <Box
          height="80vh"
          display="flex"
          alignItems="center"
          justifyContent="center"
          bg={bgColor}
          color={textColor}
          p={3}
          overflow="hidden"
        >
          <VStack spacing={4} textAlign="center">
            <Icon as={TbCalendarCancel} boxSize={12} />
            <Text fontSize="xl" fontWeight="bold">
              Oh No! No {title} Events Detected
            </Text>
            <Text fontSize="md" color={secondaryTextColor}>
              {description}
            </Text>
          </VStack>
        </Box>
      )}
    </>
  );
};

export default NoEventsFound;
