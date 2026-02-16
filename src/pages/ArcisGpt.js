import React, { useState, useEffect, useRef } from "react";
import { Keyboard } from "@capacitor/keyboard";
import {
  Avatar,
  Badge,
  Box,
  Button,
  CloseButton,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  SimpleGrid,
  Text,
  Textarea,
  Tooltip,
  useColorModeValue,
  useDisclosure,
  useMediaQuery,
  useToast,
  VStack,
} from "@chakra-ui/react";
import {
  format,
  isToday,
  isYesterday,
  subDays,
  isAfter,
  parse,
  isValid,
  set,
} from "date-fns";
import Scrollbars from "react-custom-scrollbars-2";
import { IoMdSend } from "react-icons/io";
// import { MdOutlineAttachFile } from "react-icons/md";
import theme from "../theme";
import {
  createSession,
  deleteSession,
  getAllChatBySessionId,
  getAllSession,
  getUploadUrl,
  gptChatReaction,
  renameSessionHeader,
  summarizeVideo,
  vmsAgent,
} from "../actions/aiActions";
import axios from "axios";
import MobileHeader from "../components/MobileHeader";
import { TbEdit } from "react-icons/tb";
import {
  BsThreeDots,
  BsThreeDotsVertical,
  BsWindowSidebar,
} from "react-icons/bs";
import {
  FaDownload,
  FaEdit,
  FaFilePdf,
  FaMicrophone,
  FaTh,
} from "react-icons/fa";
import { keyframes } from "@emotion/react";
import {
  FiBookOpen,
  FiFilePlus,
  FiFilm,
  FiGlobe,
  FiImage,
  FiMoreHorizontal,
  FiSearch,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";
import { useLocation } from "react-router-dom";
import jsPDF from "jspdf";
import { RiDeleteBin6Line } from "react-icons/ri";
import AiSettings from "../components/AiSettings";
import FAQModel from "../components/Modals/FAQModel";
import {
  MdImageSearch,
  MdQuestionAnswer,
  MdTipsAndUpdates,
} from "react-icons/md";
import TextareaAutosize from "react-textarea-autosize";
import { FaPaperclip, FaThumbsDown, FaThumbsUp } from "react-icons/fa6";
import { GoThumbsdown, GoThumbsup } from "react-icons/go";
import FileUploadButton from "../components/FileUploadButton";
import { AddIcon } from "@chakra-ui/icons";
import { IoChatbubblesOutline } from "react-icons/io5";
import {
  askSupportAI,
  parseDiagnostics,
  parseStreamDetails,
  submitTicket,
  Troubleshooting,
} from "../components/ChatBox";
import { features as vmsAgentFeatures } from "../FaqData/VmsAgentQuestion.js";
import { features as summarizeFeatures } from "../FaqData/SummariseData.js";

function ArcisGpt() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typingText, setTypingText] = useState("");
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  // const togglePanel = () => setIsCollapsed(!isCollapsed);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const isMobile = window.innerWidth < 992;
  const [isSending, setIsSending] = useState(false); // Track response loading
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState("");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const [aiSettingsData, setAiSettingsData] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [selectFiles, setSelectFiles] = useState([]);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [selectedModel, setSelectedModel] = useState("summarize");
  const [features, setFeatures] = useState([]);
  const selectedBgColor = useColorModeValue(
    "custom.darkModePrimary",
    "custom.primary"
  );
  const selectedTextColor = useColorModeValue(
    "custom.darkModeText",
    "custom.lightModeText"
  );
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const imageSrc = useColorModeValue(
    "/images/ArcisAiLogo.png",
    "/images/ArcisAiLogoDark.png"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const modelBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const modelButtonbg = useColorModeValue(
    theme.colors.custom.primary,
    theme.colors.custom.darkModePrimary
  );
  const modelButtonBgHover = useColorModeValue(
    theme.colors.custom.darkModePrimary,
    theme.colors.custom.primary
  );
  const modelFontColor = useColorModeValue(
    theme.colors.custom.darkModeText,
    theme.colors.custom.lightModeText
  );

  const showToast = (msg, status, toastId) => {
    if (!toast.isActive(toastId)) {
      toast({
        id: toastId,
        description: msg,
        status: status,
        duration: 1500,
        position: "bottom-center",
        isClosable: true,
      });
    }
  };
  const location = useLocation();
  const togglePanel = () => {
    if (isMobile) {
      setIsDrawerOpen(true); // Open drawer on mobile
    } else {
      setIsCollapsed(!isCollapsed); // Collapse sidebar on desktop
    }
  };

  const pulseAnimation = keyframes`
  0% {
    transform: scale(0.4);
    background-color: rgba(211, 211, 211, 0.5);
  }
  50% {
    transform: scale(0.6);
    background-color: rgba(240, 240, 240, 0.7);
  }
  100% {
    transform: scale(0.4);
    background-color: rgba(211, 211, 211, 0.5);
  }
`;

  const chatBoxRef = useRef(null);

  const userBg = useColorModeValue("custom.primary", "custom.darkModeBg");
  const userColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const leftPanelBg = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  );

  const botBg = useColorModeValue("custom.darkModeText", "custom.primary");
  const botColor = "black";

  const userName = localStorage.getItem("name");
  useEffect(() => {
    const fullText =
      selectedModel === "support"
        ? "Hello. I am the ArcisAI Stream Assistant. \nPlease let me know how I can assist you today."
        : "What can I help you with?";

    let index = 0;

    const typingInterval = setInterval(() => {
      if (index <= fullText.length) {
        setTypingText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(typingInterval);
      }
    }, 40);

    return () => clearInterval(typingInterval);
  }, [selectedModel]); // 👈 runs again whenever model changes

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  // const downloadFile = async (filePath) => {
  //   try {
  //     const fileUrl = `https://media.arcisai.io:5080/mp4/${filePath}`;
  //     const response = await axios.get(fileUrl, {
  //       responseType: "blob",
  //     });

  //     const url = window.URL.createObjectURL(new Blob([response.data]));
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.setAttribute("download", `Report-${filePath.split("/").pop()}`);

  //     document.body.appendChild(link);
  //     link.click();

  //     link.parentNode.removeChild(link);
  //   } catch (error) {
  //     console.error("Error downloading the file:", error);
  //   }
  // };

  const downloadFile = (filePath) => {
    const link = document.createElement("a");
    link.href = filePath; // Full file URL
    link.target = "_blank"; // Open in new tab if needed
    link.setAttribute("download", `Report-${filePath.split("/").pop()}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // const formatMessageText = (text) => {
  //   return text.split("\n").map((line, index) => {
  //     // Replace **text** with bold Text components
  //     const parts = line.split(/(\*\*.*?\*\*)/g).map((part, subIndex) => {
  //       if (part.startsWith("**") && part.endsWith("**")) {
  //         return (
  //           <Text
  //             as="span"
  //             key={subIndex}
  //             fontWeight="extrabold"
  //             fontSize={"lg"}
  //           >
  //             {part.replace(/\*\*/g, "")}
  //           </Text>
  //         );
  //       }
  //       return (
  //         <Text as="span" key={subIndex}>
  //           {part}
  //         </Text>
  //       );
  //     });

  //     return (
  //       <Text key={index} fontSize="sm" mb={1}>
  //         {parts}
  //       </Text>
  //     );
  //   });
  // };

  const generatePDF = (data) => {
    if (!data || (Array.isArray(data) && data.length === 0)) {
      console.error("Invalid or empty data provided for PDF generation.");
      return;
    }

    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    doc.setFontSize(16);
    doc.text("Dynamic Report", 14, 15);

    const dataArray = Array.isArray(data) ? data : [data];

    const allMainKeys = new Set();
    const nestedKeys = {};

    // Extract main keys and nested keys
    dataArray.forEach((item) => {
      if (!item || typeof item !== "object") return;

      Object.keys(item).forEach((key) => {
        if (typeof item[key] === "object" && item[key] !== null) {
          if (!nestedKeys[key]) nestedKeys[key] = new Set();
          Object.keys(item[key]).forEach((subKey) =>
            nestedKeys[key].add(subKey)
          );
        } else {
          allMainKeys.add(key);
        }
      });
    });

    // Convert nestedKeys object values from Set to Array
    Object.keys(nestedKeys).forEach((key) => {
      nestedKeys[key] = Array.from(nestedKeys[key]);
    });

    // Create headers with proper colspan
    let mainHeaders = [{ content: "Sr No", rowSpan: 2 }];
    let subHeaders = [];

    Array.from(allMainKeys).forEach((key) => {
      mainHeaders.push({ content: key, rowSpan: 2 });
    });

    Object.keys(nestedKeys).forEach((key) => {
      mainHeaders.push({ content: key, colSpan: nestedKeys[key].length });
      subHeaders.push(
        ...nestedKeys[key].map((subKey) => ({ content: subKey }))
      );
    });

    // If no nested keys exist, avoid adding an empty subheader row
    let finalHeaders =
      subHeaders.length > 0 ? [mainHeaders, subHeaders] : [mainHeaders];

    // Build table data
    let tableData = [];
    dataArray.forEach((item, index) => {
      if (!item) return;

      const rowData = [
        index + 1, // Sr No
        ...Array.from(allMainKeys).map((key) =>
          typeof item[key] === "object"
            ? JSON.stringify(item[key])
            : item[key] ?? ""
        ), // Main data
      ];

      // Process nested keys in a structured manner
      Object.keys(nestedKeys).forEach((key) => {
        nestedKeys[key].forEach((subKey) => {
          let value =
            item[key] && item[key][subKey] !== undefined
              ? item[key][subKey]
              : "";

          // If value is an object, convert it to a readable string
          if (typeof value === "object" && value !== null) {
            value = JSON.stringify(value);
          }

          rowData.push(value);
        });
      });

      tableData.push(rowData);
    });

    // Render the table
    doc.autoTable({
      head: finalHeaders,
      body: tableData,
      startY: 25,
      theme: "grid",
      styles: {
        fontSize: 10,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [22, 160, 133],
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [240, 240, 240] },
      tableWidth: "auto",
      margin: { left: 10, right: 10 },
      didParseCell: (data) => {
        // Modify nested JSON values to display on separate lines
        if (data.row.index !== undefined && typeof data.cell.raw === "string") {
          try {
            const cellData = JSON.parse(data.cell.raw);
            if (
              cellData.avg !== undefined &&
              cellData.max !== undefined &&
              cellData.min !== undefined
            ) {
              // Format avg, max, min on separate lines
              data.cell.text = [
                `Avg: ${cellData.avg}`,
                `Max: ${cellData.max}`,
                `Min: ${cellData.min}`,
              ];
            }
          } catch (e) {
            // If parsing fails, keep the original text
          }
        }
      },
    });

    doc.save("Dynamic_Report.pdf");
  };

  const extractImageUrls = (text) => {
    const regex = /(https?:\/\/[^\s]+?\.(jpg|jpeg|png|gif))/g;
    return text.match(regex) || [];
  };

  const formatMessageText = (data) => {
    if (typeof data === "string") {
      return data.split("\n").map((line, index) => {
        const parts = line.split(/(\*\*.*?\*\*)/g).map((part, subIndex) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <Text as="span" key={subIndex} fontWeight="bold" fontSize="md">
                {part.replace(/\*\*/g, "")}
              </Text>
            );
          }
          return (
            <Text as="span" key={subIndex}>
              {part}
            </Text>
          );
        });

        return (
          <Text key={index} fontSize="sm" mb={1}>
            {parts}
          </Text>
        );
      });
    } else if (typeof data === "object" && data !== null) {
      const dataArray = Array.isArray(data) ? data : [data];

      return (
        <>
          {/* <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th>SR No</Th>
                <Th>Camera Name</Th>
                <Th>Event Type</Th>
                <Th>Image URL</Th>
                <Th>Timestamp</Th>
              </Tr>
            </Thead>
            <Tbody>
              {dataArray.map((item, index) => (
                <Tr key={index}>
                  <Td>{index + 1}</Td>
                  <Td>{item.cameraname || "N/A"}</Td>
                  <Td>{item.eventType || "N/A"}</Td>
                  <Td>
                    <a
                      href={item.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.imageUrl || "N/A"}
                    </a>
                  </Td>
                  <Td>{item.timeStamp || "N/A"}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table> */}
          <Box
            p={4}
            borderRadius="lg"
            bgGradient="linear(to-r, purple.500, purple.800)"
            boxShadow="xl"
            textAlign="center"
            display={"flex"}
            flexDirection={"column"}
            alignItems={"center"}
          >
            <Icon as={FaFilePdf} boxSize={12} color="white" mb={4} />
            <Text fontSize="lg" fontWeight="bold" color="white">
              Your PDF is ready! 🚀
            </Text>
            <Text fontSize="md" color="gray.200" mb={4}>
              Click the button below to download your document.
            </Text>
            <Button
              colorScheme="blackAlpha"
              variant="solid"
              size="lg"
              color={"white"}
              fontWeight="bold"
              borderRadius="full"
              _hover={{ bg: "purple.700", transform: "scale(1.05)" }}
              _active={{ transform: "scale(0.95)" }}
              px={8}
              onClick={() => generatePDF(data)}
              gap={2}
            >
              <Icon as={FaDownload} />
              {!isMobile && <>Download PDF</>}
            </Button>
          </Box>
        </>
      );
    } else {
      return <Text fontSize="sm">{String(data)}</Text>;
    }
  };

  const [isTTSEnabled, setIsTTSEnabled] = useState(false); // State for TTS toggle

  // Function to toggle TTS
  const toggleTTS = () => {
    const newState = !isTTSEnabled;
    setIsTTSEnabled(newState);

    // Stop ongoing speech immediately if TTS is being turned off
    if (!newState && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const sendMessage = async (customInput, fromMic = false) => {
    const trimmedInput = (customInput || input).trim();
    if (!trimmedInput) return;
    stopRecording();
    setIsPressed(false);
    setIsSending(true);

    setUploadedUrl("");
    let uploadedFileUrls = "";
    // ✅ STEP 1: Upload files first (if any)
    if (selectFiles.length > 0) {
      const uploadPromises = selectFiles.map(async (file) => {
        try {
          const fileUrlResponse = await getUploadUrl(file);
          console.log("File uploaded:", file.name, fileUrlResponse.url);
          if (fileUrlResponse && fileUrlResponse.url) {
            uploadedFileUrls = fileUrlResponse.url; // ✅ local variable
            setUploadedUrl(fileUrlResponse.url);
            console.log("✅ Uploaded file URL:", uploadedFileUrls);
          } else {
            showToast("Image upload failed for one of the files.", "error");
          }
        } catch (uploadErr) {
          console.error("Upload failed for:", file.name, uploadErr);
        }
      });

      // ✅ WAIT for all uploads to finish before continuing
      await Promise.all(uploadPromises);

      // ✅ Clear selected files after upload
      setSelectFiles([]);
    }

    const userMessage = {
      text: trimmedInput,
      sender: "user",
      uploadedMedia: uploadedFileUrls || null,
    };
    setMessages((prevMessages) => [...prevMessages, userMessage]);

    setInput("");
    setUploadedUrl(""); // ✅ reset after message is sent
    setMessages((prevMessages) => [
      ...prevMessages,
      { text: "Typing...", sender: "bot" },
    ]);

    try {
      let response = "";
      let ai;
      switch (selectedModel) {
        case "vmsAgent":
          response = await vmsAgent(trimmedInput, sessionId);
          break;

        case "support": {
          ai = await askSupportAI(trimmedInput, sessionId);

          if (!ai || ai.error) {
            response = {
              intent: "error",
              message: ai?.error || "Support error",
            };
            break;
          }
          // STREAM DETAILS
          if (ai.intent === "get_stream_details") {
            response = {
              intent: "get_stream_details",
              text: parseStreamDetails(ai.data),
              image: ai.data?.lastImage || null,
              deviceId: ai.data?.deviceId,
              message: ai.message || "", // <-- ADD THI
            };

            if (String(ai.data?.status).toLowerCase() === "offline") {
              response.diagnostics = ai.data?.auto_software_check
                ? parseDiagnostics(ai.data.auto_software_check)
                : null;

              response.followup = Troubleshooting.start(
                ai.data.name || "",
                ai.data.deviceId || ""
              );
              response.intent = "troubleshoot_start";
            }
            break;
          }
          // LIST CAMERAS
          if (ai.intent === "list_cameras_by_status") {
            response = {
              intent: "list_cameras",
              data: ai.data || [],
              message: ai.message || "Here’s the list of devices as requested",
            };
            break;
          }
          // FAQ
          if (ai.intent === "faq") {
            response = {
              intent: "faq",
              data: {
                question: ai.data?.faq?.question || "",
                answer: ai.data?.faq?.answer || [],
                section: ai.data?.faq?.section || "",
              },
              message: ai.message || "",
            };
            break;
          }
          // FALLBACK
          response = {
            intent: ai.intent,
            text: ai.message || "I did not understand your question.",
          };
          break;
        }

        default:
          response = await summarizeVideo(
            trimmedInput,
            sessionId,
            uploadedFileUrls
          );
          break;
      }

      // console.log("response", response);
      // const response = await vmsAgent(trimmedInput, sessionId);
      // console.log("Response from summarizeVideo:", response);

      if (selectedModel === "support") {
        // FAQ
        if (response.intent === "faq") {
          const f = response.data;

          setMessages((prev) => [
            ...prev.slice(0, -1),
            {
              sender: "bot",
              text:
                `${response.message || ""}\n\n` + // <--- SHOW MESSAGE
                `${f.question}\n\n` +
                f.answer.map((a) => `• ${a}`).join("\n") +
                `\n\nCategory: ${f.section}`,
            },
          ]);
          return;
        }

        // LIST CAMERAS
        if (response.intent === "list_cameras") {
          setMessages((prev) => [
            ...prev.slice(0, -1),
            {
              sender: "bot",
              text:
                `${response.message || ""}\n\n` + // <--- FIXED
                response.data
                  .map((c) => `• ${c.name || c.deviceId} — ${c.status}`)
                  .join("\n"),
            },
          ]);
          return;
        }

        // STREAM DETAILS + TROUBLESHOOT
        if (
          response.intent === "get_stream_details" ||
          response.intent === "troubleshoot_start"
        ) {
          let mergedText = "";
          let mergedImage = null;
          let mergedOptions = null;
          let mergedTicket = null;

          // Start with message
          mergedText += `${response.message || ""}\n\n`; // <--- FIXED

          // ① DETAILS
          if (response.text) {
            mergedText += response.text + "\n\n";
            if (response.image) mergedImage = response.image;
          }

          // ② DIAGNOSTICS
          if (response.diagnostics) {
            const diagText = `Power connection: ${response.diagnostics.power}
Internet connection: ${response.diagnostics.internet}
Cloud DVR service: ${response.diagnostics.media}`.trim();

            mergedText += "Diagnostics:\n" + diagText + "\n\n";
          }

          // ③ FOLLOWUP
          if (response.followup) {
            const followText = response.followup.find((m) => m.text)?.text;
            const followOptions = response.followup.find(
              (m) => m.options
            )?.options;

            if (followText) mergedText += followText + "\n\n";
            if (followOptions) mergedOptions = followOptions;
          }

          // ④ TICKET
          if (response.ticketSuggestion?.show_cta) {
            mergedTicket = {
              hint: response.ticketSuggestion,
              camera: { label: response.deviceId, value: response.deviceId },
            };
          }

          // FINAL BUBBLE
          setMessages((prev) => [
            ...prev.slice(0, -1),
            {
              sender: "bot",
              type: mergedOptions
                ? "options"
                : mergedTicket
                  ? "ticket"
                  : "text",
              text: mergedText.trim(), // <--- FIXED
              image: mergedImage || null,
              options: mergedOptions || null,
              ticketData: mergedTicket || null,
              isTroubleshoot: true,
            },
          ]);
          return;
        }

        // OPTIONS
        if (response.intent === "options") {
          setMessages((prev) => [
            ...prev.slice(0, -1),
            {
              sender: "bot",
              type: "options",
              text: `${response.message || ""}\n\n${response.message}`, // <--- FIXED
              options: response.options,
            },
          ]);
          return;
        }

        // RADIO
        if (response.intent === "radio") {
          setMessages((prev) => [
            ...prev.slice(0, -1),
            {
              sender: "bot",
              type: "radio",
              text: `${response.message || ""}\n\n${response.message}`, // <--- FIX
              options: response.options,
            },
          ]);
          return;
        }

        // TICKET
        if (response.intent === "ticket") {
          setMessages((prev) => [
            ...prev.slice(0, -1),
            {
              sender: "bot",
              type: "ticket",
              text: response.message || "", // <-- FIX
              ticketData: response.ticketData,
            },
          ]);
          return;
        }

        // FALLBACK
        if (response.text) {
          setMessages((prev) => [
            ...prev.slice(0, -1),
            {
              sender: "bot",
              text: `${response.message || ""}\n\n${response.text}`, // <--- FIX
            },
          ]);
          return;
        }
      }

      // Check for 404 status or specific API error
      if (response.message?.status === 404) {
        const errorMessage = "Please Subscribe Your Camera.";
        setMessages((prevMessages) => [
          ...prevMessages.slice(0, -1),
          {
            text: errorMessage,
            sender: "bot",
          },
        ]);
        // Speak only if TTS is enabled
        if (isTTSEnabled) speakText(errorMessage, fromMic);
        return;
      }

      if (!response?.data) {
        const message =
          "Something went wrong. Please try again after some time.";
        setMessages((prevMessages) => [
          ...prevMessages.slice(0, -1),
          { text: message, sender: "bot" },
        ]);
        if (isTTSEnabled) speakText(message, fromMic);
        return;
      }

      // Handle empty/none response
      if (
        response?.success === true &&
        response?.data?.response === null &&
        response?.data?.media === null &&
        response?.data?.response_type === "none"
      ) {
        const message = "No relevant information was found for your query.";
        setMessages((prevMessages) => [
          ...prevMessages.slice(0, -1),
          { text: message, sender: "bot" },
        ]);
        if (isTTSEnabled) speakText(message, fromMic);
        return;
      }

      // Extract AI settings data
      if (response.data?.response?.detection_type) {
        setAiSettingsData({
          deviceId: response.data.response.device_id,
          detectionType: response.data.response.detection_type,
          enable: response.data.response.enabled,
          lightAlert: response.data.response.light_alert,
          audioAlert: response.data.response.audio_alert,
        });
      } else {
        setAiSettingsData(null);
      }
      // Destructure the response data
      const {
        response: text = "",
        file_path: responseFilePath,
        media: responseMedia = null,
      } = response.data || {};

      // Speak only if TTS is enabled
      if (isTTSEnabled) speakText(text, fromMic);

      const safeText =
        typeof text === "string" ? text : text ? JSON.stringify(text) : "";

      // ✅ Extract images from text
      const imageUrls = extractImageUrls(safeText);
      // 👇 extract "+N more" count if it exists
      const moreMatch = safeText.match(/(\d+)\s+more/i);
      const moreCount = moreMatch ? parseInt(moreMatch[1], 10) : 0;

      const mediaUrls = Array.isArray(responseMedia)
        ? responseMedia
        : responseMedia?.split(",").map((url) => url.trim()) || [];

      const botMessage = response.data.response.detection_type
        ? {
          text:
            `${response.data.response.detection_type} setttings updated successfully.` ||
            "There might be some network issue.",
          sender: "bot",
          filePath: responseFilePath,
          videoUrls: mediaUrls,
          imageUrls: imageUrls,
          moreCount: moreCount,
        }
        : response.data.response_type === "camera_setting"
          ? {
            text:
              typeof response.data.response === "string"
                ? response.data.response // Directly use string messages (e.g., "Successfully updated brightness to 50.")
                : response.data.response &&
                  typeof response.data.response === "object" &&
                  !Array.isArray(response.data.response)
                  ? `Value of ${Object.entries(response.data.response)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(", ")}`
                  : "There might be some network issue.",
            sender: "bot",
            filePath: responseFilePath,
            videoUrls: mediaUrls,
            imageUrls: imageUrls,
            moreCount: moreCount,
          }
          : {
            text: text || "There might be some network issue.",
            sender: "bot",
            filePath: responseFilePath,
            videoUrls: mediaUrls,
            imageUrls: imageUrls,
            moreCount: moreCount,
          };

      setMessages((prevMessages) => [...prevMessages.slice(0, -1), botMessage]);
    } catch (error) {
      console.error("Error in summarizeVideo:", error);

      const errorMessage =
        error.response?.data?.error ||
        error.response.data.message ||
        error.message ||
        "Something went wrong. Please try again.";

      setMessages((prevMessages) => [
        ...prevMessages.slice(0, -1),
        {
          text: errorMessage,
          sender: "bot",
        },
      ]);

      // Speak only if TTS is enabled
      if (isTTSEnabled) speakText(errorMessage);
    } finally {
      setIsSending(false); // Enable send button after response
    }
  };

  // const sendMessage = async () => {
  //   const trimmedInput = input.trim();
  //   if (!trimmedInput) return;

  //   const userMessage = { text: trimmedInput, sender: "user" };
  //   setMessages((prevMessages) => [...prevMessages, userMessage]);

  //   setInput("");

  //   setMessages((prevMessages) => [
  //     ...prevMessages,
  //     { text: "Typing...", sender: "bot" },
  //   ]);

  //   try {
  //     const response = await summarizeVideo(trimmedInput, sessionId);
  //     console.log("Response from summarizeVideo:", response);

  //     // Check for 404 status or specific API error
  //     if (response.message?.status === 404) {
  //       setMessages((prevMessages) => [
  //         ...prevMessages.slice(0, -1),
  //         {
  //           text: "Please Subscribe Your Camera.",
  //           sender: "bot",
  //         },
  //       ]);
  //       return;
  //     }

  //     // Destructure the response data
  //     const {
  //       response: text = "",
  //       file_path: responseFilePath,
  //       media: responseMedia = null,
  //     } = response.data || {};

  //     speakText(text);

  //     // Handle multiple media URLs (assuming they are comma-separated or an array)
  //     const mediaUrls = Array.isArray(responseMedia)
  //       ? responseMedia
  //       : responseMedia?.split(",").map((url) => url.trim()) || [];

  //     // Construct the bot message
  //     const botMessage = {
  //       text: text || "There might be some network issue.",
  //       sender: "bot",
  //       filePath: responseFilePath,
  //       videoUrls: mediaUrls, // Store multiple video URLs
  //     };

  //     // Update messages with the bot's response
  //     setMessages((prevMessages) => [...prevMessages.slice(0, -1), botMessage]);
  //   } catch (error) {
  //     console.error("Error in summarizeVideo:", error);

  //     // Handle errors
  //     const errorMessage =
  //       error.response?.data?.error ||
  //       error.message ||
  //       "Something went wrong. Please try again.";

  //     setMessages((prevMessages) => [
  //       ...prevMessages.slice(0, -1),
  //       {
  //         text: errorMessage,
  //         sender: "bot",
  //       },
  //     ]);
  //   }
  // };

  // new version gpt code

  const handleAddSession = async () => {
    try {
      setIsDrawerOpen(false); // Close drawer on mobile
      setIsCollapsed(false);
      const response = await createSession();
      const tempSession = {
        sessionId: response.sessionId,
        sessionHeader: "New Session...", // temporary name
        sessionDate: new Date().toISOString(), // fallback date
      };
      // Add the new session temporarily
      setSessions((prev) => [tempSession, ...prev]);

      setSessionId(response.sessionId);
      handleSessionClick(response.sessionId);
      // console.log("Response from createSession:", response);.
      setTimeout(() => {
        getAllSessions(); // fetch real data after short delay
      }, 1000);
    } catch (error) {
      console.error("Error creating session:", error);
    }
  };

  const getAllSessions = async () => {
    try {
      const response = await getAllSession();
      setSessions(response.sessions);

      console.log("Response from getAllSessions:", response);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      return [];
    }
  };

  const handleSessionClick = async (sessionId) => {
    try {
      setSessionId(sessionId);
      const response = await getAllChatBySessionId(sessionId); // Fetch chat data for the session
      // console.log("Response from getAllChatBySessionId:", response);

      const formattedMessages = response.reduce((acc, message) => {
        // Assuming videoUrls is an array of video URLs, if present, in the message object
        const videoUrls = message.videoUrls || []; // Default to an empty array if no videoUrls are present
        const filePath = message.file_path || message.filePath || null; // 👈 capture file path if present

        const safeAnswer =
          typeof message.answer === "string"
            ? message.answer
            : message.answer
              ? JSON.stringify(message.answer)
              : "";

        // extract image URLs from the answer text
        const imageUrls = extractImageUrls(safeAnswer);

        const moreMatch = safeAnswer.match(/(\d+)\s+more/i);
        const moreCount = moreMatch ? parseInt(moreMatch[1], 10) : 0;

        acc.push(
          {
            text: message.question,
            sender: "user",
            uploadedMedia: message.uploadedMedia || null, // 👈 add uploaded media to user message
          },
          // {
          //   text: message.answer.replace(/\n/g, "\n"),
          //   sender: "bot",
          //   videoUrls: videoUrls, // Add videoUrls to the bot's response if present
          // }
          {
            _id: message._id,
            text:
              typeof message.answer === "string" && message.answer !== "text"
                ? message.answer.replace(/\n/g, "\n")
                : message.answer, // Keep as is if it's an object or matches "text"
            sender: "bot",
            videoUrls: videoUrls, // Add videoUrls to the bot's response if present
            filePath: filePath, // 👈 add filePath to bot message
            imageUrls: imageUrls, // extracted image URLs
            moreCount: moreCount, // 👈 add it here, // 👈 add it here
            reaction:
              message.reaction === true || message.reaction === "true"
                ? true
                : message.reaction === false || message.reaction === "false"
                  ? false
                  : null,
          }
        );
        return acc;
      }, []);

      // Update the messages state with the correctly formatted messages
      setMessages(formattedMessages);
      setIsDrawerOpen(false); // Close drawer on session selection
      // console.log("Formatted Messages:", formattedMessages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
    }
  };

  useEffect(() => {
    getAllSessions();
    // console.log("0123", messages);
  }, [messages]);

  useEffect(() => {
    if (!sessionId) {
      handleAddSession(); // Ensure a fresh session on first load
    }
  }, []);

  const bgColor = useColorModeValue(
    theme.colors.custom.darkModeText,
    theme.colors.custom.darkModeBg
  );

  //
  //
  //

  // Voice Over in GPT

  // // Create an instance of SpeechRecognition
  // const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  // const recognition = new SpeechRecognition();

  // // Set the recognition properties
  // recognition.continuous = true;
  // recognition.lang = "en-US";
  // recognition.interimResults = true;

  // // Start the voice recognition when the button is clicked
  // const startVoiceInput = () => {
  //   recognition.start();
  // };

  // // Handle the result of the voice input
  // recognition.onresult = (event) => {
  //   const transcript = event.results[event.results.length - 1][0].transcript;
  //   setInput(transcript);
  // };
  const [isPressed, setIsPressed] = useState(false); // State for press status
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecognitionActive, setIsRecognitionActive] = useState(false);
  const [speechTimeout, setSpeechTimeout] = useState(null);
  const SpeechRecognition =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  let recognition = null;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = "en-US";
    recognition.interimResults = true;
  } else {
    console.warn("Speech recognition is not supported in this browser.");
  }

  const startRecording = () => {
    if (!recognition || isRecognitionActive || isSpeaking) return;
    recognition.start();
    setIsPressed(true);
    setIsRecognitionActive(true);
  };

  const stopRecording = () => {
    if (!recognition || !isRecognitionActive) return;
    setIsPressed(false);
    recognition.stop();
    setIsRecognitionActive(false);
  };

  if (recognition) {
    recognition.onresult = (event) => {
      let transcript = "";
      let isFinal = false;

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          isFinal = true;
        }
      }

      transcript = transcript.replace(/summarise/gi, "summarize");
      setInput(transcript);

      if (speechTimeout) clearTimeout(speechTimeout);
      if (isFinal) {
        const timeout = setTimeout(() => {
          sendMessage(transcript, true);
        }, 1500);
        setSpeechTimeout(timeout);
      }
    };

    recognition.onend = () => {
      setIsRecognitionActive(false);
      if (!isSpeaking && isPressed) {
        // console.log("Restarting mic because button is still pressed");
        startRecording();
      } else {
        console.log(
          "Not restarting mic. isPressed:",
          isPressed,
          "isSpeaking:",
          isSpeaking
        );
      }
    };

    recognition.onerror = (event) => {
      console.error("Recognition error:", event.error);
      setIsRecognitionActive(false);
      setIsSpeaking(false);
      stopRecording();

      switch (event.error) {
        case "not-allowed":
          showToast(
            "Microphone access denied. Please enable mic permissions in your browser.",
            "error",
            "notAllowed"
          );
          break;
        case "network":
          console.error("Network error or browser not supported.");
          break;
        default:
          console.error(`Speech recognition error: ${event.error}`);
      }
    };
  }

  // text to speech

  // Function to convert text to speech
  const speakText = (text, fromMic = false) => {
    if (!window.speechSynthesis) {
      console.warn("SpeechSynthesis API is not supported in this browser.");
      return;
    }
    stopRecording(); // Always stop mic before TTS
    setIsSpeaking(true);

    let cleanedText = "";

    // Safety check: Convert non-string to string
    if (typeof text === "string") {
      cleanedText = text;
    } else if (typeof text === "object") {
      // Optional: Convert object to readable JSON or default message
      cleanedText = JSON.stringify(text) || "There is a response.";
    } else if (typeof text === "undefined" || text === null) {
      cleanedText = "No response received.";
    } else {
      cleanedText = String(text);
    }

    // console.log("Speaking:", cleanedText);

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = "en-US"; // Set language
    utterance.rate = 1; // Set speed (1 is normal)
    utterance.pitch = 1; // Set pitch (1 is normal)

    // After speaking, restart mic
    utterance.onend = () => {
      // console.log("Finished speaking.");
      setIsSpeaking(false);
      if (fromMic) {
        setTimeout(() => {
          if (!isRecognitionActive) {
            console.log("Restarting mic because message was from mic.");
            startRecording();
          } else {
            console.log("Recognition already active. Skipping restart.");
          }
        }, 500);
      } else {
        console.log("Message was from manual input, not restarting mic.");
      }
    };

    // Speak the text
    window.speechSynthesis.speak(utterance);
  };

  //
  //
  //

  // Date functions for sidebar

  // Function use to Converts a date string in "dd-MM-yyyy" format into a JavaScript Date object
  const parseSessionDate = (dateString) => {
    const parsedDate = parse(dateString, "yyyy-MM-dd", new Date());
    return parsedDate;
  };

  // Function is use for  date comparisons to filter sessions and organize them based on when they occurred
  const categorizeSessions = (sessions) => {
    const today = new Date();
    const sevenDaysAgo = subDays(today, 7);
    const thirtyDaysAgo = subDays(today, 30);

    return {
      today: sessions.filter((s) => isToday(parseSessionDate(s.sessionDate))),
      yesterday: sessions.filter((s) =>
        isYesterday(parseSessionDate(s.sessionDate))
      ),
      last7Days: sessions.filter(
        (s) =>
          isAfter(parseSessionDate(s.sessionDate), sevenDaysAgo) &&
          !isToday(parseSessionDate(s.sessionDate)) &&
          !isYesterday(parseSessionDate(s.sessionDate))
      ),
      last30Days: sessions.filter(
        (s) =>
          isAfter(parseSessionDate(s.sessionDate), thirtyDaysAgo) &&
          isAfter(sevenDaysAgo, parseSessionDate(s.sessionDate))
      ),
      older: sessions.filter((s) =>
        isAfter(thirtyDaysAgo, parseSessionDate(s.sessionDate))
      ),
    };
  };

  // Categorizing sessions
  const groupedSessions = categorizeSessions(sessions);

  // function to Delete Session
  const handleDeleteSession = async (sessionId) => {
    try {
      const response = await deleteSession(sessionId);
      onClose();
      if (sessionId === sessionId) {
        setMessages([]);
        setSessionId(null);
      }
      showToast(response.message, "success", "sucess");
      getAllSessions();
    } catch (error) {
      console.error("Error deleting session:", error);
      showToast(error.message, "error", "eror");
    }
  };

  const handleRenameSession = async (sessionId, newName) => {
    const maxLength = 50;
    const trimmedName = newName.trim();
    const nameRegex = /^[a-zA-Z0-9\s-_]+$/; // allows letters, numbers, spaces, dashes, underscores

    if (!trimmedName) {
      showToast("Session name cannot be empty.", "error", "blank");
      return;
    }

    if (trimmedName.length > maxLength) {
      showToast(
        `Session name cannot exceed ${maxLength} characters.`,
        "error",
        "maxLength"
      );
      return;
    }

    if (!nameRegex.test(trimmedName)) {
      showToast(
        "Session name contains invalid characters.",
        "error",
        "name_regex"
      );
      return;
    }

    try {
      const response = await renameSessionHeader(sessionId, newName);
      showToast(response.message, "success");
      setIsEditing(false);
      getAllSessions();
    } catch (error) {
      console.error("Error renaming session:", error);
      showToast(error.message, "error");
    }
  };

  useEffect(() => {
    const showListener = Keyboard.addListener("keyboardWillShow", (info) => {
      console.log("Keyboard is opening, height:", info.keyboardHeight);
      // Optional: Scroll view, update layout, set state, etc.
    });

    const hideListener = Keyboard.addListener("keyboardWillHide", () => {
      console.log("Keyboard is closing");
      // Optional: Reset layout, scroll, etc.
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  useEffect(() => {
    if (selectedModel === "vmsAgent") {
      setFeatures(vmsAgentFeatures);
    } else {
      // default case: summarize OR no selection
      setFeatures(summarizeFeatures);
    }
  }, [selectedModel]);

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const handleReaction = async (chatId, reactionValue) => {
    try {
      setMessages((prev) =>
        prev.map((msg) => {
          // toggle: if clicked same reaction again → unset (null)
          const newReaction =
            msg._id === chatId
              ? msg.reaction === reactionValue
                ? null
                : reactionValue
              : msg.reaction;
          return msg._id === chatId ? { ...msg, reaction: newReaction } : msg;
        })
      );

      console.log("Reaction sent:", { chatId, reactionValue });

      // Send updated reaction to backend (true, false, or null)
      const selectedMsg = messages.find((msg) => msg._id === chatId);
      const newReaction =
        selectedMsg?.reaction === reactionValue ? null : reactionValue;

      await gptChatReaction(chatId, newReaction);
    } catch (error) {
      console.error("Reaction failed:", error);
    }
  };

  const handleOptionClick = (option) => {
    if (!option) return;

    const value = option.value;
    // STEP 1: POWER CHECK
    if (Troubleshooting.step === "power_check") {
      const result = Troubleshooting.answerPower(value === "power_yes");

      let finalText = "";
      let finalOptions = null;
      let finalTicket = null;

      // Merge ALL bot messages
      result.messages.forEach((m) => {
        if (m.text) finalText += `**${m.text}**\n\n`; // <-- BOLD
        if (m.options) finalOptions = m.options;
      });

      // Add ticket CTA **inside same bubble**
      if (result.done && value === "power_no") {
        finalTicket = {
          hint: {
            show_cta: true,
            title_suggestion: `Issue with ${Troubleshooting.camera.label}`,
            description_suggestion: "Power issue detected.",
          },
          camera: Troubleshooting.camera,
          hwChecks: Troubleshooting.getAnswers(),
        };
      }

      // ONE SINGLE BUBBLE ONLY
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          type: finalOptions ? "options" : finalTicket ? "ticket" : "text",
          text: finalText.trim(), // 🔥 ALWAYS show question text
          options: finalOptions || null, // 🔥 show options under text
          ticketData: finalTicket || null,
          isTroubleshoot: true,
        },
      ]);

      return;
    }
    // STEP 2: LIGHT CHECK
    if (Troubleshooting.step === "light_check") {
      const result = Troubleshooting.answerLight(value === "light_stable");

      let finalText = "";
      let finalOptions = null;
      let finalTicket = null;

      // Merge all messages
      result.messages.forEach((m) => {
        if (m.text) finalText += `**${m.text}**\n\n`; // <-- BOLD
        if (m.options) finalOptions = m.options;
      });

      if (result.done) {
        const answers = Troubleshooting.getAnswers(); // { power: true/false, light: stable/blinking }
        const hwSummary = `
🧰 Hardware checks
• Is your camera getting power?: ${answers[0].answer}
• Is the yellow light stable or blinking?: ${answers[1].answer}
`.trim();

        finalTicket = {
          hint: {
            show_cta: true,
            title_suggestion: `Issue with ${Troubleshooting.camera.label}`,
            description_suggestion: hwSummary,
          },
          camera: Troubleshooting.camera,
          hwChecks: answers,
        };
      }

      // ONE SINGLE BUBBLE ONLY
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          type: finalOptions ? "options" : finalTicket ? "ticket" : "text",
          text: finalText.trim(), // 🔥 ALWAYS show question text
          options: finalOptions || null,
          ticketData: finalTicket || null,
          isTroubleshoot: true,
        },
      ]);

      if (result.done) Troubleshooting.reset();
      return;
    }
  };

  const handleGenerateTicket = async (ticketData) => {
    if (!ticketData) return;

    const result = await submitTicket({
      title: ticketData.hint,
      cameraName: ticketData.camera,
      hardwareChecks: ticketData.hardwareChecks || Troubleshooting.getAnswers(),
      conversation_id: sessionId,
    });

    console.log("🎫 Ticket Result →", result);

    if (result.success) {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "🎟️ Your ticket has been created successfully!" },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "❌ Failed to create ticket. Try again later." },
      ]);
    }
  };

  return (
    <Box
      height={{ base: "85vh", md: "85vh" }}
      maxW="100%"
      mx="auto"
      // pl={6}
      // pr={6}
      p={3}
      pr={{ base: "3", md: "3", lg: "8" }}
      mt={{ base: "4", md: "16", lg: "0" }}
      display="flex"
      flexDirection="row"
    // mb={{ base: "20", md: 0 }}
    >
      {/* Left Panel */}
      {!isMobile && location.pathname !== "/multiscreen" && (
        <Box
          width={isCollapsed ? "0" : "20%"}
          // height={'80'}
          transition="width 0.3s ease"
          overflow="hidden"
          overflowY={"auto"}
          display={isCollapsed ? "none" : "flex"}
          flexDirection="column"
          gap={2}
          p={4}
          pt={0}
          css={{
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": {
              display: "none",
            },
          }}
        >
          <Flex
            justifyContent="space-between"
            alignItems="center"
            position={"sticky"}
            top={0}
            zIndex={999}
            bg={bgColor}
          >
            <Button
              variant="unstyled"
              onClick={togglePanel}
              fontSize={{ base: "xl", md: "lg" }}
            >
              <BsWindowSidebar />
            </Button>
            <Tooltip label="New Session" placement="bottom">
              <Button p={0} variant="ghost" onClick={handleAddSession}>
                <TbEdit />
              </Button>
            </Tooltip>
          </Flex>
          {/* {sessions
            .filter((session) => session.sessionHeader) // Filter sessions with sessionHeader
            .map((session, index) => (
              <Box
                key={index}
                p={3}
                borderRadius="md"
                bg={sessionId === session.sessionId ? leftPanelBg : null}
                color={sessionId === session.sessionId ? "black" : null}
                cursor="pointer"
                _hover={{ bg: "gray.200", color: "black" }}
                onClick={() => handleSessionClick(session.sessionId)}
              >
                <Text>{session.sessionHeader}</Text>
              </Box>
            ))} */}
          <Scrollbars
            autoHide
            style={{ height: "calc(100vh - 30vh)" }}
            renderThumbVertical={({ style, ...props }) => (
              <div
                {...props}
                style={{
                  ...style,
                  backgroundColor: theme.colors.custom.secondaryTextColor, // Customize scrollbar color here
                  borderRadius: "8px",
                  width: "3px",
                  zIndex: "9999",
                }}
              />
            )}
          >
            {/* Display Grouped Sessions */}
            {Object.entries(groupedSessions).map(
              ([category, sessions]) =>
                sessions.length > 0 && (
                  <Box key={category} mr={3}>
                    <Text
                      fontWeight="semibold"
                      fontSize="md"
                      color={textColor}
                      p={2}
                      borderBottom="1px solid gray"
                    >
                      {category === "today"
                        ? "Today"
                        : category === "yesterday"
                          ? "Yesterday"
                          : category === "last7Days"
                            ? "Last 7 Days"
                            : category === "last30Days"
                              ? "Last 30 Days"
                              : "Older"}
                    </Text>

                    {/* {sessions
                      .filter((session) => session.sessionHeader)
                      .map((session, index) => (
                        <Box
                          key={index}
                          p={2}
                          mt={2}
                          borderRadius="md"
                          bg={
                            sessionId === session.sessionId ? leftPanelBg : null
                          }
                          color={
                            sessionId === session.sessionId ? "black" : null
                          }
                          cursor="pointer"
                          _hover={{ bg: "gray.200", color: "black" }}
                          onClick={() => handleSessionClick(session.sessionId)}
                        >
                          <Text>{session.sessionHeader}</Text>
                          <Text fontSize="sm" color="gray.500">
                            {format(
                              parseSessionDate(session.sessionDate),
                              "dd MMM yyyy"
                            )}
                          </Text>
                        </Box>
                      ))} */}

                    {sessions
                      .filter((session) => session.sessionHeader)
                      .map((session, index) => (
                        <Box
                          key={index}
                          p={2}
                          mt={2}
                          borderRadius="8px"
                          bg={
                            sessionId === session.sessionId ? leftPanelBg : null
                          }
                          color={
                            sessionId === session.sessionId
                              ? secondaryTextColor
                              : null
                          }
                          cursor="pointer"
                          _hover={{ bg: "gray.200", color: "black" }}
                          onClick={() => handleSessionClick(session.sessionId)}
                          onMouseEnter={() => setHoveredIndex(index)}
                          onMouseLeave={() => setHoveredIndex(null)}
                        >
                          <Flex align="center" justify="space-between">
                            {isEditing && sessionId === session.sessionId ? (
                              <Input
                                autoFocus
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onBlur={() => {
                                  if (
                                    newName.trim() !== session.sessionHeader
                                  ) {
                                    handleRenameSession(
                                      session.sessionId,
                                      newName
                                    );
                                  } else {
                                    setIsEditing(false); // Exit editing mode if no change
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (
                                    e.key === "Enter" &&
                                    newName.trim() !== session.sessionHeader
                                  ) {
                                    handleRenameSession(
                                      session.sessionId,
                                      newName
                                    );
                                  } else if (e.key === "Enter") {
                                    setIsEditing(false); // Exit editing mode if no change
                                  }
                                }}
                              />
                            ) : (
                              <Text
                                isTruncated
                                // textOverflow="clip"
                                maxW="88%"
                                color={textColor}
                                title={session.sessionHeader}
                              >
                                {session.sessionHeader}
                              </Text>

                              //  <Text fontSize="sm" color="gray.500">
                              //   {format(
                              //     parseSessionDate(session.sessionDate),
                              //     "dd MMM yyyy"
                              //   )}
                              // </Text>
                            )}

                            {hoveredIndex === index && ( // Show menu only on hover
                              <Menu>
                                <MenuButton
                                  as={IconButton}
                                  icon={
                                    <BsThreeDots
                                      color={
                                        sessionId === session.sessionId
                                          ? "black"
                                          : "black"
                                      }
                                    />
                                  }
                                  variant="unstyled"
                                  mr={"-10px"}
                                  size="xs"
                                  // _hover={{ bg: "gray.300" }}
                                  onClick={(e) => e.stopPropagation()} // Prevents parent onClick
                                />
                                <MenuList
                                  fontSize={"12px"}
                                  minW={"150px"}
                                  p={"8px"}
                                  // borderRadius={"lg"}
                                  // _hover={{ borderRadius: "lg" }}
                                  color={textColor}
                                >
                                  <MenuItem
                                    icon={<FaEdit size={18} />}
                                    onClick={() => {
                                      setSessionId(session.sessionId); // Set sessionId
                                      setNewName(session.sessionHeader); // Set newName
                                      setIsEditing(true); // Set isEditing
                                    }}
                                    _hover={{ bg: "custom.primary" }}
                                  >
                                    Rename
                                  </MenuItem>
                                  <MenuItem
                                    icon={
                                      <RiDeleteBin6Line size={18} color="red" />
                                    }
                                    color={"red"}
                                    onClick={() => {
                                      setActiveModal("delete");
                                      setSessionId(session.sessionId); // Set sessionId
                                      onOpen(); // Open the modal
                                    }}
                                    _hover={{ bg: "custom.primary" }}
                                  >
                                    Delete
                                  </MenuItem>
                                </MenuList>
                              </Menu>
                            )}
                          </Flex>
                        </Box>
                      ))}
                  </Box>
                )
            )}
          </Scrollbars>
        </Box>
      )}

      {/* chat history Drawer for Mobile */}
      <Drawer
        isOpen={isDrawerOpen}
        placement="left"
        onClose={() => setIsDrawerOpen(false)}
      >
        <DrawerOverlay />
        <DrawerContent pt={6}>
          <DrawerHeader p={2} bg={useColorModeValue(null, "custom.darkModeBg")}>
            <Button variant="ghost" onClick={handleAddSession}>
              <TbEdit style={{ marginRight: "8px" }} />
              New Session
            </Button>
            <DrawerCloseButton pt={10} variant={"solid"} />
          </DrawerHeader>

          <DrawerBody bg={useColorModeValue(null, "custom.darkModeBg")}>
            <Flex flexDirection="column" gap={2}>
              {Object.entries(groupedSessions).map(
                ([category, sessions]) =>
                  sessions.length > 0 && (
                    <Box key={category}>
                      <Text
                        fontWeight="bold"
                        fontSize="md"
                        color="gray.600"
                        p={1}
                        borderBottom="1px solid gray"
                      >
                        {category === "today"
                          ? "Today"
                          : category === "yesterday"
                            ? "Yesterday"
                            : category === "last7Days"
                              ? "Last 7 Days"
                              : category === "last30Days"
                                ? "Last 30 Days"
                                : "Older"}
                      </Text>

                      {sessions
                        .filter((session) => session.sessionHeader)
                        .map((session, index) => (
                          <Box
                            key={index}
                            p={2}
                            mt={2}
                            borderRadius="8px"
                            bg={
                              sessionId === session.sessionId
                                ? leftPanelBg
                                : null
                            }
                            color={
                              sessionId === session.sessionId ? "black" : null
                            }
                            cursor="pointer"
                            _hover={{ bg: "gray.200", color: "black" }}
                            onClick={() =>
                              handleSessionClick(session.sessionId)
                            }
                            onMouseEnter={() => setHoveredIndex(index)}
                            onMouseLeave={() => setHoveredIndex(null)}
                          >
                            <Flex align="center" justify="space-between">
                              {isEditing && sessionId === session.sessionId ? (
                                <Input
                                  autoFocus
                                  value={newName}
                                  onChange={(e) => setNewName(e.target.value)}
                                  onBlur={() => {
                                    if (
                                      newName.trim() !== session.sessionHeader
                                    ) {
                                      handleRenameSession(
                                        session.sessionId,
                                        newName
                                      );
                                    } else {
                                      setIsEditing(false); // Exit editing mode if no change
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (
                                      e.key === "Enter" &&
                                      newName.trim() !== session.sessionHeader
                                    ) {
                                      handleRenameSession(
                                        session.sessionId,
                                        newName
                                      );
                                    } else if (e.key === "Enter") {
                                      setIsEditing(false); // Exit editing mode if no change
                                    }
                                  }}
                                />
                              ) : (
                                <Text
                                  isTruncated
                                  // textOverflow="clip"
                                  maxW={{ base: "100%", md: "88%" }}
                                  title={session.sessionHeader}
                                >
                                  {session.sessionHeader}
                                </Text>

                                //  <Text fontSize="sm" color="gray.500">
                                //   {format(
                                //     parseSessionDate(session.sessionDate),
                                //     "dd MMM yyyy"
                                //   )}
                                // </Text>
                              )}

                              {hoveredIndex === index && ( // Show menu only on hover
                                <Menu>
                                  <MenuButton
                                    as={IconButton}
                                    icon={
                                      <BsThreeDots
                                        color={
                                          sessionId === session.sessionId
                                            ? "black"
                                            : "black"
                                        }
                                      />
                                    }
                                    variant="unstyled"
                                    mr={"-10px"}
                                    size="xs"
                                    // _hover={{ bg: "gray.300" }}
                                    onClick={(e) => e.stopPropagation()} // Prevents parent onClick
                                  />
                                  <MenuList
                                    fontSize={"12px"}
                                    minW={"150px"}
                                    p={"8px"}
                                    // borderRadius={"lg"}
                                    // _hover={{ borderRadius: "lg" }}
                                    color={textColor}
                                  >
                                    <MenuItem
                                      icon={<FaEdit size={18} />}
                                      onClick={(e) => {
                                        e.stopPropagation(); // Prevent parent click event
                                        setSessionId(session.sessionId);
                                        setNewName(session.sessionHeader); // Set newName
                                        setIsEditing(true);
                                      }}
                                      _hover={{ bg: "custom.primary" }}
                                    >
                                      Rename
                                    </MenuItem>
                                    <MenuItem
                                      icon={
                                        <RiDeleteBin6Line
                                          size={18}
                                          color="red"
                                        />
                                      }
                                      color={"red"}
                                      _hover={{ bg: "custom.primary" }}
                                      onClick={(e) => {
                                        e.stopPropagation(); // Prevent drawer to close
                                        setActiveModal("delete");
                                        setSessionId(session.sessionId); // Set sessionId
                                        onOpen(); // Open the modal
                                      }}
                                    >
                                      Delete
                                    </MenuItem>
                                  </MenuList>
                                </Menu>
                              )}
                            </Flex>
                          </Box>
                        ))}
                    </Box>
                  )
              )}
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      {/* Right Panel: Chat */}
      <Box
        flex="1"
        display="flex"
        flexDirection="column"
        pl={isMobile ? null : isCollapsed ? 0 : 4}
        transition="padding 0.3s ease"
      >
        <MobileHeader title="ArcisGPT" />
        {isCollapsed ? (
          <Flex justifyContent={"space-between"}>
            <Flex
              // justifyContent="space-between"
              alignItems="center"
              mb={0}
              pl={{ base: 1, md: 4 }}
              mt={{ base: 3, md: -1 }}
            // boxShadow="sm"
            >
              <Button
                variant="unstyled"
                onClick={togglePanel}
                fontSize={{ base: "xl", md: "lg" }}
                mt={{ base: 1, md: 0 }}
              >
                <BsWindowSidebar />
              </Button>
              {!isMobile && (
                <Button
                  p={0}
                  variant="unstyled"
                  onClick={handleAddSession}
                  size="lg"
                >
                  <TbEdit />
                </Button>
              )}
              <Image
                src={imageSrc}
                alt="ArcisGPT Logo"
                width="120px" // Set width instead of boxSize
                height="auto" // Maintain aspect ratio
                // margin={"0 0 0 auto"}
                objectFit={"contain"}
                userSelect="none"
                draggable="false"
              />
            </Flex>
            <Flex alignItems={"center"}>
              <Icon
                mt={{ base: "4", md: "-3" }}
                color={secondaryTextColor}
                onClick={toggleTTS}
                style={{
                  fontSize: "24px",
                  cursor: "pointer",
                  background: "none",
                  border: "none",
                }}
              >
                {isTTSEnabled ? <FiVolume2 /> : <FiVolumeX />}
              </Icon>
            </Flex>
            {/* <Image src="./images/ChatPlusArcis.png" alt="ArcisGPT Logo" /> */}
          </Flex>
        ) : (
          // Header Section
          <>
            <Flex mt={{ base: "2", md: "0" }} justifyContent={"space-between"}>
              <Flex mt={{ base: "2", md: "2" }} alignItems={"center"}>
                {isMobile && (
                  <Button
                    variant="unstyled"
                    onClick={togglePanel}
                    fontSize={{ base: "xl", md: "lg" }}
                  >
                    <BsWindowSidebar />
                  </Button>
                )}
                <Image
                  src={imageSrc}
                  alt="ArcisGPT Logo"
                  width="120px" // Set width instead of boxSize
                  height="auto" // Maintain aspect ratio
                  // boxSize={"120px"}
                  // margin={"0 0 0 auto"}
                  objectFit={"contain"}
                  userSelect="none"
                  draggable="false"
                />
              </Flex>
              <Flex alignItems={"center"}>
                <Icon
                  color={secondaryTextColor}
                  onClick={toggleTTS}
                  style={{
                    fontSize: "24px",
                    cursor: "pointer",
                    background: "none",
                    border: "none",
                  }}
                >
                  {isTTSEnabled ? <FiVolume2 /> : <FiVolumeX />}
                </Icon>
              </Flex>
            </Flex>
          </>
        )}

        {/* Chat Section */}
        <Box
          ref={chatBoxRef}
          flex="1"
          overflowY="auto"
          mt={4}
          position="relative"
          css={{
            "&::-webkit-scrollbar": { display: "none" },
            "-ms-overflow-style": "none",
            "scrollbar-width": "none",
          }}
          whiteSpace="pre-wrap" // For chat responses
          wordBreak="break-word"
          ml={isMobile ? "0" : "2%"}
          mr={isMobile ? "0" : "2%"}
        >
          {messages.length === 0 ? (
            <Flex
              justify="center"
              align="center"
              height="100%"
              flexDirection={"column"}
            >
              {!selectedFeature && (
                <Text
                  fontSize="lg"
                  fontWeight="bold"
                  textAlign="center"
                  className="wave-text"
                >
                  {typingText || " "}
                </Text>
              )}
              {!selectedFeature && (
                <Flex
                  wrap="wrap"
                  gap={3}
                  mt={5}
                  justify="center"
                  display={{ base: "flex", md: "flex", lg: "flex" }}
                >
                  {features.length > 0 &&
                    features.map((feature, idx) => {
                      const isSelected =
                        selectedFeature?.title === feature.title;
                      return (
                        <Button
                          key={idx}
                          variant="outline"
                          borderRadius="full"
                          borderColor={borderColor}
                          // color={textColor}
                          size="sm"
                          fontWeight="medium"
                          px={4}
                          py={2}
                          transition="all 0.2s"
                          color={isSelected ? selectedTextColor : textColor}
                          bg={isSelected ? selectedBgColor : "transparent"}
                          _hover={{
                            // bg: borderColor,
                            // color: useColorModeValue("white", "gray.900"),
                            transform: "translateY(-2px)",
                            boxShadow: "md",
                          }}
                          // **Updated onClick Handler for Toggle Behavior**
                          onClick={() => {
                            if (isSelected) {
                              // If the button is already selected, deselect it (set to null or undefined)
                              setSelectedFeature(null);
                            } else {
                              // Otherwise, select the new feature
                              setSelectedFeature(feature);
                            }
                          }}
                        >
                          {feature.title}
                        </Button>
                      );
                    })}
                </Flex>
              )}
            </Flex>
          ) : (
            <Flex direction="column" gap={4}>
              {messages.map((msg, index) => (
                <Flex
                  key={msg._id || index}
                  justify={msg.sender === "user" ? "flex-end" : "flex-start"}
                >
                  {msg.sender === "bot" && (
                    <Image
                      src={"./images/GptResponse.png"}
                      // boxSize={"35px"}
                      w={"35px"}
                      h={"35px"}
                      mt={2}
                    />
                  )}

                  <Flex
                    flexDirection={"column"}
                    // maxW="60%"
                    w={"100%"}
                    align={msg.sender === "user" ? "flex-end" : "flex-start"}
                  >
                    {/* 🖼️ Uploaded image — shown clean, without background */}
                    {msg.sender === "user" &&
                      (msg.uploadedMedia || uploadedUrl) && (
                        <Box
                          // mb={2}
                          pr={3}
                          pb={2}
                          borderRadius="lg"
                          overflow="hidden"
                          maxW="320px"
                          cursor="pointer"
                        // onClick={() =>
                        //   window.open(
                        //     msg.uploadedMedia || uploadedUrl,
                        //     "_blank"
                        //   )
                        // }
                        >
                          <Image
                            src={msg.uploadedMedia || uploadedUrl}
                            alt="Uploaded preview"
                            w="100%"
                            h="auto"
                            borderRadius="lg"
                            objectFit="cover"
                          />
                        </Box>
                      )}

                    {/* Message Box */}
                    <Box
                      p={3}
                      mx={3}
                      borderRadius="md"
                      maxW="60%"
                      bg={msg.sender === "user" ? userBg : botBg}
                      color={msg.sender === "user" ? userColor : botColor}
                    >
                      {/* 🖼️ If bot sent multiple images */}
                      {/* {msg.sender === "bot" ? (
                      formatMessageText(msg.text)
                    ) : (
                      <Text fontSize="sm">{msg.text}</Text>
                    )} */}

                      {/* 🖼️ If bot sent multiple images */}
                      {msg.imageUrls && msg.imageUrls.length > 0 ? (
                        <>
                          {/* {msg.text.length > 0 && formatMessageText(msg.text)} */}
                          <SimpleGrid
                            // mt={3}
                            columns={{ base: 3, sm: 3, md: 4 }}
                            spacing={1}
                          >
                            {msg.imageUrls.map((url, i) => {
                              const isLast =
                                i === msg.imageUrls.length - 1 &&
                                msg.moreCount > 0;
                              return (
                                <Box
                                  key={i}
                                  position="relative"
                                  borderRadius="lg"
                                  overflow="hidden"
                                  cursor="pointer"
                                  //   _hover={{
                                  //    transform: "scale(1.03)",
                                  //    transition: "0.2s",
                                  //  }}
                                  onClick={() => window.open(url, "_blank")}
                                >
                                  <Image
                                    src={url}
                                    alt={`Alert ${i + 1}`}
                                    w="100%"
                                    h="100%"
                                    objectFit="cover"
                                  />
                                  {/* 👇 Overlay "+31" if more images exist */}
                                  {isLast && (
                                    <Box
                                      position="absolute"
                                      top={0}
                                      left={0}
                                      w="100%"
                                      h="100%"
                                      bg="rgba(0,0,0,0.6)"
                                      display="flex"
                                      alignItems="center"
                                      justifyContent="center"
                                      onClick={() => downloadFile(msg.filePath)}
                                    >
                                      <Text
                                        color="white"
                                        fontSize="2xl"
                                        fontWeight="bold"
                                      >
                                        +{msg.moreCount}
                                      </Text>
                                    </Box>
                                  )}
                                </Box>
                              );
                            })}
                          </SimpleGrid>
                        </>
                      ) : (
                        <>
                          {msg.sender === "bot" ? (
                            formatMessageText(msg.text)
                          ) : (
                            <Text
                              fontSize="sm"
                              color={
                                msg.sender === "user" ? userColor : botColor
                              }
                            >
                              {msg.text}
                            </Text>
                          )}
                        </>
                      )}

                      {/*Support OPTIONS (YES/NO etc)*/}
                      {(msg.type === "options" ||
                        msg.type === "options_with_ticket") &&
                        Array.isArray(msg.options) && (
                          <Flex gap={3} wrap="wrap">
                            {msg.options.map((opt, i) => (
                              <Button
                                key={i}
                                size="sm"
                                borderRadius="full"
                                onClick={() => handleOptionClick(opt)}
                                variant="outline"
                              >
                                {opt.label}
                              </Button>
                            ))}
                          </Flex>
                        )}

                      {/*support TICKET CTA */}
                      {msg.ticketData && (
                        <Box
                          p={3}
                          borderRadius="md"
                          bg="purple.50"
                          border="1px solid #805AD5"
                        >
                          {/* Suggested Title */}
                          {msg.ticketData.hint?.title_suggestion && (
                            <Text
                              fontSize="sm"
                              fontWeight="bold"
                              color="purple.700"
                              mb={1}
                            >
                              {msg.ticketData.hint.title_suggestion}
                            </Text>
                          )}

                          {/* Suggested Description */}
                          {msg.ticketData.hint?.description_suggestion && (
                            <Text fontSize="xs" color="purple.600" mb={3}>
                              {msg.ticketData.hint.description_suggestion}
                            </Text>
                          )}

                          <Button
                            size="sm"
                            colorScheme="purple"
                            width="100%"
                            borderRadius="full"
                            onClick={() =>
                              handleGenerateTicket({
                                ...msg.ticketData,
                                hardwareChecks: Troubleshooting.getAnswers(),
                              })
                            }
                          >
                            Generate Support Ticket
                          </Button>
                        </Box>
                      )}

                      {msg?.filePath && (
                        <Box mt={2}>
                          <Text
                            fontSize="sm"
                            color="blue.500"
                            fontWeight="bold"
                            cursor="pointer"
                            onClick={() => downloadFile(msg.filePath)}
                          >
                            Download PDF Report
                          </Text>
                        </Box>
                      )}

                      {msg.videoUrls &&
                        msg.videoUrls.length > 0 &&
                        msg.videoUrls.map(
                          (videoUrl, idx) =>
                            videoUrl && (
                              // Ensure each individual videoUrl is not null or empty
                              <Box mt={4} key={idx}>
                                <video
                                  controls
                                  width="100%"
                                  style={{
                                    borderRadius: "8px",
                                    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                                  }}
                                >
                                  <source src={videoUrl} type="video/mp4" />{" "}
                                  Your browser does not support the video tag.
                                </video>
                              </Box>
                            )
                        )}

                      {/* ✅ Reaction Buttons (Only for Bot) */}
                      {msg.sender === "bot" && msg.text !== "Typing..." && (
                        <Flex
                          mt={3}
                          gap={4}
                          justify="flex-start"
                          align="center"
                          transition="all 0.2s ease-in-out"
                        >
                          <Tooltip
                            label="Good response"
                            hasArrow
                            bg="gray.700"
                            color="white"
                          >
                            <Box
                              as="button"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                              p={2}
                              borderRadius="full"
                              bg={
                                msg.reaction === true
                                  ? "green.100"
                                  : "transparent"
                              } // highlight if selected
                              _hover={{
                                bg: "green.50",
                                transform: "scale(1.1)",
                              }}
                              _active={{
                                bg: "green.100",
                                transform: "scale(0.95)",
                              }}
                              transition="all 0.2s ease"
                              onClick={() => handleReaction(msg._id, true)}
                            >
                              <GoThumbsup
                                size="20px"
                                color={msg.reaction === true ? "green" : "gray"}
                              />
                            </Box>
                          </Tooltip>

                          <Tooltip
                            label="Bad response"
                            hasArrow
                            bg="gray.700"
                            color="white"
                          >
                            <Box
                              as="button"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                              p={2}
                              borderRadius="full"
                              bg={
                                msg.reaction === false
                                  ? "red.100"
                                  : "transparent"
                              } // highlight if selected
                              _hover={{
                                bg: "red.50",
                                transform: "scale(1.1)",
                              }}
                              _active={{
                                bg: "red.100",
                                transform: "scale(0.95)",
                              }}
                              transition="all 0.2s ease"
                              onClick={() => handleReaction(msg._id, false)}
                            >
                              <GoThumbsdown
                                size="20px"
                                color={msg.reaction === false ? "red" : "gray"}
                              />
                            </Box>
                          </Tooltip>
                        </Flex>
                      )}
                    </Box>
                  </Flex>
                  {/* {msg.sender === "user" && (
                    <Avatar
                      name={userName}
                      bg={"#9678E1"}
                      // size={"md"}
                      //  boxSize={"40px"}
                      // mt={2}
                    />
                  )} */}
                </Flex>
              ))}
            </Flex>
          )}
        </Box>

        {/* added for open canvas through GPT */}
        {aiSettingsData && (
          <AiSettings
            deviceId={aiSettingsData.deviceId}
            detectionType={aiSettingsData.detectionType}
            enable={aiSettingsData.enable}
            lightAlert={aiSettingsData.lightAlert}
            audioAlert={aiSettingsData.audioAlert}
          />
        )}

        {/* Input Section */}
        <Box
          mt={4}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
          flexDirection={"column"}
          width={"100%"}
        >
          {messages?.length === 0 && (
            <>
              {isMobile ? (
                selectedFeature && (
                  <Flex
                    wrap="wrap"
                    justify="flex-start"
                    align="flex-start"
                    mt={1}
                    gap={1}
                    w="100%"
                  >
                    {selectedFeature?.tasks?.map((task, id) => (
                      <Text
                        key={id}
                        fontSize={{ base: "xs", md: "sm" }}
                        color={secondaryTextColor}
                        border="1px solid"
                        borderColor={borderColor}
                        px={3}
                        py={1}
                        borderRadius="full"
                        mr={2}
                        mb={1}
                        cursor="pointer"
                        onClick={() => setInput(task.title || task)}
                        _hover={{
                          bg: "gray.50",
                          borderColor: "purple.300",
                          color: "purple.600",
                        }}
                      >
                        {task.title || task}
                      </Text>
                    ))}
                  </Flex>
                )
              ) : (
                <SimpleGrid
                  // mt={3}
                  columns={{ base: 1, sm: 2, md: 3 }}
                  spacing={4}
                  w="100%"
                  mb={2}
                >
                  {selectedFeature?.tasks?.map((task, idx) => (
                    <Box
                      key={idx}
                      p={4}
                      borderWidth="1px"
                      borderRadius="xl"
                      boxShadow="sm"
                      transition="all 0.2s"
                      _hover={{
                        transform: "translateY(-4px)",
                        boxShadow: "md",
                      }}
                      cursor="pointer"
                      display="flex"
                      flexDirection="column"
                      justifyContent="space-between"
                      maxH="90px"
                      onClick={() => setInput(task.title || task)}
                    >
                      <Flex align="center" mb={2} gap={2}>
                        <Text
                          fontSize="sm"
                          fontWeight="medium"
                          color={textColor}
                          mt="auto"
                          noOfLines={2}
                        >
                          {task.title || task}
                        </Text>
                      </Flex>

                      {task.icon && (
                        <Image
                          src={task.icon}
                          alt={task.type || "task icon"}
                          boxSize="16px"
                          opacity={0.8}
                        />
                      )}

                      <Text fontSize="xs" color={secondaryTextColor}>
                        {selectedFeature.title || "Task"}
                      </Text>
                    </Box>
                  ))}
                </SimpleGrid>
              )}
            </>
          )}

          <Box
            p={2}
            borderRadius="8px"
            borderColor={secondaryTextColor}
            width={"100%"}
            border={"1px"}
            _hover={{
              borderColor: focusColor,
              boxShadow: `0 0 0 0.3px ${focusColor}`,
            }}
            _focusWithin={{
              borderColor: focusColor,
              boxShadow: `0 0 0 0.35px ${focusColor}`,
            }}
          >
            {/* File Preview Section */}
            {selectFiles.length > 0 && (
              <Flex mt={0} wrap="wrap" gap={2}>
                {selectFiles.map((file, index) => (
                  <Box
                    key={index}
                    display="flex"
                    alignItems="center"
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="lg"
                    p={2}
                    w="fit-content"
                    boxShadow="sm"
                  >
                    {/* Thumbnail or Icon */}
                    {file.type.startsWith("image/") ? (
                      <Box
                        as="img"
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        boxSize="40px"
                        borderRadius="md"
                        objectFit="cover"
                        mr={2}
                      />
                    ) : (
                      <Box
                        bg="gray.100"
                        borderRadius="md"
                        p={2}
                        mr={2}
                        fontSize="sm"
                      >
                        <Image
                          src="./favicon.ico"
                          alt="file icon"
                          boxSize="24px"
                        />
                      </Box>
                    )}

                    {/* File name and type */}
                    <Box>
                      <Text fontWeight="medium" fontSize="sm" noOfLines={1}>
                        {file.name}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        {Math.round(file.size / 1024)} KB
                      </Text>
                    </Box>

                    {/* Remove file button */}
                    <CloseButton
                      size="sm"
                      ml={2}
                      onClick={() => {
                        setSelectFiles((prevFiles) =>
                          prevFiles.filter((_, i) => i !== index)
                        );
                      }}
                    />
                  </Box>
                ))}
              </Flex>
            )}

            <Input
              as={TextareaAutosize} // Use TextareaAutosize
              maxRows={isMobile ? 2 : 4}
              autoFocus
              placeholder={isPressed ? "Listening..." : "Ask Me Anything..."}
              border={"none"}
              value={input}
              mt={selectFiles.length > 0 ? 3 : 0}
              // h="2.5rem"
              // pl="2.5rem"
              // pr="74px"
              resize="none" // Prevent resizing
              overflow="auto" // Prevent scrollbars
              onChange={(e) => {
                const updatedValue = e.target.value.replace(
                  /summarise/gi,
                  "summarize"
                );
                setInput(updatedValue);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !isSending) {
                  e.preventDefault();

                  sendMessage();
                }
              }}
              css={{
                "&::-webkit-scrollbar": {
                  display: "none",
                },
              }}
              // _focus={{
              //   borderColor: focusColor,
              //   boxShadow: ` 0 0 0 0.35px ${focusColor}`,
              // }}
              // _hover={{
              //   boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
              //   borderColor: focusColor, // keep border unchanged
              // }}
              _placeholder={{
                color: secondaryTextColor,
                // fontSize: "15px",
              }}
            />

            <Flex
              mt={2}
              align={"center"}
              justify={"space-between"}
              width={"100%"}
              px={1}
              gap={2}
            >
              <Flex align="center" gap={5}>
                <Menu>
                  <MenuButton
                    as={IconButton}
                    icon={<AddIcon boxSize={4} />}
                    variant="unstyled"
                    p={0}
                    m={0}
                    minW="unset"
                  />

                  <MenuList
                    p="6px"
                    borderRadius="16px"
                    boxShadow="lg"
                    minW="230px"
                  >
                    {/* ---- FIRST ITEM ---- */}
                    <MenuItem borderRadius="10px" fontSize="15px">
                      <FileUploadButton setSelectFiles={setSelectFiles} />
                    </MenuItem>

                    <MenuDivider my="6px" />

                    {/* ---- OTHER ITEMS ---- */}

                    <MenuItem
                      icon={<FiFilm size={18} />}
                      borderRadius="10px"
                      fontSize="15px"
                      onClick={() => setSelectedModel("summarize")}
                    >
                      Summarization
                    </MenuItem>

                    <MenuItem
                      icon={<MdImageSearch size={18} />}
                      borderRadius="10px"
                      fontSize="15px"
                      onClick={() => setSelectedModel("vmsAgent")}
                    >
                      Agent (0.5)
                    </MenuItem>

                    <MenuItem
                      icon={<IoChatbubblesOutline size={18} />}
                      borderRadius="10px"
                      fontSize="15px"
                      onClick={() => setSelectedModel("support")}
                    >
                      Support
                    </MenuItem>
                  </MenuList>
                </Menu>

                <Tooltip label="Suggestion" hasArrow>
                  {/* <Box
                  // ref={iconRef} // ✅ for auto focus
                  tabIndex={0} // ✅ make it focusable
                  role="button" // ✅ semantic for screen readers
                  onClick={() => {
                    setActiveModal("suggestion");
                    onOpen();
                  }}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  _focus={{ boxShadow: "outline" }} // ✅ visible focus ring
                > */}
                  <IconButton
                    icon={<MdTipsAndUpdates size={20} />}
                    // boxSize={5}
                    onClick={() => {
                      setActiveModal("suggestion");
                      onOpen();
                    }}
                    cursor="pointer"
                    variant={"unstyled"}
                    display={"flex"}
                    alignItems={"center"}
                    p={0} // Remove padding
                    m={0} // Remove margin
                    h="auto" // Remove fixed height
                    w="auto" // Remove fixed width
                    minW="unset" // Unset Chakra's min width default
                  // color="gray.500"
                  />
                  {/* </Box> */}
                </Tooltip>
                {selectedModel && (
                  <Box
                    position="relative"
                    display="inline-block"
                    role="group" // enables hover behavior
                  >
                    <Badge
                      px={2}
                      py={1}
                      colorScheme="purple"
                      borderRadius="full"
                      display="flex"
                      alignItems="center"
                      gap={1}
                      fontSize="xs"
                      cursor="default"
                      fontWeight={"normal"}
                    >
                      {selectedModel}
                      <CloseButton
                        size="xs"
                        sizeIcon="5px"
                        onClick={() => setSelectedModel(null)}
                        ml={1}
                        _hover={{ bg: "purple.100" }}
                        transition="opacity 0.2s ease-in-out"
                        // 👇 responsive visibility
                        opacity={{ base: 1, md: 0 }}
                        _groupHover={{ md: { opacity: 1 } }}
                      />
                    </Badge>
                  </Box>
                )}
                {selectedFeature && (
                  <Flex maxW="60%" align="center">
                    <Badge
                      px={2}
                      py={1}
                      borderRadius="full"
                      colorScheme="purple"
                      fontSize="xs"
                      fontWeight="normal"
                      display="flex"
                      alignItems="center"
                      gap={1}
                      maxW="100%"
                      whiteSpace="normal"
                      wordBreak="break-word"
                    >
                      <Text noOfLines={1}>{selectedFeature.title}</Text>

                      <CloseButton
                        size="xs"
                        ml={1}
                        _hover={{ bg: "purple.100" }}
                      />
                    </Badge>
                  </Flex>
                )}
              </Flex>

              <Flex align="center" gap={2}>
                {/* Button with press and release functionality */}
                <Box
                  position="relative"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  {/* Background circle */}
                  {isPressed && (
                    <Box
                      position="absolute"
                      width="64px"
                      height="64px"
                      borderRadius="full"
                      animation={`${pulseAnimation} 1s infinite ease-in-out`}
                      zIndex={-1} // Send it behind the icon
                    />
                  )}
                  {/* Icon */}
                  {SpeechRecognition && (
                    <IconButton
                      isDisabled={isSending}
                      icon={<FaMicrophone />}
                      onClick={() => {
                        if (isRecognitionActive) {
                          stopRecording(); // Properly updates both states
                        } else {
                          startRecording();
                        }
                      }}
                      color={isRecognitionActive ? "red.500" : "#9678E1"}
                      cursor="pointer"
                      variant={"unstyled"}
                      display={"flex"}
                      alignItems={"center"}
                      p={0} // Remove padding
                      m={0} // Remove margin
                      h="auto" // Remove fixed height
                      w="auto" // Remove fixed width
                      minW="unset" // Unset Chakra's min width default
                    />
                  )}
                </Box>
                {/* Send Button */}
                <IconButton
                  aria-label="Send Message"
                  icon={<IoMdSend size={20} />}
                  onClick={() => sendMessage()} // Add this!
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage();
                  }}
                  isDisabled={isSending} // Properly disable button
                  variant={"unstyled"}
                  display={"flex"}
                  alignItems={"center"}
                  p={0} // Remove padding
                  m={0} // Remove margin
                  h="auto" // Remove fixed height
                  w="auto" // Remove fixed width
                  minW="unset" // Unset Chakra's min width default
                />
              </Flex>
            </Flex>
          </Box>
        </Box>

        {activeModal === "suggestion" && (
          <FAQModel
            // ✅ FAQ Modal triggered by left icon
            isOpen={isOpen}
            onClose={onClose}
            title="Arcis Gpt Suggestion "
            faqs={features.map((feature) => ({
              question: feature.title,
              answer: (
                <VStack align="start" spacing={2}>
                  {/*<Text fontWeight="semibold">{feature.description}</Text>*/}
                  {feature.tasks?.map((task, idx) => (
                    <Text
                      key={idx}
                      as="span"
                      cursor="pointer"
                      _hover={{
                        textDecoration: "underline",
                        color: "blue.500",
                      }}
                      onClick={() => {
                        setInput(task);
                        onClose();
                      }}
                    >
                      • {task}
                    </Text>
                  ))}
                </VStack>
              ),

              note: feature.note,
            }))}
            modelType="suggestion"
          />
        )}
      </Box>

      {/* Delete Confirmation Modal */}
      {activeModal === "delete" && (
        <Modal isOpen={isOpen} onClose={onClose} isCentered size={"lg"}>
          <ModalOverlay bg={modalOverlayBg} />
          <ModalContent
            borderRadius="8px" // Add border radius for rounded corners
            boxShadow={modalBoxShadow}
            // boxShadow="lg"
            w={{ base: "90%", md: "100%", lg: "100%" }}
            // bg={useColorModeValue(
            //   theme.colors.custom.lightModeBg,
            //   theme.colors.custom.darkModeBg
            // )}
            bg={modelBg}
            color={textColor}
            maxW="656px"
          >
            <ModalHeader
              textAlign="center"
              p={1}
              mt={2}
              fontSize={"md"}
              fontWeight="bold"
            // color={useColorModeValue("black", "white")}
            >
              Delete chat?
            </ModalHeader>
            <ModalBody>
              <Flex direction="column">
                <Text
                  color={secondaryTextColor}
                  textAlign="center"
                  mt={3}
                  fontSize="md"
                >
                  Are you sure you want to delete this Session? <br />
                  This action cannot be undone.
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
                direction={"row"}
                alignItems="center"
                justifyContent="center"
                w="100%"
                gap={4}
              >
                <Button
                  onClick={onClose}
                  w="144px"
                  h={"34px"}
                  whiteSpace="normal" // allows wrapping only if needed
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
                  w="144px"
                  h={"34px"}
                  whiteSpace="normal"
                  background={modelButtonbg}
                  color={textColor}
                  fontWeight="normal"
                  _hover={{
                    backgroundColor: modelButtonBgHover,
                    color: modelFontColor,
                  }}
                  onClick={() => handleDeleteSession(sessionId)}
                  borderRadius={"8px"}
                >
                  Delete
                </Button>
              </Flex>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
    </Box>
  );
}

export default ArcisGpt;
