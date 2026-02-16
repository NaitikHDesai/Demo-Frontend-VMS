import {
  Avatar,
  Box,
  Button,
  Flex,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import React from "react";
import theme from "../../theme";

function ViewGroupSharingAccess({
  isModalOpen,
  activeModal,
  setActiveModal,
  closeModal,
  selectedGroupId,
  sharedEmails,
  setSelectedGroupId,
  openRemoveSharedGroupModal,
}) {
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const avatarBg = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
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
      onClose={closeModal}
      isOpen={isModalOpen && activeModal === "viewShareAccess"}
      isCentered
      size={"lg"}
    >
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        boxShadow={modalBoxShadow}
        bg={useColorModeValue(
          theme.colors.custom.lightModeBg,
          theme.colors.custom.darkModeBg
        )}
        color={textColor}
        w={{ base: "90%", md: "100%", lg: "100%" }}
        maxW="656px"
      >
        <ModalHeader
          textAlign={"center"}
          p={1}
          mt={3}
          fontSize={"md"}
          color={textColor}
        >
          Edit Group Sharing Access Right
        </ModalHeader>
        <ModalBody pb={6} textAlign="center">
          {sharedEmails.length === 0 ? (
            <Text>Seems you've not shared this group yet...</Text>
          ) : (
            sharedEmails.map((email, index) => (
              <Flex
                key={index}
                alignItems="center"
                justifyContent="space-between"
                mb={2}
                fontSize={"sm"}
              >
                <Flex align="center">
                  <Avatar
                    size="sm"
                    fontWeight={"extrabold"}
                    name={email}
                    bg={avatarBg}
                    color={textColor}
                    mr={2}
                  />
                  <Text mt={-1}>{email}</Text>
                </Flex>
                <Button
                  color={closeColor}
                  variant={"unstyled"}
                  fontSize={"sm"}
                  fontWeight={"400"}
                  onClick={() => {
                    openRemoveSharedGroupModal(
                      "removeSharedAccess",
                      selectedGroupId,
                      email
                    );
                  }}
                >
                  Remove Access
                </Button>
              </Flex>
            ))
          )}
        </ModalBody>

        <Box
          mt={8}
          borderBottomWidth="2px"
          borderBottomStyle="solid"
          borderColor={borderColor}
        />

        <ModalFooter
          marginRight={"10px"}
          justifyContent={"space-evenly"}
          p={0}
          mt={3}
          mb={3}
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
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default ViewGroupSharingAccess;



