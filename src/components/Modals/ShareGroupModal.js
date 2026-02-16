import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  useColorModeValue,
  useToast,
  Tooltip,
  IconButton,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { AiOutlineInfo } from "react-icons/ai";
import theme from "../../theme";

function ShareGroupModal({
  isOpen,
  onClose,
  activeModal,
  selectedGroupId,
  selectedGroupName,
  handleShareGroup,
  closeModal,
  sharedEmailsCount = 0,
}) {
  const toast = useToast();
  const [shareEmail, setShareEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState(false);
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleEmailChange = (e) => {
    const email = e.target.value;
    setShareEmail(email);
    setIsEmailValid(validateEmail(email));
  };

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const focusColor = useColorModeValue(
    "#4E5258",
    "#A3AEBD"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const infoBgColor = useColorModeValue(
    theme.colors.custom.dashboardCardLight,
    theme.colors.custom.dashboardCardDark
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const handleShare = async () => {
    if (!isEmailValid) {
      toast({
        title: "Please enter a valid email address",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      return;
    }
    try {
      await handleShareGroup(shareEmail);
      setShareEmail("");
      setIsEmailValid(false);
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  return (
    <Modal
      onClose={onClose}
      isOpen={isOpen && activeModal === "shareGroup"}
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
        w={{ base: "90%", md: "100%", lg: "100%" }}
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
          <Flex alignItems="center" justifyContent="center" gap={2}>
            Sharing Group Access Right
            <Tooltip
              label="Maximum 3 users can be shared with a group"
              hasArrow
              placement="top"
              openDelay={300}
              closeOnClick={false}
            >
              <IconButton
                aria-label="More info"
                icon={<AiOutlineInfo />}
                color={textColor}
                fontSize={"sm"}
                bg={infoBgColor}
                borderRadius={"full"}
                size="xs"
                variant="ghost"
                tabIndex={-1}
              />
            </Tooltip>
          </Flex>
        </ModalHeader>
        <ModalBody pb={6} textAlign="center">
          {sharedEmailsCount >= 3 && (
            <Box
              // bg="orange.50"
              // border="1px solid"
              // borderColor="orange.200"
              borderRadius="md"
              p={3}
              mb={0}
              color={closeColor}
              fontSize="sm"
            >
              Maximum sharing limit reached. This group is already shared with 3 users. Please remove access from an existing user before adding a new one.
            </Box>
          )}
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
                htmlFor="group-name"
                textAlign="start"
                fontSize="sm"
                color={textColor}
                fontWeight={"bold"}
              >
                Group Name:
              </FormLabel>
              <Input
                id="group-name"
                placeholder="Group Name"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                borderColor={secondaryTextColor}
                borderRadius="10px"
                px={4}
                value={selectedGroupName}
                disabled
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.3px ${focusColor}`,
                  borderColor: focusColor,
                }}
              />
            </FormControl>

            <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
              <FormLabel
                htmlFor="email-id"
                textAlign="start"
                color={textColor}
                fontSize="sm"
                fontWeight={"bold"}
              >
                Email Id:
              </FormLabel>
              <Input
                id="email-id"
                placeholder="xyz@abc.com"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                borderColor="gray"
                borderRadius="10px"
                px={4}
                type="email"
                required
                value={shareEmail}
                onChange={handleEmailChange}
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.3px ${focusColor}`,
                  borderColor: focusColor,
                }}
              />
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
              borderRadius={"8px"}
              _hover={{ background: "none" }}
            >
              Cancel
            </Button>

            <Button
              onClick={handleShare}
              isDisabled={!isEmailValid || sharedEmailsCount >= 3}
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
              Share Access
            </Button>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default ShareGroupModal;

