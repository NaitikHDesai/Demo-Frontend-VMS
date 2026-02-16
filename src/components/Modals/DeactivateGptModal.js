import React from "react";
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Box,
    Flex,
    Icon,
    Text,
    useColorModeValue,
} from "@chakra-ui/react";
import { FaExclamation } from "react-icons/fa";
import theme from "../../theme";

const DeactivateGptModal = ({
    isOpen,
    onClose,
    camera,
    onConfirm,
}) => {
    const textColor = useColorModeValue(
        "custom.lightModeText",
        "custom.darkModeText"
    );

    const redColor = useColorModeValue(
        "custom.lightModeRed",
        "custom.darkModeRed"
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
        <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
            <ModalOverlay bg={modalOverlayBg} />

            <ModalContent
                borderRadius="8px"
                boxShadow={modalBoxShadow}
                w={{ base: "90%", md: "100%", lg: "100%" }}
                bg={useColorModeValue(
                    theme.colors.custom.lightModeBg,
                    theme.colors.custom.darkModeBg
                )}
                color={textColor}
                maxW="656px"
            >
                <ModalHeader
                    textAlign="center"
                    p={1}
                    mt={2}
                    fontSize="md"
                    fontWeight="bold"
                >
                    Deactivate GPT
                </ModalHeader>

                <ModalBody>
                    <Flex direction="column" align="center" justify="center" mt={4}>
                        <Icon as={FaExclamation} color={redColor} boxSize="55px" mb={4} />

                        <Text fontSize="md" mt={2} textAlign="center">
                            Are you sure you want to deactivate GPT from
                            <b> {camera?.camera_name}</b>?
                        </Text>
                    </Flex>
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
                        direction="row"
                        alignItems="center"
                        justifyContent="center"
                        w="100%"
                        gap={4}
                    >
                        <Button
                            onClick={onClose}
                            w="144px"
                            h="34px"
                            border="1px"
                            background="0"
                            color={redColor}
                            borderColor={redColor}
                            borderRadius="8px"
                            _hover={{ background: "none" }}
                        >
                            Cancel
                        </Button>

                        <Button
                            w="144px"
                            h="34px"
                            background={useColorModeValue(
                                theme.colors.custom.primary,
                                theme.colors.custom.darkModePrimary
                            )}
                            color={textColor}
                            fontWeight="normal"
                            borderRadius="8px"
                            _hover={{
                                backgroundColor: useColorModeValue(
                                    theme.colors.custom.darkModePrimary,
                                    theme.colors.custom.primary
                                ),
                            }}
                            onClick={() => onConfirm(camera?.camera_id)}
                        >
                            Yes, Deactivate
                        </Button>
                    </Flex>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default DeactivateGptModal;
