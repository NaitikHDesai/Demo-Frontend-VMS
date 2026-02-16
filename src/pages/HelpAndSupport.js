import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  Input,
  Stack,
  Tag,
  Text,
  useColorModeValue,
  Divider,
  SimpleGrid,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  InputGroup,
  InputLeftElement,
  useDisclosure,
  Tr,
  Th,
  Thead,
  Table,
  Tbody,
  Td,
  Tooltip,
  Skeleton,
  TableContainer,
} from "@chakra-ui/react";
import { FiSearch } from "react-icons/fi";
import theme from "../theme";
import { TbCloudCheck } from "react-icons/tb";
import { RiShieldUserLine } from "react-icons/ri";
import { HiOutlineComputerDesktop } from "react-icons/hi2";
import { IoSettingsOutline } from "react-icons/io5";
import MobileHeader from "../components/MobileHeader";
import FAQModel from "../components/Modals/FAQModel";
import GenerateTicketModel from "../components/Modals/GenerateTicketModel";
import { use } from "react";
import { getAllTicket } from "../actions/ticketAction";
import { faqData } from "../FaqData/Data";
import { FaBell } from "react-icons/fa6";
import PdfModal from "../components/Modals/PdfModel";

const HelpAndSupport = () => {
  const [helpAndFeedbackTab, setHelpAndFeedbackTab] = useState("help");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedCard, setSelectedCard] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [tickets, setTickets] = useState([]);
  const [isUserManualOpen, setIsUserManualOpen] = useState(false);

  const cardBg = useColorModeValue("white", "#1a1a1a");
  const bgColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );
  const selectedTab = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  );
  const tabActiveColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const selectBgColor = useColorModeValue(
    "custom.lightModeBg",
    "custom.darkModeBg"
  );

  const tabInactiveColor = useColorModeValue("#65758B", "custom.tabDarkMode");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const tableBorderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const tableHeaderColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const cards = faqData.map((section) => ({
    title: section.section,
    icon: section.icon,
    desc: section.faqs[0]?.question || "Explore common questions.",
  }));

  const fetchTickets = async () => {
    try {
      setIsLoading(true);
      const response = await getAllTicket();
      // console.log("fetchTickets", response);
      // const data = await response.json();
      setTickets(response?.data);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);
  return (
    <>
      <Box
        p={3}
        maxW="1440px"
        mx="auto"
        // mb={{ base: "20", md: "16", lg: "0" }}
      >
        <MobileHeader title="Help & Support" />
        <Tabs
          variant="unstyled"
          mt={{ base: "12", md: "16", lg: "0" }}
          borderRadius="10px"
          mx="auto"
          h={{ base: "auto", md: "auto" }}
          onChange={(index) =>
            setHelpAndFeedbackTab(["Help", "Feedback"][index])
          }
          // w={{ base: "100%", md: "30%" }}
        >
          <Flex alignItems="center" justifyContent="center">
            {/* <TabList
variant="filled"
bg={useColorModeValue(
"custom.tabInactiveLightBg",
"custom.tabInactiveDarkBg"
)}
borderRadius="10px"
boxShadow="1px 1px 10px 0px rgba(0, 0, 0, 0.13) inset"
width="400px"
borderColor="gray.200"
>
<Tab
_selected={{
bg: selectedTab,
color: tabActiveColor,
borderRadius: "10px",
fontWeight: "bold",
}}
px={{ base: 0, md: 6 }}
py={1.5}
borderRadius="full"
color={tabInactiveColor}
w="50%" // Full width on mobile
h="full"
>
Help
</Tab>
<Tab
_selected={{
bg: selectedTab,
color: tabActiveColor,
borderRadius: "10px",
fontWeight: "bold",
}}
px={{ base: 0, md: 6 }}
py={1.5}
borderRadius="full"
color={tabInactiveColor}
h="full" // Ensure full height for consistency
w="50%"
>
Feedback
</Tab>
</TabList> */}
          </Flex>

          {/* <TabPanels> */}
          {/* Edge Events */}
          {/* <TabPanel p={0} pt={2}> */}
          <Stack spacing={1} mb={6} align="start">
            <Text
              display={{ base: "none", md: "none", lg: "block" }}
              fontSize={{ base: "lg", md: "2xl" }}
              fontWeight="bold"
              textAlign={{ base: "center", md: "left" }}
            >
              Support & FAQs
            </Text>
            <Text color={secondaryTextColor}>
              Explore our support Hub for answers to your questions and
              assistance with your <b>ArcisAI</b> experience.
            </Text>

            {/* Search Field */}
            {/* <Flex align="center" gap={2} w={"100%"}>
              <InputGroup w={{ base: "100%", sm: "80%", md: "60%", lg: "30%" }}>
                <InputLeftElement pointerEvents="none">
                  <Icon as={FiSearch} />
                </InputLeftElement>
                <Input
                  placeholder="Search keywords"
                  _focus={{
                    borderColor: theme.colors.custom.primary, // Custom purple border color on focus
                    boxShadow: `0 0 0 1px ${theme.colors.custom.primary}`, // Custom purple box shadow
                  }}
                  borderRadius={"10px"}
                  value={search}
                  // onChange: store user input directly
                  onChange={(e) => {
                    setSearch(e.target.value); // Always update input value
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      // handleSearch();
                    }
                  }}
                />
              </InputGroup>
            </Flex>

            <Flex wrap="wrap" gap={2}>
              <Text color={secondaryTextColor} fontSize="sm">
                Popular Topic:
              </Text>

              {["Chat", "Edge AI", "ArcisGPT"].map((topic) => (
                <Tag key={topic} size="md" variant="subtle" colorScheme="gray">
                  {topic}
                </Tag>
              ))}
            </Flex> */}
          </Stack>

          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4} mb={10}>
            {cards.map((card, index) => (
              <Box
                key={card.title}
                onClick={() => {
                  setSelectedCard(faqData[index]);
                  setActiveModal("FAQcard");
                  onOpen();
                }}
                cursor="pointer"
                bgColor={bgColor}
                borderRadius="xl"
                p={1}
                boxShadow="base"
                transition="all 0.3s ease-in-out"
                _hover={{
                  boxShadow: "lg",
                  transform: "translateY(-4px)",
                  // bgGradient: "linear(to-br, white, gray.100)",
                }}
                display="flex"
                flexDirection="column"
                height="100%"
              >
                <Flex
                  direction={"column"}
                  alignItems={"center"}
                  justifyContent={"space-between"}
                  // gap={3}
                >
                  {/* Icon */}
                  <Box
                    mb={0}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    w={16} // 64px width
                    h={16} // 64px height
                    // color={selectedTab}
                  >
                    {" "}
                    <Icon as={card.icon} w={10} h={10} />
                  </Box>
                  <Box flex="1">
                    <Text
                      size="md"
                      color={textColor}
                      textAlign={"center"}
                      fontWeight={"bold"}
                      mb={1}
                    >
                      {card.title}
                    </Text>
                    <Text
                      fontSize="sm"
                      color={secondaryTextColor}
                      noOfLines={4}
                      textAlign={"center"}
                    >
                      {card.desc}
                    </Text>
                  </Box>

                  <Flex
                    mt={6}
                    align="center"
                    justify="center"
                    fontWeight="medium"
                    color={secondaryTextColor}
                    _hover={{ textDecoration: "underline" }}
                  >
                    <Text>Learn More</Text>
                    <Text fontSize="xl" ml={1}>
                      &#xbb;
                    </Text>
                  </Flex>
                </Flex>
              </Box>
            ))}
          </SimpleGrid>

          <Flex align="center" gap={4} mb={4}>
            <Heading size="sm" whiteSpace="nowrap" color={textColor}>
              Need personal assistance ?
            </Heading>
            <Divider borderColor={secondaryTextColor} />
          </Flex>
          <Stack spacing={4} align="flex-start" textAlign="left">
            <Text fontSize="sm" color={secondaryTextColor}>
              If you couldn't find the information you need, our support team is
              ready to assist you. Submit a ticket and we'll get back to you as
              soon as possible.
            </Text>
            <Flex gap={4} wrap="wrap">
              <Button
                px={6}
                py={2}
                fontSize="md"
                fontWeight="bold"
                borderRadius="md"
                bg={useColorModeValue(
                  theme.colors.custom.primary,
                  theme.colors.custom.darkModePrimary
                )}
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
                _hover={{
                  bg: useColorModeValue(
                    theme.colors.custom.darkModePrimary,
                    theme.colors.custom.primary
                  ),
                  color: useColorModeValue(
                    theme.colors.custom.darkModeText,
                    theme.colors.custom.lightModeText
                  ),
                }}
                onClick={() => setIsUserManualOpen(true)}
              >
                User Manual
              </Button>
              <Button
                px={6}
                py={2}
                fontSize="md"
                fontWeight="bold"
                borderRadius="md"
                bg={useColorModeValue(
                  theme.colors.custom.primary,
                  theme.colors.custom.darkModePrimary
                )}
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
                _hover={{
                  bg: useColorModeValue(
                    theme.colors.custom.darkModePrimary,
                    theme.colors.custom.primary
                  ),
                  color: useColorModeValue(
                    theme.colors.custom.darkModeText,
                    theme.colors.custom.lightModeText
                  ),
                }}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveModal("generateTicket");
                  onOpen();
                }}
              >
                Generate ticket
              </Button>
            </Flex>

            {isLoading ? (
              <>
                <Divider mt={5} />
                <Heading size="md" mb={4} color={textColor}>
                  Your Generated Tickets
                </Heading>
                <Box
                  overflowX="auto"
                  w="full"
                  borderRadius="lg"
                  boxShadow="md"
                  alignItems={"center"}
                  mt={-3}
                >
                  <TableContainer
                    border="1px solid"
                    borderColor={secondaryTextColor}
                    borderRadius="8px"
                    overflow="hidden"
                    p={0}
                  >
                    <Table
                      variant="unstyled"
                      color={textColor}
                      sx={{
                        borderSpacing: 0,
                        th: {
                          border: "1px solid",
                          borderColor: secondaryTextColor,
                          "&:first-of-type": { borderLeft: "none" },
                          "&:last-of-type": { borderRight: "none" },
                        },
                        td: {
                          border: "1px solid",
                          borderColor: secondaryTextColor,
                          "&:first-of-type": { borderLeft: "none" },
                          "&:last-of-type": { borderRight: "none" },
                        },
                        "thead tr:first-of-type th": {
                          borderTop: "none",
                        },
                        "tbody tr:last-of-type td": {
                          borderBottom: "none",
                        },
                        "tbody td[rowspan]": {
                          borderBottom: "none",
                        },
                      }}
                      size="md"
                      minW="800px"
                      textAlign={"center"}
                    >
                      <Thead
                        position="sticky"
                        top={0}
                        zIndex={1}
                        bg={tableHeaderColor}
                        color={textColor}
                      >
                        <Tr>
                          <Th color={textColor}>SR NO</Th>
                          <Th color={textColor}>ID</Th>
                          <Th color={textColor}>Title</Th>
                          {/* <Th color={textColor}>Description</Th> */}
                          <Th color={textColor}>Status</Th>
                          <Th color={textColor}>Date</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {[...Array(5)].map((_, i) => (
                          <Tr key={i}>
                            {Array(6)
                              .fill("")
                              .map((_, j) => (
                                <Td key={j}>
                                  <Skeleton height="20px" />
                                </Td>
                              ))}
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </TableContainer>
                </Box>
              </>
            ) : tickets.length === 0 ? (
              <></>
            ) : (
              <>
                <Divider mt={5} borderColor={secondaryTextColor} />
                <Heading size="md" mb={4} color={textColor}>
                  Your Generated Tickets
                </Heading>

                {/* Desktop View */}
                <Box
                  overflowX={{ base: "auto", md: "unset" }}
                  w="full"
                  borderRadius="lg"
                  display={{ base: "none", md: "none", lg: "block" }}
                  mt={-3}
                >
                  <TableContainer
                    border="1px solid"
                    borderColor={secondaryTextColor}
                    borderRadius="8px"
                    overflow="hidden"
                    p={0}
                  >
                    <Table
                      variant="unstyled"
                      color={textColor}
                      showColumnBorder={true}
                      sx={{
                        borderSpacing: 0,
                        th: {
                          border: "1px solid",
                          borderColor: secondaryTextColor,
                          "&:first-of-type": { borderLeft: "none" },
                          "&:last-of-type": { borderRight: "none" },
                        },
                        td: {
                          border: "1px solid",
                          borderColor: secondaryTextColor,
                          "&:first-of-type": { borderLeft: "none" },
                          "&:last-of-type": { borderRight: "none" },
                        },
                        "thead tr:first-of-type th": {
                          borderTop: "none",
                        },
                        "tbody tr:last-of-type td": {
                          borderBottom: "none",
                        },
                        "tbody td[rowspan]": {
                          borderBottom: "none",
                        },
                      }}
                      size="md"
                      minW="800px"
                      textAlign="center"
                    >
                      <Thead
                        position="sticky"
                        top={0}
                        zIndex={1}
                        bg={tableHeaderColor}
                      >
                        <Tr>
                          <Th color={textColor}>SR NO</Th>
                          <Th color={textColor}>ID</Th>
                          <Th color={textColor}>Title</Th>
                          <Th color={textColor}>Status</Th>
                          <Th color={textColor}>Date</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {tickets.map((ticket, index) => (
                          <Tr key={ticket._id}>
                            <Td>{index + 1}</Td>
                            <Td maxW="170px">
                              <Text>{ticket._id}</Text>
                            </Td>
                            <Td fontWeight="medium" maxW="200px">
                              <Text isTruncated>{ticket.title}</Text>
                            </Td>
                            <Td>
                              <Tag
                                size="sm"
                                variant="solid"
                                colorScheme={
                                  ticket.status === "done"
                                    ? "green"
                                    : ticket.status === "processing"
                                    ? "orange"
                                    : ticket.status === "closed"
                                    ? "red"
                                    : "blue"
                                }
                              >
                                {(ticket.status || "Pending").toUpperCase()}
                              </Tag>
                            </Td>
                            <Td whiteSpace="nowrap">
                              <Text fontSize="sm">
                                {new Date(ticket.createdAt).toLocaleString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: true,
                                  }
                                )}
                              </Text>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </TableContainer>
                </Box>

                <Box
                  display={{ base: "block", md: "block", lg: "none" }}
                  w="full"
                >
                  <Stack spacing={4} w="full">
                    {tickets.map((ticket, index) => (
                      <Box
                        key={ticket._id}
                        position="relative"
                        borderRadius="xl"
                        p={3}
                        boxShadow="xl"
                        mb={2}
                        bg={selectBgColor} // Or "white" if no theme color
                        color={textColor}
                      >
                        <Flex gap={3} align="flex-start">
                          {/* Optional Left Section (add icon or placeholder image if needed) */}

                          {/* Right Info Section */}
                          <Box flex="2" color={textColor} fontSize="sm">
                            <Flex justify="space-between" align="center" mb={1}>
                              <Text fontWeight="bold">SR No {index + 1}</Text>
                              {/* Top-right Status Tag */}
                              <Tag
                                size="sm"
                                variant="solid"
                                colorScheme={
                                  ticket.status === "done"
                                    ? "green"
                                    : ticket.status === "processing"
                                    ? "orange"
                                    : ticket.status === "closed"
                                    ? "red"
                                    : "blue"
                                }
                                zIndex={1}
                              >
                                {(ticket.status || "Pending").toUpperCase()}
                              </Tag>
                            </Flex>
                            <Flex>
                              <Text fontWeight="semibold" minW="55px">
                                ID:
                              </Text>
                              <Text isTruncated fontWeight="semibold">
                                {ticket._id}
                              </Text>
                            </Flex>

                            <Stack spacing={1}>
                              <Flex align="flex-start" wrap="nowrap">
                                <Text
                                  minW="55px"
                                  flexShrink={0}
                                  fontWeight="semibold"
                                >
                                  Title:
                                </Text>

                                <Text
                                  wordBreak="break-word"
                                  whiteSpace="normal"
                                >
                                  {ticket.title}
                                </Text>
                              </Flex>

                              <Flex>
                                <Text fontWeight="semibold" minW="55px">
                                  Date:
                                </Text>
                                <Text>
                                  {new Date(ticket.createdAt).toLocaleString(
                                    "en-IN",
                                    {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      hour12: true,
                                    }
                                  )}
                                </Text>
                              </Flex>
                            </Stack>
                          </Box>
                        </Flex>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </>
            )}
          </Stack>
          {/* </TabPanel> */}

          {/* Cloud Events */}
          {/* <TabPanel p={0} pt={2}>
hello
</TabPanel>
</TabPanels> */}
        </Tabs>
      </Box>

      {activeModal === "FAQcard" && (
        <FAQModel
          isOpen={isOpen}
          onClose={onClose}
          faqs={selectedCard?.faqs || []}
          title={selectedCard?.section || "Help & Support Center"}
        />
      )}

      {activeModal === "generateTicket" && (
        <GenerateTicketModel
          isOpen={isOpen}
          onClose={onClose}
          fetchTickets={fetchTickets}
        />
      )}

      <PdfModal
        isOpen={isUserManualOpen}
        onClose={() => setIsUserManualOpen(false)}
        pdfUrl="/ArcisAI_User_Manual.pdf" // <-- place PDF in public/pdfs
      />
    </>
  );
};

export default HelpAndSupport;
