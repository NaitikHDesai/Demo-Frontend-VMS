import React from "react";
import {
  Box,
  Flex,
  Image,
  Switch,
  Text,
  useColorMode,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  FormControl,
  FormLabel,
  Input,
  ModalFooter,
  Button,
  useDisclosure,
  useColorModeValue,
} from "@chakra-ui/react";

const LoginHeader = () => {
  const { colorMode, toggleColorMode } = useColorMode();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const imageSrc = useColorModeValue(
    "/images/ArcisAiLogo.webp",
    "/images/ArcisAiLogoDark.webp"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  return (
    <>
      <Box
        bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")} // Use ColorModeValue for background
        px={6}
        w="100%"
        h="75px"
        zIndex={"99999"}
      >
        <Flex h={20} alignItems="center" justifyContent="space-between">
          {/* Company Logo - Left Side */}
          <Flex alignItems="center" gap={4}>
            <Image
              src={imageSrc}
              alt="Company Logo"
              h="23px"
              maxW="150px"
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
              loading="lazy"
            />
          </Flex>

          {/* Right Section */}
          <Flex alignItems="center" gap={3}>
            <Text color={textColor} fontSize={"sm"}>
              Light
            </Text>
            <Switch
              size="sm"
              colorScheme="purple"
              isChecked={colorMode === "dark"} // Bind Switch to the color mode state
              onChange={toggleColorMode}
              sx={{
                "& .chakra-switch__track": {
                  bg:
                    colorMode === "dark"
                      ? "custom.darkModePrimary !important"
                      : "custom.primary !important",
                },
                "& .chakra-switch__thumb": {
                  bg:
                    colorMode === "dark"
                      ? "custom.primary !important"
                      : "custom.darkModePrimary !important",
                },
              }}
            />
            <Text color={textColor} fontSize={"sm"}>
              Dark
            </Text>
          </Flex>
        </Flex>
      </Box>

      {/* Modal for Adding New Device */}
      <Modal onClose={onClose} isOpen={isOpen} isCentered size={"lg"}>
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")} // Use ColorModeValue for background
          color={useColorModeValue("black", "white")} // Use ColorModeValue for text color
          boxShadow={modalBoxShadow}
        >
          <ModalHeader textAlign={"center"}>Add New Device</ModalHeader>
          <ModalBody pb={6} textAlign="center">
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              width="100%"
              padding="20px"
            >
              <FormControl width="300px" mt={5}>
                <FormLabel htmlFor="device-name" textAlign="start">
                  Enter Device Name:
                </FormLabel>
                <Input
                  id="device-name"
                  placeholder="Device Name"
                  borderColor="gray"
                  borderRadius="10px"
                  px={4}
                  _placeholder={{ color: "gray.400" }}
                />
              </FormControl>

              <FormControl width="300px" mt={4}>
                <FormLabel htmlFor="device-id" textAlign="start">
                  Enter Device ID:
                </FormLabel>
                <Input
                  id="device-id"
                  placeholder="Device ID"
                  borderColor="gray"
                  borderRadius="10px"
                  px={4}
                  _placeholder={{ color: "gray.400" }}
                />
              </FormControl>

              <Text
                fontSize="sm"
                mt={2}
                textAlign="start"
                color="gray.500"
                width="300px"
              >
                Find this ID in your mail
              </Text>
            </Box>
          </ModalBody>

          <ModalFooter justifyContent={"space-evenly"}>
            <Button
              onClick={onClose}
              w="150px"
              border="1px"
              background="none"
              color="red"
              borderColor="red"
              _hover={"none"}
            >
              Cancel
            </Button>
            <Button
              onClick={onClose}
              w="150px"
              background="#BF83FC"
              color="black"
              fontWeight={"normal"}
            >
              Save Device
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default LoginHeader;
