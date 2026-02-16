import React from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  FormControl,
  FormLabel,
  Input,
  Button,
  Box,
  useColorModeValue,
  Text,
  InputRightElement,
  InputGroup,
  Flex,
} from "@chakra-ui/react";

const RenameDeviceModal = ({
  isOpen,
  onClose,
  activeModal,
  selectedCameraName,
  setSelectedCameraName,
  handleUpdateCameraName,
  closeModal,
  theme,
  textColor,
}) => {
  const MAX_CHARACTERS = 30;

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  return (
    <Modal
      onClose={onClose}
      isOpen={isOpen && activeModal === "Rename Device"}
      isCentered
      size={"lg"}
    >
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        bg={useColorModeValue(
          theme.colors.custom.lightModeBg,
          theme.colors.custom.darkModeBg
        )}
        color={textColor}
        width={{ base: "90%", md: "100%" }}
        maxW="656px"
        boxShadow={modalBoxShadow}
      >
        <ModalHeader
          textAlign={"center"}
          p={1}
          mt={3}
          fontSize={"md"}
          color={textColor}
        >
          Rename Device
        </ModalHeader>
        <ModalBody pb={6} textAlign="center">
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            width="100%"
            p={1}
          >
            <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
              <FormLabel
                htmlFor="device-name"
                textAlign="start"
                fontSize="sm"
                color={textColor}
                fontWeight={"bold"}
              >
                Enter camera new name:
              </FormLabel>
              <InputGroup>
                <Input
                  id="device-name"
                  placeholder="XYZ"
                  _placeholder={{
                    color: secondaryTextColor,
                    fontSize: "15px",
                  }}
                  borderColor={secondaryTextColor}
                  borderRadius="10px"
                  color={textColor}
                  px={4}
                  value={selectedCameraName}
                  onChange={(e) => setSelectedCameraName(e.target.value)}
                  _focus={{
                    borderColor: focusColor,
                    boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                  }}
                  _hover={{
                    boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                    borderColor: focusColor, // keep border unchanged
                  }}
                  maxLength={MAX_CHARACTERS}
                />
                <InputRightElement width={"4em"}>
                  <Box color={secondaryTextColor} fontSize="sm">
                    {selectedCameraName?.length} / {MAX_CHARACTERS}
                  </Box>
                </InputRightElement>
              </InputGroup>
            </FormControl>
          </Box>
        </ModalBody>

        <Box
          mt={8}
          borderBottomWidth="2px"
          borderBottomStyle="solid"
          borderColor={borderColor}
        />

        <ModalFooter
          flexDirection="column"
          alignItems="center"
          p={0}
          mt={3}
          mb={3}
        >
          <Flex
            direction={"row"}
            alignItems="center"
            justifyContent="center"
            w="100%"
            gap={4}
          >
            <Button
              onClick={closeModal}
              w="144px"
              h={"34px"}
              border="1px"
              background="0"
              color={closeColor}
              borderColor={closeColor}
              _hover={{ background: "none" }}
              borderRadius={"8px"}
            >
              Close
            </Button>

            <Button
              onClick={() => handleUpdateCameraName(selectedCameraName)}
              w="144px"
              h={"34px"}
              background={useColorModeValue(
                theme.colors.custom.primary,
                theme.colors.custom.darkModePrimary
              )}
              color={textColor}
              fontWeight={"normal"}
              _hover={{
                backgroundColor: useColorModeValue(
                  theme.colors.custom.darkModePrimary,
                  theme.colors.custom.primary
                ),
                color: useColorModeValue(
                  theme.colors.custom.darkModeText,
                  theme.colors.custom.lightModeText
                ),
              }}
              borderRadius={"8px"}
            >
              Save
            </Button>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default RenameDeviceModal;
