import React, { useEffect, useState } from "react";
import {
  Box,
  Select,
  Text,
  IconButton,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverBody,
  Grid,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  useColorModeValue,
  Flex,
  Spinner,
  Image,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalCloseButton,
  ModalBody,
  useDisclosure,
  Input,
  Button,
  Tooltip,
  useToast,
  Skeleton,
  SkeletonCircle,
  Badge,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  RadioGroup,
  Stack,
  Radio,
  useBreakpointValue,
  Center,
  TableContainer,
  VStack,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionIcon,
  AccordionPanel,
  Icon,
} from "@chakra-ui/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@chakra-ui/icons";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import CustomCard from "../components/CustomCard";
import {
  getAllCameras,
  getPlanByDevieId,
  getTokenByDeviceId,
} from "../actions/cameraActions";
import {
  getAllReports,
  getHourlyReports,
  getReports,
  getTabluarReport,
} from "../actions/alertActions";
import { IoDownloadOutline, IoPlayCircleOutline } from "react-icons/io5";
import { jsPDF } from "jspdf"; // Import jsPDF for PDF generation
import "jspdf-autotable"; // Ensure this is imported to extend jsPDF
import MobileHeader from "../components/MobileHeader";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import LineChart from "../components/LineChart";
import PieChart from "../components/PieChart";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import theme from "../theme";
import { FiCalendar } from "react-icons/fi";
import NoReportFound from "../components/NoReportFound";
import {
  MdCalendarToday,
  MdLocationOn,
  MdOutlineFileDownload,
  MdOutlineSlowMotionVideo,
} from "react-icons/md";
import { TbDeviceCctv } from "react-icons/tb";
import { FaFilePdf, FaFileExcel } from "react-icons/fa6";
import JessibucaPlayer from "react-jessibuca";
import { getSDCardData, getSdCardStatus } from "../actions/settingsActions";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";

const Reports = () => {
  const today = new Date(); // Get today's date
  const [selectedDevice, setSelectedDevice] = useState("");
  const [cameras, setCameras] = useState([]);
  const [reports, setReports] = useState({});
  const [tabluarReport, setTabluarReport] = useState([]);
  const [selectedDate, setSelectedDate] = useState();
  const [loading, setLoading] = useState(false);
  const [tabularLoading, setTabularLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedEventType, setSelectedEventType] = useState("");
  const { isOpen, onOpen, onClose } = useDisclosure(); // Chakra UI modal hooks
  const [modalImageUrl, setModalImageUrl] = useState("");
  const [modalPreviewUrl, setModalPreviewUrl] = useState("");
  const [uniqueDeviceSNs, setUniqueDeviceSNs] = useState([]);
  const [hourReport, setHourReport] = useState([]);
  const [jumpPage, setJumpPage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [sdCardData, setSdCardData] = useState([]);
  const [cloudData, setCloudData] = useState([]);
  const [previewType, setPreviewType] = useState(""); // 'sd' or 'cloud'
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [deviceTokens, setDeviceTokens] = useState({});

  const toast = useToast();
  const [now, setNow] = useState(Date.now()); // use to get current time which is use for preview button
  const navigate = useNavigate();
  // const [downloadType, setDownloadType] = useState("pdf"); // Default to CSV
  const offlineImage = useColorModeValue("/images/offline-alert-light.png", "/images/offline-alert-dark.png")

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");

  const radioColor = useColorModeValue(
    "custom.darkModePrimary",
    "custom.primary"
  );

  const tableHeaderColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const tableBorderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const width = useBreakpointValue({ base: "100%" });
  const getResponsivePlayerStyle = () => ({
    width,
    height: "auto",
    aspectRatio: "16 / 9",
    borderRadius: "8px",
  });
  const selectBgColor = useColorModeValue("#FCFCFC", "#231F1F");

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );

  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const spinnerColor = useColorModeValue(
    theme.colors.custom.darkModePrimary,
    theme.colors.custom.primary
  );

  const accordioBgColor = useColorModeValue(
    theme.colors.custom.dashboardCardLight,
    theme.colors.custom.dashboardCardDark
  );

  const [scope, setScope] = useState("current"); // "current" or "all"

  const showToast = (msg, status) => {
    toast({
      description: msg,
      status: status,
      duration: 1500,
      position: "bottom-center",
      isClosable: true,
    });
  };

  const eventTypeLabels = {
    MOTION: "Motion Detection",
    HD: "Human Detection",
    FD: "Face Detection",
    REGIONENTER: "Region Enter",
    REGIONEXIT: "Region Exit",
    LINECROSS: "Line Cross",
    UNATTENDED: "Unattended",
    OBJREMOVE: "Object Remove",
    INTRUDE: "Intrude",
    ARCIS: "Arcis",
  };

  // Function to fetch all cameras
  const fetchAllCameras = async () => {
    try {
      const response = await getAllCameras(1, 1000, "", "");
      setCameras(response.cameras || []);
    } catch (error) {
      console.error("Error fetching cameras:", error);
    }
  };

  // Function to fetch all reports
  const fetchHourlyReports = async (deviceId, date) => {
    try {
      // setLoading(true);
      const response = await getHourlyReports(deviceId, date);

      // console.log("fetchHourlyReports:", response);
      setHourReport(response || {});
      // setReports(response || {});
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch all reports
  const fetchAllReports = async (deviceId, date) => {
    try {
      setLoading(true);
      const response = await getReports(deviceId, date);
      // console.log("RESP", response);
      setReports(response || {});
      setTotalCount(response.totalCount || 0);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch tabular reports
  const fetchTabularReport = async (deviceId, date, page, eventType) => {
    try {
      setTabularLoading(true);
      const response = await getTabluarReport(
        deviceId,
        date,
        page,
        eventType,
        10
      );

      const processedData = (response.data || []).map((item) => {
        // Parse as UTC timestamp
        const utcTime = item.timeStamp.replace(" ", "T") + "Z";
        const epoch = Math.floor(new Date(utcTime).getTime() / 1000);

        return {
          ...item,
          timeStampEpoch: epoch,
        };
      });

      // console.log("responseTable:", response);
      setCurrentPage(response.page || 1);
      setTabluarReport(processedData || []);
      setTotalPages(response.totalPages || 0);

      // Extract unique deviceSNs
      const deviceSNs = [
        ...new Set((response.data || []).map((item) => item.deviceSN)),
      ];
      setUniqueDeviceSNs(deviceSNs);
    } catch (error) {
      console.error("Error fetching tabular reports:", error);
    } finally {
      setTabularLoading(false);
    }
  };

  // function to handle device filter
  const handleDeviceChange = (event) => {
    // console.log("handleDeviceChange:", event.target.value);
    const newDeviceId = event.target.value;
    setSelectedDevice(newDeviceId);
    setCurrentPage(1);
    fetchAllReports(newDeviceId, selectedDate);
    // fetchHourlyReports(newDeviceId, selectedDate);
    fetchTabularReport(
      newDeviceId,
      selectedDate,
      1,
      selectedEventType
    );
  };

  // Function to format the date as "YYYY-MM-DD"
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Function to handle date change
  const handleDateChange = (date) => {
    const formattedDate = formatDate(date);
    setSelectedDate(formattedDate);
    fetchAllReports(selectedDevice, formattedDate);
    // fetchHourlyReports(selectedDevice, formattedDate);

    // fetchTabularReport(
    //   selectedDevice,
    //   formattedDate,
    //   currentPage,
    //   selectedEventType
    // );

    if (selectedEventType === "TOTAL") {
      fetchTabularReport(selectedDevice, formattedDate, 1);
    } else {
      fetchTabularReport(selectedDevice, formattedDate, 1, selectedEventType); // Include selected eventType in the API call
    }
  };

  const handlePageChange = (page) => {
    // console.log("handlePageChange called");

    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      if (selectedEventType === "TOTAL") {
        fetchTabularReport(selectedDevice, selectedDate, page);
      } else {
        fetchTabularReport(
          selectedDevice,
          selectedDate,
          page,
          selectedEventType
        ); // Include selected eventType in the API call
      }
    }
  };

  const handleJumpToPage = () => {
    const pageNumber = Number(jumpPage);
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      handlePageChange(pageNumber);
      setJumpPage("");
    }
    setIsEditing(false); // Exit edit mode
  };

  // Rotate Images for waterMArk
  const getRotatedImageBase64 = async (imageUrl, angleDeg = 45) => {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);

    const angleRad = (angleDeg * Math.PI) / 180;
    const canvasSize = Math.ceil(
      Math.sqrt(bitmap.width ** 2 + bitmap.height ** 2)
    );
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = canvasSize;
    const ctx = canvas.getContext("2d");

    ctx.translate(canvasSize / 2, canvasSize / 2);
    ctx.rotate(angleRad);
    ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);

    return canvas.toDataURL("image/png");
  };

  const getImageBase64 = (url) => {
    return new Promise((resolve, reject) => {
      const img = document.createElement("img");
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width * 0.8;
        canvas.height = img.height * 0.8;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg")); // base64 format
      };
      img.onerror = (err) => reject("Image load failed");
      img.src = url;
    });
  };

  // Function to generate and download PDF
  const handleDownload = async (downloadType, scope) => {
    setIsDownloading(true); // ✅ start loading
    let reportData = [];
    let totalCount = 0;
    const logoImage = "./images/ArcisAiLogo.png";
    const rotatedWatermarkBase64 = await getRotatedImageBase64(logoImage, -45); // Replace with your logo path
    const now = new Date();
    const currentTime = `${now.getFullYear()}${String(
      now.getMonth() + 1
    ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}_${String(
      now.getHours()
    ).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(
      now.getSeconds()
    ).padStart(2, "0")}`;

    try {
      if (scope === "all") {
        // Replace with your backend API to fetch ALL data
        const response = await getTabluarReport(
          selectedDevice,
          selectedDate,
          1,
          selectedEventType,
          1000000
        ); // Or your actual API
        // console.log("tata", response);
        reportData = response.data || [];
      } else {
        reportData = tabluarReport; // current page data
      }
      if (downloadType === "pdf") {
        const doc = new jsPDF();
        const printTime = new Date().toLocaleString(); // For timestamp
        // Step 1: Preload images into base64
        const processedData = await Promise.all(
          reportData.map(async (item, index) => {
            let base64Image = null;
            const fullImageUrl = item.imageUrl
              ? `https://alert.arcisai.io${item.imageUrl}`
              : null;

            if (scope !== "all" && fullImageUrl) {
              try {
                base64Image = await getImageBase64(fullImageUrl);
              } catch (e) {
                console.error("Error loading image:", fullImageUrl, e);
              }
            }
            totalCount += item.imgCount;
            return {
              SR_No: index + 1,
              Device: item.deviceSN,
              Image: base64Image,
              ImageUrl: fullImageUrl,
              Timestamp: item.timeStamp,
              EventType: item.eventType,
              Count: item.imgCount === 0 ? "-" : item.imgCount,
            };
          })
        );

        // Step 2: Create table with footer
        doc.autoTable({
          head: [["SR No", "Device", "Image", "Timestamp", "EventType", "Count"]],
          body: processedData.map((row) => [
            row.SR_No,
            row.Device,
            "",
            row.Timestamp,
            row.EventType,
            row.Count,
          ]),
          startY: 30,
          margin: { top: 30 }, // consistent spacing on all pages
          styles: {
            minCellHeight: scope === "all" ? 10 : 20,
            minCellWidth: 20,
            halign: "center",
          },
          headStyles: {
            fillColor: [200, 214, 229], // Light blue (#C8D6E5)
            textColor: 20, // Dark text for contrast
            fontStyle: "bold",
            minCellHeight: 10,
            minCellWidth: 20,
          },
          didDrawCell: function (data) {
            if (data.section !== "body" || !processedData[data.row.index])
              return;

            const rowData = processedData[data.row.index];
            const fullImageUrl = rowData.ImageUrl;

            if (data.column.index === 2) {
              if (scope === "all" && fullImageUrl) {
                const text = "VIEW IMAGE";
                const textWidth = doc.getTextWidth(text);
                const textHeight = 8;
                const cellHeight = data.cell.height;
                const centerY = data.cell.y + 5;
                const centerX = data.cell.x + 2;

                doc.setTextColor(0, 0, 255);
                doc.setFontSize(8);
                doc.textWithLink(text, centerX, centerY, { url: fullImageUrl });
              } else if (rowData.Image) {
                const imgWidth = 20;
                const imgHeight = 15;
                const imgX = data.cell.x + 2;
                const imgY = data.cell.y + 2;

                doc.addImage(
                  rowData.Image,
                  "JPEG",
                  imgX,
                  imgY,
                  imgWidth,
                  imgHeight
                );

                if (fullImageUrl) {
                  doc.link(imgX, imgY, imgWidth, imgHeight, {
                    url: fullImageUrl,
                  });
                }
              } else {
                doc.setFontSize(6);
                doc.text("No Image", data.cell.x + 2, data.cell.y + 10);
              }
            }
          },
          didDrawPage: function (data) {
            const pageSize = doc.internal.pageSize;
            const pageHeight = pageSize.height
              ? pageSize.height
              : pageSize.getHeight();
            const pageWidth = pageSize.width
              ? pageSize.width
              : pageSize.getWidth();

            // ===== HEADER =====
            if (logoImage) {
              // Logo at top-left
              doc.addImage(logoImage, "PNG", 14, 10, 40, 10);
            }

            // Last Printed At (top-right)
            doc.setFontSize(10);
            doc.setTextColor(50);
            doc.text(`Last Printed: ${printTime}`, pageWidth - 14, 18, {
              align: "right",
            });
            doc.text(`Total Count: ${totalCount}`, pageWidth - 14, 28, {
              align: "right",
            });
            // ===== WATERMARK =====
            // doc.saveGraphicsState();

            // if (doc.setGState && doc.GState) {
            //   const gState = doc.GState({ opacity: 0.08 }); // Lower opacity
            //   doc.setGState(gState);
            // }

            // // Watermark text styling
            // doc.setFontSize(60);
            // doc.setTextColor(10); // Light gray
            // doc.text("ArcisAI", pageWidth / 2, pageHeight / 2, {
            //   align: "center",
            //   angle: 45,
            // });

            // doc.restoreGraphicsState();

            doc.saveGraphicsState();

            if (doc.setGState && doc.GState) {
              const gState = doc.GState({ opacity: 0.18 }); // Very faint watermark
              doc.setGState(gState);
            }

            // Example watermark size and position
            const wmWidth = 110; // adjust size
            const wmHeight = 110; // keep square or scale proportionally
            const x = (pageWidth - wmWidth) / 2;
            const y = (pageHeight - wmHeight) / 2;

            doc.addImage(
              rotatedWatermarkBase64,
              "PNG",
              x,
              y,
              wmWidth,
              wmHeight
            );

            // Restore graphics state after applying opacity
            doc.restoreGraphicsState();

            // ===== FOOTER =====
            doc.setFontSize(8);
            doc.setTextColor(100);
            // doc.text(`Generated: ${currentTime}`, 14, pageHeight - 10);
            const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
            doc.text(`Page ${pageNumber}`, pageWidth - 14, pageHeight - 10, {
              align: "center",
            });
          },
        });

        // Step 3: Save or download
        const pdfBlob = doc.output("blob");
        const fileName = `tabular_report_${currentTime}.pdf`;
        if (Capacitor.isNativePlatform()) {
          const base64Data = await blobToBase64(pdfBlob);
          try {
            await Filesystem.writeFile({
              path: `Download/${fileName}`,
              data: base64Data,
              directory: Directory.ExternalStorage, // ✅ Downloads
              encoding: Encoding.BASE64, // <- THIS FIXES IT
            });
            showToast("PDF saved to Documents", "success");
          } catch (err) {
            console.error("Error saving PDF on Android:", err);
            showToast("Failed to save PDF", "error");
          }
        } else {
          doc.save(fileName);
        }
      } else if (downloadType === "excel") {
        const data = reportData.map((report, index) => ({
          "SR No": (currentPage - 1) * 10 + index + 1,
          Device: report.deviceSN,
          "Event Type": report.eventType,
          Timestamp: report.timeStamp,
          "Image Link": {
            t: "s",
            v: "View Image",
            l: { Target: `https://alert.arcisai.io${report.imageUrl}` },
          },
          "Count": report.imgCount === 0 ? "-" : report.imgCount,
        }));

        const ws = XLSX.utils.json_to_sheet([]);
        XLSX.utils.sheet_add_json(ws, data, {
          origin: "A1",
          skipHeader: false,
        });

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Report Data");

        const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        const excelBlob = new Blob([wbout], {
          type: "application/octet-stream",
        });
        const fileName = `tabular_report_${currentTime}.xlsx`;

        if (Capacitor.isNativePlatform()) {
          const base64Data = await blobToBase64(excelBlob);
          try {
            await Filesystem.writeFile({
              path: `Download/${fileName}`,
              data: base64Data,
              directory: Directory.ExternalStorage, // ✅ Downloads
              encoding: Encoding.BASE64, // <- THIS FIXES IT
            });
            showToast("Excel file saved to Documents", "success");
          } catch (err) {
            console.error("Error saving Excel on Android:", err);
            showToast("Failed to save Excel file", "error");
          }
        } else {
          saveAs(excelBlob, fileName);
        }
      }
    } catch (error) {
      console.error("Failed to fetch complete report:", error);
      showToast("Failed to fetch complete report", "error");
      return;
    } finally {
      setIsDownloading(false); // ✅ stop loading
    }
  };

  // Utility to convert Blob to Base64
  const blobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        try {
          const base64String = reader.result.split(",")[1]; // get only base64 body
          resolve(base64String);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Update handleEventTypeChange function to handle the change
  const handleEventTypeChange = (event) => {
    const selectedType = event.target.value;
    setSelectedEventType(selectedType);
    setCurrentPage(1);
    if (selectedType === "TOTAL") {
      fetchTabularReport(selectedDevice, selectedDate, 1);
    } else {
      fetchTabularReport(selectedDevice, selectedDate, 1, selectedType); // Include selected eventType in the API call
    }
  };

  // Function to handle the modal open
  const handleOpenModal = (url) => {
    setModalImageUrl(url);
    setIsPreviewing(false);
    onOpen(); // Open the modal
  };

  const handleOpenPreviewModal = (timeRange) => {
    setModalPreviewUrl(timeRange);
    setIsPreviewing(true);
    setIsVideoLoading(true);

    onOpen(); // Open the modal
  };

  const handleImageDownload = async (imageUrl) => {
    // replace : , / etc in filename so that it download properly
    const modifiedFileName = (name) => name.replace(/[:<>"/\\|?*]/g, "_");
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error("Network response was not ok");
      const blob = await response.blob();
      const fileName = modifiedFileName(imageUrl.split("/").pop());

      if (Capacitor.isNativePlatform()) {
        const base64Data = await blobToBase64(blob);
        try {
          await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Documents,
          });
          showToast("Image saved to Documents", "success");
        } catch (err) {
          console.error("Error saving image on device:", err);
          showToast("Failed to save image", "error");
        }
      } else {
        // Fallback for web browser
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Image download failed:", error);
      showToast("Failed to download image", "error");
    }
  };

  const fetchSdCardData = async (deviceId) => {
    try {
      const todayDate = new Date().toISOString().split("T")[0];
      const sdDate = selectedDate || todayDate;
      const page = 1;
      const typeFlags2 = "0x7E033";
      const p2porigin = "torqueverse.dev";

      const sdCardChunks = await getSDCardData(
        page,
        deviceId,
        sdDate,
        typeFlags2,
        p2porigin,
        2100
      );

      // console.log("sdCardChunks for", deviceId, sdCardChunks);

      // extract TimeStart & TimeEnd as an array of objects
      const chunks = (sdCardChunks.Item || []).map((item) => ({
        TimeStart: item.TimeStart,
        TimeEnd: item.TimeEnd,
      }));

      // update state safely
      setSdCardData((prev) => [
        ...prev.filter((item) => item.deviceId !== deviceId), // remove old entry if exists
        { deviceId, chunks },
      ]);
    } catch (error) {
      console.error("Error fetching SD card data for", deviceId, error);
    }
  };

  const fetchCloudData = async (deviceId, plan, media) => {
    try {
      const streampath = `${plan}/RTSP-${deviceId}`;
      const todayDate = new Date().toISOString().split("T")[0];
      const date = selectedDate || todayDate;

      const cloudChunks = await axios.get(
        `https://${media}:5080/api/fmp4-files`,
        {
          params: {
            streampath,
            date,
          },
        }
      );

      // Extract "file" strings into an array
      const fileNames = (cloudChunks?.data?.files || []).map(
        (item) => item.file
      );

      // Store in state under deviceId key
      setCloudData((prev) => [
        ...prev.filter((item) => item.deviceId !== deviceId), // remove old entry if exists
        { deviceId, files: fileNames }, // add new
      ]);

      // console.log("Cloud Data for", deviceId, cloudChunks);
    } catch (error) {
      console.error("Error fetching cloud data for", deviceId, error);
    }
  };

  const fetchCameraChunks = async (deviceId) => {
    try {
      const response = await getSdCardStatus(deviceId);
      const status = response.data.Status;
      const status1 = response.status;
      if (status === "no_format" || status === "no_tfcard" || status1 === 404) {
        const planResponse = await getPlanByDevieId(deviceId);
        const plan = planResponse.plan;
        // console.log("PSPSP", plan);
        const mediaUrl = planResponse.mediaUrl.replace(":443", "");
        if (plan === "LIVE") {
          // console.log("No preview available", deviceId);
          return;
        }
        const staticPlan = "DVR";
        await fetchCloudData(deviceId, staticPlan, mediaUrl);
      } else if (status === "ok") {
        // Fetch SD card data
        await fetchSdCardData(deviceId);

        // Also fetch cloud data as fallback in case SD card doesn't have recording for specific timestamp
        const planResponse = await getPlanByDevieId(deviceId);
        const plan = planResponse.plan;
        const mediaUrl = planResponse.mediaUrl.replace(":443", "");
        if (plan !== "LIVE") {
          const staticPlan = "DVR";
          await fetchCloudData(deviceId, staticPlan, mediaUrl);
        }
      } else {
        console.log("No preview available", deviceId);
      }
    } catch (error) {
      console.error("Error fetching camera chunks for", deviceId, error);
    }
  };

  const fetchToken = async (deviceId) => {
    try {
      const response = await getTokenByDeviceId(deviceId);
      // console.log("responseToken", response);
      if (response?.success && response?.token) {
        setDeviceTokens((prev) => ({
          ...prev,
          [deviceId]: response.token,
        }));
      }
    } catch (error) {
      console.error("Error fetching token:", error);
    }
  };

  useEffect(() => {
    if (uniqueDeviceSNs.length > 0) {
      uniqueDeviceSNs.forEach((deviceId) => {
        fetchCameraChunks(deviceId);
        fetchToken(deviceId);
      });
    }
  }, [uniqueDeviceSNs]);

  useEffect(() => {
    if (tabluarReport.length === 0) return;

    const updatedReport = tabluarReport.map((report) => {
      const deviceId = report.deviceSN;
      const eventEpoch = report.timeStampEpoch;

      // console.log(
      //   `\n📌 Processing report for device: ${deviceId}, eventEpoch: ${eventEpoch}`
      // );

      // === SD CARD PART ===
      const sdEntry = sdCardData.find((item) => item.deviceId === deviceId);
      let sdEpochRange = null;

      if (sdEntry && sdEntry.chunks.length > 0) {
        // find chunks before or during event
        const beforeOrDuring = sdEntry.chunks.filter(
          (chunk) => Number(chunk.TimeStart) <= eventEpoch
        );

        let nearestChunk = null;

        // 1️⃣ Find chunk where eventEpoch is inside chunk range
        const insideChunk = sdEntry.chunks.find(
          (chunk) =>
            Number(chunk.TimeStart) <= eventEpoch &&
            Number(chunk.TimeEnd) >= eventEpoch
        );

        if (insideChunk) {
          nearestChunk = insideChunk;
          // console.log(`✅ Event is inside chunk:`, insideChunk);
        }
        // else {
        //   // 2️⃣ Find chunks before event
        //   const beforeChunks = sdEntry.chunks.filter(
        //     (chunk) => Number(chunk.TimeStart) <= eventEpoch
        //   );

        //   if (beforeChunks.length > 0) {
        //     // pick latest before
        //     nearestChunk = beforeChunks.reduce((prev, curr) =>
        //       Number(curr.TimeStart) > Number(prev.TimeStart) ? curr : prev
        //     );
        //     // console.log(
        //     //   `✅ Event not inside, but found nearest earlier chunk:`,
        //     //   nearestChunk
        //     // );
        //   } else {
        //     // 3️⃣ fallback: pick earliest upcoming chunk
        //     nearestChunk = sdEntry.chunks.reduce((prev, curr) =>
        //       Number(curr.TimeStart) < Number(prev.TimeStart) ? curr : prev
        //     );
        //     // console.log(
        //     //   `✅ No earlier chunk: picked earliest upcoming chunk:`,
        //     //   nearestChunk
        //     // );
        //   }
        // }

        if (nearestChunk) {
          const startEpoch = Number(nearestChunk.TimeStart);
          const endEpoch = Number(nearestChunk.TimeEnd);
          sdEpochRange = `${startEpoch}_${endEpoch}`;
          // console.log(
          //   `✅ Final SD chunk: TimeStart=${startEpoch} (${new Date(
          //     startEpoch * 1000
          //   ).toUTCString()}), ` +
          //     `TimeEnd=${endEpoch} (${new Date(
          //       endEpoch * 1000
          //     ).toUTCString()}), sdEpochRange=${sdEpochRange}`
          // );
        }
      } else {
        // console.log(`⚠ No SD card data found for device: ${deviceId}`);
      }

      // Find nearest cloud file
      const cloudEntry = cloudData.find((item) => item.deviceId === deviceId);
      let nearestCloudFile = null;

      if (cloudEntry && cloudEntry.files.length > 0) {
        const eventEpochLocal = report.timeStampEpoch;
        const eventEpoch = eventEpochLocal - 19800; // adjust to UTC

        // first: find file where eventEpoch is inside file range (fileEpoch <= eventEpoch < fileEpoch+30)
        const coveringFile = cloudEntry.files.find((f) => {
          const fileEpoch = parseInt(f.split(".")[0], 10);
          return fileEpoch <= eventEpoch && eventEpoch < fileEpoch + 30;
        });

        if (coveringFile) {
          nearestCloudFile = coveringFile;
          // console.log(`✅ Event is inside cloud file chunk: ${coveringFile}`);
        } else {
          // fallback: pick numerically closest file
          nearestCloudFile = cloudEntry.files.reduce((prev, curr) => {
            const prevEpoch = parseInt(prev.split(".")[0], 10);
            const currEpoch = parseInt(curr.split(".")[0], 10);
            return Math.abs(currEpoch - eventEpoch) <
              Math.abs(prevEpoch - eventEpoch)
              ? curr
              : prev;
          });

          if (nearestCloudFile) {
            const fileEpoch = parseInt(nearestCloudFile.split(".")[0], 10);
            const diffSeconds = Math.abs(fileEpoch - eventEpoch);
            if (diffSeconds > 30) {
              // console.log(`⚠ Nearest cloud file too far (>2 mins): ignoring`);
              nearestCloudFile = null;
            } else {
              // console.log(
              //   `✅ Using nearest cloud file within 2 mins: ${nearestCloudFile}`
              // );
            }
          }
        }
      }

      return {
        ...report,
        sdEpochRange,
        nearestCloudFile,
      };
    });

    setTabluarReport(updatedReport);
  }, [sdCardData, cloudData]);

  // Function to fetch data initially
  useEffect(() => {
    fetchAllCameras();
    fetchTabularReport();
    fetchAllReports();
  }, []);

  // Update current time every second for preview button
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fiveMinutes = 5 * 60 * 1000;

  const handleCameraClick = (cameraId, pageType) => {
    const camera = cameras.find((cam) => cam.deviceId === cameraId);
    const cameraStatus = camera ? camera.status : null; // or a default value if needed
    navigate(`/camera/${cameraId}`, {
      state: { status: cameraStatus, pageType },
    });
  };
  return (
    <>
      {isDownloading && (
        <Box
          position="fixed"
          top="0"
          left="0"
          w="100vw"
          h="100vh"
          bg="rgba(0, 0, 0, 0.5)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          zIndex="modal"
        >
          <VStack spacing={4}>
            <Spinner
              thickness="4px"
              speed="0.65s"
              emptyColor="gray.200"
              color={spinnerColor}
              size="xl"
            />
            <Text color="white" fontSize="lg" fontWeight="bold">
              Downloading...
            </Text>
          </VStack>
        </Box>
      )}
      <Box
        p={3}
        maxW="1440px"
        mx="auto"
        // mb={{ base: "20", md: "20", lg: "0" }}
        mt={{ base: "0", md: "16", lg: "0" }}
      >
        {/* Mobile Header */}
        <style>
          {`
          .react-datepicker__day--selected {
            background-color: ${bgColor} !important; /* Green background */
            color: ${textColor} !important; /* White text */
            border-radius: 20%; /* Circular design */
          }
        `}
        </style>
        <MobileHeader title="Reports" />
        {loading ? (
          <>
            {/* Filters */}
            <Flex
              gap={4}
              mb={4}
              flexWrap="wrap"
              mt={{ base: "12", md: "0" }}
              justifyContent={"space-between"}
            >
              <Skeleton
                height="40px"
                width={{ base: "42vw", md: "190px", lg: "190px" }}
                borderRadius="8px"
              />
              <Box display="flex" alignItems={"center"} gap={4}>
                <Skeleton
                  height="40px"
                  width={{ base: "42vw", md: "190px", lg: "190px" }}
                  borderRadius="8px"
                />
                <Skeleton
                  height="40px"
                  width={{ base: "190px", md: "190px", lg: "190px" }}
                  borderRadius="8px"
                  display={{ base: "none", md: "none", lg: "block" }}
                />
                <SkeletonCircle
                  size="40px"
                  display={{ base: "none", md: "block", lg: "block" }}
                />
              </Box>
            </Flex>

            {/* Cards */}
            <Grid
              templateColumns={{
                base: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
                lg: "repeat(5, 1fr)",
              }}
              gap={4}
            >
              {Array(10)
                .fill()
                .map((_, idx) => (
                  <Skeleton key={idx} height="100px" borderRadius="md" />
                ))}
            </Grid>

            {/* Table Skeleton */}

            <Box mt={6}>
              <Skeleton height="40px" mb={2} />
              {[...Array(10)].map((_, i) => (
                <Skeleton
                  key={i}
                  height={{ base: "160px", md: "60px" }}
                  mb={2}
                />
              ))}
            </Box>
          </>
        ) : (
          <>
            {/* Common Header */}
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              flexDirection={{ base: "column", md: "row" }}
              gap={{ base: 4, md: 6 }}
              mt={{ base: "12", md: "0" }}
            >
              <Text
                display={{ base: "none", md: "none", lg: "block" }}
                fontSize={{ base: "lg", md: "2xl" }}
                fontWeight="bold"
                textAlign={{ base: "center", md: "left" }}
              >
                Reports
              </Text>

              <Flex
                justifyContent={{
                  base: "space-between",
                  md: "space-between",
                  lg: "space-between",
                }}
                gap={{ base: 2, md: 4 }}
                className="select-container"
                flexWrap="wrap"
              >
                <select
                  value={selectedEventType}
                  onChange={handleEventTypeChange}
                  placeholder="Select Event"
                  style={{
                    backgroundColor: selectBgColor,
                    color: textColor,
                    border: "1px solid",
                    borderColor: secondaryTextColor,
                    borderRadius: "8px",
                    height: "34px",
                    width: "100%", // Use 100% and set maxWidth separately
                    maxWidth: "190px",
                    minWidth: "100px",
                    flex: 1, // help distribute width on small screens
                  }}
                >
                  <option value="TOTAL">Select Event</option>
                  {reports.eventTypeCounts &&
                    reports.eventTypeCounts.map((item) => (
                      <option key={item.eventType} value={item.eventType}>
                        {item.eventType}
                      </option>
                    ))}
                </select>

                <select
                  placeholder="Select Device"
                  value={selectedDevice}
                  onChange={handleDeviceChange}
                  style={{
                    backgroundColor: selectBgColor,
                    color: textColor,
                    border: "1px solid",
                    borderRadius: "8px",
                    height: "34px",
                    borderColor: secondaryTextColor,
                    width: "100%", // Use 100% and set maxWidth separately
                    maxWidth: "190px",
                    minWidth: "100px",
                    flex: 1, // help distribute width on small screens
                  }}
                  // width={{ base: "full", md: "225px" }}
                  css={{
                    scrollbarWidth: "none",
                    "&::-webkit-scrollbar": {
                      display: "none",
                    },
                  }}
                >
                  <option value="">Select Device</option>
                  {cameras.map((camera) => (
                    <option key={camera.deviceId} value={camera.deviceId}>
                      {camera.name}
                    </option>
                  ))}
                </select>

                <Popover placement="bottom-start">
                  <PopoverTrigger>
                    <IconButton
                      aria-label="Select Date"
                      icon={<FiCalendar size={18} />}
                      variant="outline"
                      // border="1px solid"
                      size={"sm"}
                      borderColor={secondaryTextColor}
                    // colorScheme="teal"
                    />
                  </PopoverTrigger>
                  <PopoverContent w="fit-content" maxW="320px">
                    {" "}
                    {/* Adjust width */}
                    <PopoverArrow />
                    <PopoverBody bg={selectBgColor}>
                      <DatePicker
                        selected={selectedDate}
                        onChange={handleDateChange}
                        inline
                        maxDate={today} // Disable future dates
                      />
                    </PopoverBody>
                  </PopoverContent>
                </Popover>
              </Flex>
            </Box>

            {totalCount > 0 ? (
              <>
                <Grid
                  templateColumns={{
                    base: "repeat(2, 1fr)",
                    md: "repeat(3, 1fr)",
                    lg: "repeat(5, 1fr)",
                  }}
                  gap={4}
                  mt={2}
                >
                  <CustomCard
                    key="totalCount"
                    value={reports.totalCount}
                    title="TOTAL"
                    color={textColor}
                    bcolor="white"
                    page={"reports"}
                  />
                  {reports.eventTypeCounts.map((item) => (
                    <CustomCard
                      key={item.eventType}
                      value={item.count}
                      title={eventTypeLabels[item.eventType] || item.eventType}
                      color={textColor}
                      bcolor="white"
                      type={item.alertType}
                      page={"reports"}
                      imgCount={item.imgCountTotal}
                    />
                  ))}
                </Grid>

                {/* Charts (Line and Pie) */}
                {/* <Flex
                    direction={{ base: "column", md: "row" }}
                    width="100%"
                    mt={4}
                    gap={5}
                    justify="space-between"
                    align="center"
                    flexWrap="wrap"
                  >
                    <Box
                      flex={{ base: "1", md: "1" }}
                      w="100%"
                      maxW={{ base: "100%", md: "48%" }}
                      minWidth="0"
                    >
                      <LineChart data={hourReport?.hourlyData || {}} />
                    </Box>
                    <Box
                      flex={{ base: "1", md: "1" }}
                      w="100%"
                      maxW={{ base: "100%", md: "48%" }}
                      minWidth="0"
                    >
                      <PieChart data={reports.eventTypeCounts} />
                    </Box>
                  </Flex> */}

                {/* tabular report */}
                <Box mt={4}>
                  <Flex
                    justifyContent={"space-between"}
                    alignItems={"center"}
                    flexWrap="wrap"
                    gap={4}
                  >
                    <Text fontSize="lg" fontWeight="bold">
                      Tabular Report
                    </Text>

                    <Flex gap={3} flexWrap="wrap" align="center">
                      <Menu>
                        <MenuButton
                          as={IconButton}
                          icon={<IoDownloadOutline size="18px" />}
                          aria-label="Download Report"
                          bg={bgColor}
                          borderRadius="lg"
                          // _hover={{ bg: "gray.200", boxShadow: "md" }}
                          _active={{ bg: "gray.300" }}
                          size="sm"
                          // border="1.5px solid"
                          // borderColor="gray.300"
                          transition="background-color 0.2s, box-shadow 0.2s"
                        />
                        <MenuList
                          borderRadius="lg"
                          boxShadow="xl"
                          p={4}
                          minW="240px"
                          fontSize="md"
                          bg={selectBgColor}
                        >
                          {/* Radio buttons */}
                          <RadioGroup onChange={setScope} value={scope} mb={4}>
                            <Stack direction="row" spacing={6}>
                              <Radio
                                value="current"
                                colorScheme="none"
                                _checked={{
                                  borderColor: radioColor,
                                  _before: {
                                    content: '""',
                                    display: "inline-block",
                                    w: "10px",
                                    h: "10px",
                                    borderRadius: "50%",
                                    bg: radioColor,
                                    position: "relative",
                                  },
                                }}
                                size="md"
                              >
                                Current Page
                              </Radio>
                              <Radio
                                value="all"
                                colorScheme="none"
                                _checked={{
                                  borderColor: radioColor,
                                  _before: {
                                    content: '""',
                                    display: "inline-block",
                                    w: "10px",
                                    h: "10px",
                                    borderRadius: "50%",
                                    bg: radioColor,
                                    position: "relative",
                                  },
                                }}
                                size="md"
                              >
                                All Pages
                              </Radio>
                            </Stack>
                          </RadioGroup>

                          {/* Download options */}
                          <MenuItem
                            onClick={() => handleDownload("pdf", scope)}
                            // _hover={{ bg: "blue.50" }}
                            cursor="pointer"
                            mb={3}
                            borderRadius="md"
                          >
                            <Flex align="center" gap={3}>
                              <FaFilePdf size="22px" color="#E53E3E" />
                              <Text fontWeight="medium" fontSize="md">
                                PDF
                              </Text>
                            </Flex>
                          </MenuItem>

                          <MenuItem
                            onClick={() => handleDownload("excel", scope)}
                            // _hover={{ bg: "green.50" }}
                            cursor="pointer"
                            borderRadius="md"
                          >
                            <Flex align="center" gap={3}>
                              <FaFileExcel size="22px" color="#2F855A" />
                              <Text fontWeight="medium" fontSize="md">
                                Excel
                              </Text>
                            </Flex>
                          </MenuItem>
                        </MenuList>
                      </Menu>
                    </Flex>
                  </Flex>

                  {tabularLoading ? (
                    <TableContainer
                      border="1px solid"
                      borderColor={secondaryTextColor}
                      borderRadius="8px"
                      overflow="hidden"
                      p={0}
                      mt={3}
                    >
                      <Table
                        display={{ base: "none", md: "none", lg: "table" }}
                        showColumnBorder={true}
                        variant={"unstyled"}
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
                      >
                        <Thead bg={tableHeaderColor} color={textColor}>
                          <Tr>
                            <Th>SR No</Th>
                            <Th>Image</Th>
                            <Th>Device</Th>
                            <Th>Event Type</Th>
                            <Th>Timestamp</Th>
                            <Th>Download</Th>
                            <Th>GO TO</Th>
                          </Tr>
                        </Thead>
                        <Tbody>
                          {Array.from({ length: 5 }).map((_, index) => (
                            <Tr key={index}>
                              <Td>
                                <Skeleton height="20px" width={"30px"} />
                              </Td>
                              <Td>
                                <Skeleton height="60px" />
                              </Td>
                              <Td>
                                <Skeleton height="20px" />
                              </Td>
                              <Td>
                                <Skeleton height="20px" />
                              </Td>
                              <Td>
                                <Skeleton height="20px" />
                              </Td>
                              <Td>
                                <Skeleton height="20px" />
                              </Td>
                              <Td>
                                <Skeleton height="20px" />
                              </Td>
                            </Tr>
                          ))}
                        </Tbody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <>
                      {/* For larger screens */}
                      <TableContainer
                        border="1px solid"
                        borderColor={secondaryTextColor}
                        borderRadius="8px"
                        overflow="hidden"
                        p={0}
                        mt={3}
                      >
                        <Table
                          display={{ base: "none", md: "none", lg: "table" }}
                          showColumnBorder={true}
                          variant={"unstyled"}
                          color={textColor}
                          sx={{
                            borderSpacing: 0,
                            th: {
                              border: "1px solid",
                              borderColor: secondaryTextColor,
                              "&:first-of-type": { borderLeft: "none" },
                              "&:last-of-type": { borderRight: "none" },
                              textAlign: "center",
                            },
                            td: {
                              border: "1px solid",
                              borderColor: secondaryTextColor,
                              "&:first-of-type": { borderLeft: "none" },
                              "&:last-of-type": { borderRight: "none" },
                              textAlign: "center",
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
                        >
                          <Thead bg={tableHeaderColor} color={textColor}>
                            <Tr>
                              <Th>SR No</Th>
                              <Th>Image</Th>
                              <Th>Device</Th>
                              <Th>Event Type</Th>
                              <Th>Timestamp</Th>
                              <Th>Preview</Th>
                              <Th>Download</Th>
                              <Th>GO TO</Th>
                            </Tr>
                          </Thead>
                          <Tbody>
                            {tabluarReport.length > 0
                              ? tabluarReport.map((report, index) => {
                                const reportTime = new Date(
                                  report.timeStamp
                                ).getTime();

                                // Time until the preview is enabled
                                const remainingTime =
                                  reportTime + fiveMinutes - now;

                                const isDisabled = remainingTime > 0; // disabled if countdown is positive

                                const minutes = Math.floor(
                                  Math.max(0, remainingTime) / 60000
                                );
                                const seconds = String(
                                  Math.floor(
                                    (Math.max(0, remainingTime) % 60000) /
                                    1000
                                  )
                                ).padStart(2, "0");

                                const tooltipMessage = isDisabled
                                  ? `Available in ${minutes}m ${seconds}s`
                                  : "Video Preview";

                                const isOffline = report.eventType === "Offline";
                                const offlineTooltip = "Not available for Offline Events";

                                return (
                                  <Tr key={index}>
                                    <Td>
                                      {(currentPage - 1) * 10 + index + 1}
                                    </Td>
                                    <Td p={0}>
                                      <Tooltip label={isOffline ? offlineTooltip : "Open Image"}>
                                        <span>
                                          <Image
                                            src={isOffline ? offlineImage : `https://alert.arcisai.io${report.imageUrl}`}
                                            width={isOffline ? "60px" : "110px"}
                                            height={isOffline ? "60px" : "auto"}
                                            cursor={isOffline ? "not-allowed" : "pointer"}
                                            mx={"auto"}
                                            onClick={() => {
                                              if (isOffline) return;
                                              handleOpenModal(`https://alert.arcisai.io${report.imageUrl}`)
                                            }}
                                            alt="No Preview Image"
                                            draggable="false"
                                            onContextMenu={(e) =>
                                              e.preventDefault()
                                            }
                                          />
                                        </span>
                                      </Tooltip>
                                    </Td>
                                    <Td>{report.cameraname}</Td>
                                    <Td>{report.eventType}</Td>
                                    <Td>{report.timeStamp}</Td>
                                    <Td>
                                      <Tooltip label={isOffline ? offlineTooltip : tooltipMessage}>
                                        <IconButton

                                          onClick={() => {
                                            if (isOffline) return;
                                            if (report.sdEpochRange) {
                                              const token =
                                                deviceTokens[
                                                report.deviceSN
                                                ] ||
                                                "a/b4Znt+OFGrYtmHw0T16Q==";
                                              setPreviewType("sd");
                                              handleOpenPreviewModal(
                                                `https://${report.deviceSN}.torqueverse.dev/flv/pb?pb_${report.sdEpochRange}_ch0_0.flv?verify=${token}`
                                              );
                                            } else if (
                                              report.nearestCloudFile
                                            ) {
                                              setPreviewType("cloud");
                                              handleOpenPreviewModal(
                                                `https://media.arcisai.io/record/DVR/RTSP-${report.deviceSN}/${report.nearestCloudFile}`
                                              );
                                            } else {
                                              showToast(
                                                "No preview available",
                                                "warning"
                                              );
                                            }
                                          }}
                                          aria-label="Video Preview"
                                          icon={
                                            <MdOutlineSlowMotionVideo
                                              fontSize={"20px"}
                                              color={textColor}
                                            />
                                          }
                                          size="lg"
                                          variant="ghost"
                                          isDisabled={isDisabled || isOffline} // ✅ Disable for 5 min
                                        />
                                      </Tooltip>
                                    </Td>
                                    <Td>
                                      <Tooltip label={isOffline ? offlineTooltip : "Download Image"}>
                                        <span>
                                          <IconButton
                                            onClick={() => {
                                              if (isOffline) return;
                                              handleImageDownload(`https://alert.arcisai.io${report.imageUrl}`);
                                            }}
                                            aria-label="Download Image"
                                            icon={
                                              <IoDownloadOutline
                                                fontSize={"20px"}
                                                color={textColor}
                                              />
                                            }
                                            isDisabled={isOffline}
                                            size="lg"
                                            variant="ghost"
                                          />
                                        </span>
                                      </Tooltip>
                                    </Td>

                                    {/* go to camera page */}
                                    <Td>
                                      <Tooltip label={isOffline ? offlineTooltip : "Go to Camera"}>
                                        <span>
                                          <IconButton
                                            onClick={() => {
                                              if (isOffline) return;
                                              handleCameraClick(report.deviceSN, "Cameras");
                                            }}
                                            isDisabled={isOffline}
                                            aria-label="Go To Camera"
                                            icon={
                                              <TbDeviceCctv
                                                fontSize={"20px"}
                                                color={textColor}
                                              />
                                            }
                                            size="lg"
                                            variant="ghost"
                                          />
                                        </span>
                                      </Tooltip>
                                    </Td>
                                  </Tr>
                                );
                              })
                              : Array.from({ length: 10 }).map((_, index) => (
                                <Tr key={index}>
                                  <Td colSpan="8" textAlign="center" py={6}>
                                    {index === 4 ? "No Data Available" : null}
                                  </Td>
                                </Tr>
                              ))}
                          </Tbody>
                        </Table>
                      </TableContainer>

                      {/* For smaller screens */}

                      <Box
                        display={{ base: "block", md: "block", lg: "none" }}
                        mt={2}
                      >
                        {tabularLoading ? (
                          // Show mobile skeletons when loading
                          Array.from({ length: 3 }).map((_, idx) => (
                            <Box
                              key={idx}
                              p={4}
                              mb={4}
                              borderRadius="lg"
                              boxShadow="md"
                              bg={selectBgColor}
                            >
                              <Skeleton
                                height="150px"
                                borderRadius="md"
                                mb={3}
                              />
                              <Skeleton height="20px" mb={2} />
                              <Skeleton height="20px" width="60%" />
                            </Box>
                          ))
                        ) : tabluarReport && tabluarReport.length > 0 ? (
                          <Accordion allowMultiple defaultIndex={[0]}>
                            {tabluarReport.map((report, index) => {
                              const reportTime = new Date(
                                report.timeStamp
                              ).getTime();
                              // time until the preview is enabled
                              const remainingTime =
                                reportTime + fiveMinutes - now;

                              const isDisabled = remainingTime > 0; // disabled if coutdown is positive

                              const minutes = Math.floor(
                                Math.max(0, remainingTime) / 60000
                              );

                              const seconds = String(
                                Math.floor(
                                  (Math.max(0, remainingTime) % 60000) / 1000
                                )
                              ).padStart(2, "0");

                              const tooltipMessage = isDisabled
                                ? `Available in ${minutes}m ${seconds}s`
                                : "Video Preview";

                              return (
                                <AccordionItem
                                  key={index}
                                  border="none"
                                  borderRadius={"xl"}
                                  mb={3}
                                  bg={selectBgColor}
                                  color={textColor}
                                >
                                  <h2>
                                    <AccordionButton
                                      _expanded={{
                                        bg: bgColor,
                                        color: textColor,
                                      }}
                                      borderRadius={"md"}
                                      bg={accordioBgColor}
                                    >
                                      <Flex
                                        justifyContent={"space-between"}
                                        align={"center"}
                                        w={"100%"}
                                      >
                                        <Text fontSize={"sm"}>
                                          <b>Device Name: </b>
                                          {report.cameraname}
                                        </Text>
                                      </Flex>
                                      <AccordionIcon />
                                    </AccordionButton>
                                  </h2>
                                  <AccordionPanel borderRadius={"md"} pb={1}>
                                    <Flex flexDirection={"column"}>
                                      <Flex
                                        gap={3}
                                        align={"flex-start"}
                                        flexDir={{ base: "row", md: "row" }}
                                      >
                                        {/* Image Section */}
                                        <Box
                                          flex={1}
                                          borderRadius={"lg"}
                                          overflow={"hidden"}
                                          position={"relative"}
                                        >
                                          <Image
                                            src={`https://alert.arcisai.io${report.imageUrl}`}
                                            alt="Event"
                                            borderRadius={"lg"}
                                            w={"100%"}
                                            h={"100%"}
                                            objectFit={"cover"}
                                            cursor={"pointer"}
                                            onClick={() =>
                                              handleOpenModal(
                                                `https://alert.arcisai.io${report.imageUrl}`
                                              )
                                            }
                                            draggable="false"
                                            onContextMenu={(e) =>
                                              e.preventDefault()
                                            }
                                          />
                                        </Box>

                                        <Box flex={"1.5"}>
                                          <Flex
                                            flexDirection={"column"}
                                            fontSize={"sm"}
                                          >
                                            <Text fontWeight={"bold"}>
                                              Event Type:
                                            </Text>
                                            <Text>{report.eventType}</Text>
                                          </Flex>

                                          <Flex
                                            flexDirection={"column"}
                                            fontSize={"sm"}
                                          >
                                            <Text fontWeight={"bold"}>
                                              Timestamp:
                                            </Text>
                                            <Text>{report.timeStamp}</Text>
                                          </Flex>
                                        </Box>
                                      </Flex>

                                      <Flex
                                        gap={6}
                                        mt={2}
                                        align={"center"}
                                        flexDir={{ base: "row", md: "row" }}
                                        justify={"flex-start"}
                                      >
                                        <Tooltip
                                          label={tooltipMessage}
                                          hasArrow
                                          shouldWrapChildren
                                        >
                                          <Flex
                                            align={"center"}
                                            cursor={
                                              isDisabled
                                                ? "not-allowed"
                                                : "pointer"
                                            }
                                            opacity={isDisabled ? 0.5 : 1}
                                            pointerEvents={
                                              isDisabled ? "none" : "auto"
                                            }
                                            onClick={() => {
                                              if (report.sdEpochRange) {
                                                const token =
                                                  deviceTokens[
                                                  report.deviceSN
                                                  ] ||
                                                  "a/b4Znt+OFGrYtmHw0T16Q==";
                                                setPreviewType("sd");
                                                handleOpenPreviewModal(
                                                  `https://${report.deviceSN}.torqueverse.dev/flv/pb?pb_${report.sdEpochRange}_ch0_0.flv?verify=${token}`
                                                );
                                              } else if (
                                                report.nearestCloudFile
                                              ) {
                                                setPreviewType("cloud");
                                                handleOpenPreviewModal(
                                                  `https://media.arcisai.io/record/DVR/RTSP-${report.deviceSN}/${report.nearestCloudFile}`
                                                );
                                              } else {
                                                showToast(
                                                  "No preview available",
                                                  "warning"
                                                );
                                              }
                                            }}
                                          >
                                            <Icon
                                              as={IoPlayCircleOutline}
                                              boxSize={5}
                                              mr={2}
                                            />
                                            <Text
                                              fontSize={"sm"}
                                              color={textColor}
                                            >
                                              Preview
                                            </Text>
                                          </Flex>
                                        </Tooltip>

                                        {/* Download */}
                                        <Flex
                                          align={"center"}
                                          cursor={"pointer"}
                                          onClick={() =>
                                            handleImageDownload(
                                              `https://alert.arcisai.io${report.imageUrl}`
                                            )
                                          }
                                        >
                                          <Icon
                                            as={MdOutlineFileDownload}
                                            boxSize={5}
                                            mr={2}
                                            color={textColor}
                                          />
                                          <Text
                                            fontSize={"sm"}
                                            color={textColor}
                                          >
                                            Download
                                          </Text>
                                        </Flex>

                                        {/* Go to Camera */}

                                        <Flex
                                          align={"center"}
                                          cursor={"pointer"}
                                          onClick={() =>
                                            handleCameraClick(
                                              report.deviceSN,
                                              // "online",
                                              "Cameras"
                                            )
                                          }
                                        >
                                          <Icon
                                            as={TbDeviceCctv}
                                            boxSize={5}
                                            mr={2}
                                            color={textColor}
                                          />
                                          <Text
                                            fontSize={"sm"}
                                            color={textColor}
                                          >
                                            Go To
                                          </Text>
                                        </Flex>
                                      </Flex>
                                    </Flex>
                                  </AccordionPanel>
                                </AccordionItem>
                              );
                            })}
                          </Accordion>
                        ) : (
                          <Text textAlign="center">No Data Available</Text>
                        )}
                      </Box>
                    </>
                  )}

                  {/* pagination */}
                  {/* <Box display="flex" justifyContent="center" mt={4} alignItems="center"> */}
                  {totalPages > 1 && (
                    <>
                      <Flex
                        justifyContent="center"
                        mt={4}
                        alignItems="center"
                        gap={{ base: 2, md: 4 }}
                      >
                        {/* Pagination */}
                        <Flex gap={{ base: 1, md: 2 }} align="center">
                          <Tooltip label="First Page">
                            <IconButton
                              aria-label="First Page"
                              icon={<ArrowLeftIcon />}
                              onClick={() => handlePageChange(1)}
                              isDisabled={tabularLoading || currentPage === 1}
                              size={{ base: "xs", md: "sm" }}
                              display={{ base: "none", md: "none", lg: "flex" }}
                            />
                          </Tooltip>
                          <Tooltip label="Previous Page">
                            <IconButton
                              aria-label="Previous Page"
                              icon={<ChevronLeftIcon />}
                              onClick={() => handlePageChange(currentPage - 1)}
                              isDisabled={tabularLoading || currentPage === 1}
                              size="sm"
                            />
                          </Tooltip>
                          <Text fontSize="md">
                            <Text as="span">{currentPage}</Text> of {totalPages}
                          </Text>
                          <Tooltip label="Next Page">
                            <IconButton
                              aria-label="Next Page"
                              icon={<ChevronRightIcon />}
                              onClick={() => handlePageChange(currentPage + 1)}
                              isDisabled={
                                tabularLoading || currentPage === totalPages
                              }
                              size="sm"
                            />
                          </Tooltip>
                          <Tooltip label="Last Page">
                            <IconButton
                              aria-label="Last Page"
                              icon={<ArrowRightIcon />}
                              onClick={() => handlePageChange(totalPages)}
                              isDisabled={
                                tabularLoading || currentPage === totalPages
                              }
                              size={{ base: "xs", md: "sm" }}
                              display={{ base: "none", md: "none", lg: "flex" }}
                            />
                          </Tooltip>
                        </Flex>

                        {/* Go to Page Input */}
                        <Flex alignItems="center" gap="2">
                          <Text fontSize="md">Go to</Text>
                          <Input
                            fontSize="md"
                            type="number"
                            value={jumpPage}
                            onChange={(e) => setJumpPage(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleJumpToPage();
                            }}
                            width={{ base: "40px", md: "50px" }}
                            textAlign="center"
                            borderColor={secondaryTextColor}
                            _focus={{
                              borderColor: focusColor,
                              boxShadow: ` 0 0 0 0.5px ${focusColor}`,
                            }}
                            _hover={{
                              boxShadow: `0 0 0 0.5px ${focusColor}`, // show shadow on hover
                              borderColor: focusColor, // keep border unchanged
                            }}
                            p={1}
                            height={{ base: "30px", md: "30px" }}
                            disabled={tabularLoading}
                          />
                          <Text fontSize="md">Page</Text>
                          <Button
                            onClick={handleJumpToPage}
                            display={{ base: "none", md: "none", lg: "flex" }}
                            size={{ base: "xs", md: "sm" }}
                            disabled={tabularLoading}
                          >
                            Go
                          </Button>
                        </Flex>
                      </Flex>
                    </>
                  )}

                  {/* </Box> */}
                </Box>
              </>
            ) : (
              <NoReportFound
                title={"Reports "}
                description="Please check back later or try a different Event Type, Device or Date."
              />
            )}
          </>
        )}

        {/* Modal for Preview */}
        <Modal
          isOpen={isOpen}
          onClose={() => {
            setIsPreviewing(false); // reset preview mode
            onClose(); // call your original close
          }}
          size="4xl"
          isCentered
        >
          <ModalOverlay bg={modalOverlayBg} />
          <ModalContent
            bg={modalBg}
            boxShadow={modalBoxShadow}
            color={textColor}
            w={{ base: "90%", sm: "80%", md: "3xl", lg: "4xl" }}
          >
            <Box
              position="absolute"
              top={0}
              right={0}
              display="flex"
              zIndex={10}
            >
              <ModalCloseButton
                top={0}
                right={0}
                bg={bgColor}
                opacity={0.8}
                _hover={{ opacity: 1 }}
                borderRadius="8px"
              />
            </Box>
            <ModalBody p={0} position="relative">
              <Box position="relative" width="100%" paddingTop="56.25%">
                {" "}
                {/* keeps aspect ratio */}
                {isPreviewing && previewType !== "sd" && isVideoLoading && (
                  <Center
                    position="absolute"
                    top={0}
                    left={0}
                    right={0}
                    bottom={0}
                  >
                    <Spinner size="xl" />
                  </Center>
                )}
                <Box position="absolute" top={0} left={0} right={0} bottom={0}>
                  {isPreviewing ? (
                    modalPreviewUrl ? (
                      previewType === "sd" ? (
                        <JessibucaPlayer
                          style={getResponsivePlayerStyle()}
                          width={"100%"}
                          height={"100%"}
                          controls={false}
                          loadingText="Loading"
                          src={modalPreviewUrl}
                          decoder="/decoder.js"
                          objectFit="cover"
                          options={{
                            supportZoom: true,
                            supportDrag: true,
                            zoomMax: 5,
                            zoomMin: 1,
                            zoomStep: 0.2,
                          }}
                        />
                      ) : (
                        <TransformWrapper>
                          <TransformComponent>
                            <video
                              src={modalPreviewUrl}
                              // controls
                              autoPlay
                              onLoadedData={() => setIsVideoLoading(false)}
                              style={{ width: "100%", borderRadius: "8px" }}
                            />
                          </TransformComponent>
                        </TransformWrapper>
                      )
                    ) : (
                      <Text>No video URL available.</Text>
                    )
                  ) : (
                    <TransformWrapper>
                      <TransformComponent>
                        <Image
                          src={modalImageUrl}
                          alt="Event Image"
                          width="100%"
                          objectFit="contain"
                          draggable="false"
                          onContextMenu={(e) => e.preventDefault()}
                          borderRadius={"8px"}
                        />
                      </TransformComponent>
                    </TransformWrapper>
                  )}
                </Box>
              </Box>
            </ModalBody>
          </ModalContent>
        </Modal>
      </Box>
    </>
  );
};

export default Reports;
