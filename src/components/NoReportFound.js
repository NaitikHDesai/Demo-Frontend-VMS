import React from "react";
import { Box, Text, Icon, VStack, useColorModeValue } from "@chakra-ui/react";
import { FiSlash, FiVideoOff } from "react-icons/fi"; // You can replace this with your custom icon.
import theme from "../theme";

const NoReportFound = ({ title, description }) => {
  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );
  return (
    <Box
      height="80vh" // Ensure the box takes up the full viewport height
      display="flex"
      alignItems="center" // Vertically center the content
      justifyContent="center" // Horizontally center the content
      bg={useColorModeValue("white", "custom.darkModeBg")}
      color={useColorModeValue("custom.lightModeText", "custom.darkModeText")}
      p={3}
      overflow="hidden" // Prevent scrolling
    >
      <VStack spacing={4} textAlign="center">
        <Icon as={FiSlash} boxSize={12} />
        <Text fontSize="xl" fontWeight="bold">
          Oh No! No {title} Found:
        </Text>
        <Text fontSize="md" color={secondaryTextColor}>
          {description}
        </Text>
      </VStack>
    </Box>
  );
};

export default NoReportFound;
