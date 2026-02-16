import React from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const imageSrc = useColorModeValue(
    "/images/404_light.jpg", // light mode
    "/images/404_dark.jpg" // dark mode
  );
  const mobileImageSrc = useColorModeValue(
    "/images/404_mobile_light.jpg",
    "/images/404_mobile_dark.jpg"
  );

  const isMobile = window.innerWidth < 992;

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const buttonBg = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  );

  const navigate = useNavigate();
  return (
    <Flex
      direction="column"
      align="center"
      justify="flex-start"
      h="80vh" // 👈 full screen, no scroll
      w="100vw"
      overflow="hidden" // 👈 ensures no accidental scrollbars
      textAlign="center"
      pt={12}
      bgImage={isMobile ? `url(${mobileImageSrc})` : `url(${imageSrc})`}
      bgSize="cover" // 👈 fills screen (might crop but no scroll)
      bgPosition="center"
      bgRepeat="no-repeat"
      position="relative"
    >
      <Box position="relative" zIndex={1}>
        <Heading as="h2" fontSize={{ base: "2xl", md: "4xl" }} mb={2}>
          Oops ! Page Not Found
        </Heading>

        <Text fontSize="md" mb={6}>
          Sorry, we can’t find the page you’re looking for. Please check the URL
          or return home.
        </Text>

        <Button
          variant={"solid"}
          size="md"
          px={6}
          borderRadius="md"
          bg={buttonBg}
          transition="all 0.2s"
          fontWeight="400"
          color={textColor}
          onClick={() => navigate("/")}
          fontSize={"sm"}
          _hover={"none"}
          w="144px"
          h="34px"
        >
          Return to Home
        </Button>
      </Box>
    </Flex>
  );
};

export default NotFound;
