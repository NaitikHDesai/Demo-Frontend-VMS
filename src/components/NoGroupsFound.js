import React from "react";
import { Box, Text, Icon, VStack, useColorModeValue } from "@chakra-ui/react";
import { MdOutlineFolderOff } from "react-icons/md";

const NoGroupsFound = () => {
  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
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
        <Icon as={MdOutlineFolderOff} boxSize={12} />
        <Text fontSize="xl" fontWeight="bold">
          No groups have been created yet...
        </Text>
        <Text fontSize="md" color={secondaryTextColor}>
          Try adding new group
        </Text>
      </VStack>
    </Box>
  );
};

export default NoGroupsFound;
