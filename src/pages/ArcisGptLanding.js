import React from "react";
import {
  Box,
  Flex,
  Heading,
  Text,
  Button,
  VStack,
  Center,
  Image,
  useColorModeValue,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const ArcisGptLanding = () => {
  const navigate = useNavigate();
  const textColor = useColorModeValue("#1A1A1A", "#FCFCFC");
  const buttonBg = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  );

  const features = [
    {
      icon: "/images/ActionDetection.png",
      title: "Action Tracking",
      description: "Instantly track movements and activities.",
    },
    {
      icon: "/images/humanDetection.png",
      title: "Person Finding",
      description: "Quickly locate individuals in your footage.",
    },
    {
      icon: "/images/ObjectDetection.png",
      title: "Object Finding",
      description: "Identify specific objects with ease.",
    },
    {
      icon: "/images/VideoSummarize.png",
      title: "Video Summarization",
      description: "Get concise highlights of your recordings.",
    },
  ];

  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      gap={12}
      maxW="1440px"
      mx="auto"
      p={3}
      minH="85vh"
      flex="1"
    >
      {/* Header Section */}
      <VStack spacing={4} textAlign="center">
        <Image src="./images/ChatPlusArcis.png" />
        <Heading as="h2" size="xl" color={textColor}>
          "Smart Surveillance Powered by AI"
        </Heading>
        <Text color="gray.500">
          Track actions, identify individuals, and summarize events
          effortlessly.
        </Text>
      </VStack>

      {/* Features Section */}
      <Flex justify="center" align="center" gap={8} wrap="wrap" w="full">
        {features.map((feature, index) => (
          <FeatureCard key={index} {...feature} />
        ))}
      </Flex>

      {/* Call to Action */}
      <Box>
        <Button
          borderRadius="8px"
          w="360px"
          px={8}
          py={6}
          onClick={() => navigate("/arcisGPT")}
          bg={buttonBg}
        >
          Start Now
        </Button>
      </Box>
    </Flex>
  );
};

const FeatureCard = ({ icon, title, description }) => {
  const textColor = useColorModeValue("#1A1A1A", "#FCFCFC");
  const fontColor = useColorModeValue("#FCFCFC", "#1A1A1A");

  return (
    <Flex
      direction="column"
      _hover={{ transform: "scale(1.05)", transition: "0.3s ease-in-out" }}
    >
      <Center>
        <Image
          src={icon}
          filter={useColorModeValue("invert(0)", "invert(1)")}
        />
      </Center>
      <VStack
        w="full"
        maxW="271px"
        // h="104px"
        bg={textColor}
        color={fontColor}
        p={4}
        mt={2}
        spacing={3}
        rounded="md"
        boxShadow="md"
        textAlign="center"
        // _hover={{ transform: "scale(1.05)", transition: "0.3s ease-in-out" }}
      >
        <Heading as="h3" size="md">
          {title}
        </Heading>
        <Text fontSize="12px" fontWeight="400">
          {description}
        </Text>
      </VStack>
    </Flex>
  );
};

export default ArcisGptLanding;
