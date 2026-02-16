// components/Modals/FAQModal.js
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Box,
  Heading,
  Icon,
  Text,
  VStack,
  useColorModeValue,
} from "@chakra-ui/react";
import { FiHelpCircle } from "react-icons/fi";
import theme from "../../theme";

const FAQModel = ({
  isOpen,
  onClose,
  faqs = [],
  modelType,
  title = "Help & Support Center",
}) => {
  const cardBg = useColorModeValue("white", "gray.800");
  const cardBorder = useColorModeValue("gray.200", "gray.600");
  const expandedBg = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  );
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );
  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      scrollBehavior="inside"
      isCentered
    >
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        // borderRadius="xl"
        color={"black"}
        // p={{ base: 2, md: 4 }}
        // maxW={{ base: "90%", md: "90%", lg: "35%" }}
        // maxH={"70vh"}
        w={{ base: "90%", md: "90%", lg: "100%" }}
        maxW="656px"
        boxShadow={modalBoxShadow}
        bg={modalBg}
      >
        <ModalHeader textAlign={"center"}
          p={1}
          mt={3}
          fontSize={"md"}
          color={textColor}>
          {/* <Icon as={FiHelpCircle} boxSize={8} color="custom.accent" mb={2} /> */}

          {title}
          {modelType !== "suggestion" && (
            <Text fontSize="sm" color={secondaryTextColor} mt={1}>
              Find answers to common questions
            </Text>
          )}
        </ModalHeader>
        {/* <ModalCloseButton /> */}
        <ModalBody
          pt={2}
          overflowY="auto"
          css={{
            "&::-webkit-scrollbar": {
              display: "none",
            },
            "-ms-overflow-style": "none",
            "scrollbar-width": "none",
          }}
        >
          <Accordion border="none" allowToggle >
            <VStack spacing={3} mb={4}>
              {faqs.map((faq, idx) => (
                <AccordionItem
                  key={idx}

                  borderRadius="2xl"
                  width="100%"
                  // bg={cardBg}
                  border="1px solid"
                  borderColor={secondaryTextColor}
                  boxShadow="lg"
                  overflow="hidden"
                // _hover={{ transform: "translateY(-2px)", transition: "0.2s" }}
                >
                  {/* <AccordionItem border="none"> */}
                  {({ isExpanded }) => (
                    <>
                      <AccordionButton
                        p={4}
                        bg={isExpanded ? expandedBg : "transparent"}
                        _hover={{ bg: expandedBg }}
                        borderTopRadius="2xl"
                        transition="all 0.2s ease"
                        color={textColor}
                      >
                        <Box
                          flex="1"
                          textAlign="left"
                          fontWeight="semibold"
                          fontSize={{ base: "sm", md: "sm" }}
                          color={textColor}
                        >
                          {faq.question}
                        </Box>
                        <AccordionIcon />
                      </AccordionButton>
                      <AccordionPanel
                        px={6}
                        pb={4}
                        pt={2}
                        fontSize="sm"
                        color={secondaryTextColor}
                      >
                        {Array.isArray(faq.answer) ? (
                          <VStack align="start" spacing={1}>
                            {faq.answer.map((line, sIdx) => (
                              <Text key={sIdx}>• {line}</Text>
                            ))}
                          </VStack>
                        ) : (
                          <Text>{faq.answer}</Text>
                        )}

                        {faq.note && (<Text
                          fontSize="xs"
                          color={secondaryTextColor}
                          // textAlign="center"
                          mt={2}
                          fontStyle="italic"
                          fontWeight={"semibold"}
                        >
                          Note: {faq.note}
                        </Text>
                        )}
                      </AccordionPanel>
                    </>
                  )}
                  {/* </AccordionItem> */}
                </AccordionItem>
              ))}
            </VStack>
          </Accordion>
          {/* {modelType === "suggestion" && (
            <Text
              fontSize="xs"
              color={secondaryTextColor}
              textAlign="center"
              mt={2}
              fontStyle="italic"
              fontWeight={"extrabold"}
            >
              Note: Please replace the actual camera name in place of{" "}
              {"<Camera Name>"} in all commands.
            </Text>
          )} */}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default FAQModel;
