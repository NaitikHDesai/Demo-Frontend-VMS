import {
  ChevronDownIcon,
  ChevronUpIcon,
  InfoIcon,
  ViewIcon,
  ViewOffIcon,
} from "@chakra-ui/icons";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  Button,
  Divider,
  Flex,
  FormLabel,
  Grid,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputRightElement,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Skeleton,
  Slider,
  SliderFilledTrack,
  SliderThumb,
  SliderTrack,
  Spacer,
  Spinner,
  Switch,
  Tab,
  TabList,
  Tabs,
  Text,
  Tooltip,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import React, { useState, useEffect, useRef } from "react";
import { FiInfo } from "react-icons/fi";
import { IoMdHelpCircleOutline } from "react-icons/io";
import theme from "../../theme";
import {
  getAlertSettings,
  getAreaDetection,
  getAudioInfo,
  getCustomerStats,
  getFace,
  getHumanoid,
  getHumanTracking,
  getImageInfo,
  getLineCross,
  getMissingObjectDetection,
  getMotionAudioLightAlert,
  getMotionDetection,
  getOta,
  getQuality,
  getSmartQuality,
  getUnattendedObjectDetection,
  getVideoSettings,
  rebootCamera,
  setAlertSettings,
  setAreaDetection,
  setAudioInfo,
  setCustomerStats,
  setFace,
  setHumanoid,
  setHumanTrackingSettings,
  setImageInfo,
  setLineCross,
  setMissingObjectDetection,
  setMotionAlarmSettings,
  setMotionDetection,
  setOta,
  setQualitySettings,
  setSmartQuality,
  setUnattendedObjectDetection,
  setVideoSettings,
} from "../../actions/settingsActions";
import LineCrossCanvas from "../Canvas/LineCrossCanvas";
import AreaCanvas from "../Canvas/AreaCanvas";
import CustomerCanvas from "../Canvas/CustomerCanvas";
import MODCanvas from "../Canvas/MODCanvas";
import UAOCanvas from "../Canvas/UAOCanvas";
import { MdOutlineSystemUpdateAlt } from "react-icons/md";
import {
  changeCameraCredentials,
  getMuteNotication,
  updateMutenotification,
} from "../../actions/cameraActions";
import CruiseModeModel from "./CruiseModeModel";


import TrafficStatsModal from "./TrafficStatsModal";
import GuideModel from "./GuideModel";

function CameraSettingModal({
  isModalOpen,
  activeModal,
  selectedDeviceId,
  selectedCameraName,
  selectedCameraType,
  setSelectedDeviceId,
  setActiveModal,
}) {
  const toast = useToast();

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const { isOpen, onOpen, onClose } = useDisclosure();
  //   const [activeModal, setActiveModal] = useState(null);
  const [smartQualityActiveModal, setSmartQualityActiveModal] = useState(null);
  const [isLoading, setIsLoading] = useState();
  const [activeTab, setActiveTab] = useState("General");
  const [timeZoneOffset, setTimeZoneOffset] = useState("+00:00"); // Initial timezone value
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [saturation, setSaturation] = useState(0);
  const [hue, setHue] = useState(0);
  const [sharpness, setSharpness] = useState(0);
  const [flip, setFlip] = useState(false);
  const [audio, setAudio] = useState(false);
  const [mirror, setMirror] = useState(false);
  const [irCutMode, setIrCutMode] = useState(false);
  const [quality, setQuality] = useState("");
  const [sharedEmails, setSharedEmails] = useState([]);
  const [totalCameras, setTotalCameras] = useState(0);
  const [totalSharedCameras, setTotalSharedCameras] = useState(0);
  const [isQRModalOpen, setQRModalOpen] = useState(false);
  const [qrValue, setQRValue] = useState("");
  const [timezone, setTimezone] = useState("");
  const [language, setLanguage] = useState("");
  const [mode, setMode] = useState("");
  // OTA Setting States
  const [otaVersion, setOtaVersion] = useState("");
  // AI Settings States
  const [aiEnabled, setAiEnabled] = useState(false);
  const [humanTracking, setHumanTracking] = useState(false);
  const [cruiseMode, setCruiseMode] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  // Motion Detection States
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [motionSensitivity, setMotionSensitivity] = useState(0);
  const [motionAudioAlert, setMotionAudioAlert] = useState(false);
  const [motionLightAlert, setMotionLightAlert] = useState(false);
  // Human Detection States
  const [humanEnabled, setHumanEnabled] = useState(false);
  const [humanSensitivity, setHumanSensitivity] = useState(0);
  const [humanSensitivityLevel, setHumanSensitivityLevel] = useState(0);
  const [humanAudioAlert, setHumanAudioAlert] = useState(false);
  const [humanLightAlert, setHumanLightAlert] = useState(false);
  // Face Detection States
  const [faceEnabled, setFaceEnabled] = useState(false);
  const [audioAlert, setAudioAlert] = useState(false);
  const [enablesmartQuality, setenableSmartQuality] = useState(false);
  const [enableAntiFlickering, setEnableAntiFlickering] = useState(false);
  const [dataPlan, setdataPlan] = useState(0);
  const [lightAlert, setLightAlert] = useState(false);
  const [faceSensitivity, setFaceSensitivity] = useState(0);
  // Line Crossing States
  const [lineCrossEnabled, setLineCrossEnabled] = useState(false);
  const [lineCrossAudioAlert, setLineCrossAudioAlert] = useState(false);
  const [lineCrossLightAlert, setLineCrossLightAlert] = useState(false);
  const [lineCrossSensitivity, setLineCrossSensitivity] = useState(0);
  // Line Cross Canvas States
  const [detectLine, setDetectLine] = useState(null);
  const [direction, setDirection] = useState(null);
  const [isCanvasModalOpen, setIsCanvasModalOpen] = useState(false);
  // Area Detection States
  const [areaEnabled, setAreaEnabled] = useState(false);
  const [areaAudioAlert, setAreaAudioAlert] = useState(false);
  const [areaLightAlert, setAreaLightAlert] = useState(false);
  const [areaSensitivity, setAreaSensitivity] = useState(0);
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [detectArea, setDetectArea] = useState([]);
  const [areaDirection, setAreaDirection] = useState(null);
  const [Action, setAction] = useState("");
  const [areaDuration, setAreaDuration] = useState(0);
  const [areaAlarmTime, setAreaAlarmTime] = useState(0);
  // Traffic Detection States
  const [trafficEnabled, setTrafficEnabled] = useState(false);
  const [isTrafficModalOpen, setIsTrafficModalOpen] = useState(false);
  const [detectTraffic, setDetectTraffic] = useState(null);
  const [trafficDirection, setTrafficDirection] = useState(null);
  // Unattended Object Detection States
  const [unattendedEnabled, setUnattendedEnabled] = useState(false);
  const [unattendedAudioAlert, setUnattendedAudioAlert] = useState(false);
  const [unattendedLightAlert, setUnattendedLightAlert] = useState(false);
  const [unattendedSensitivity, setUnattendedSensitivity] = useState(0);
  const [isUnattendedModalOpen, setIsUnattendedModalOpen] = useState(false);
  const [detectUnattended, setDetectUnattended] = useState(null);
  const [unattendedDirection, setUnattendedDirection] = useState(null);
  // Missing Object Detection States
  const [missingEnabled, setMissingEnabled] = useState(false);
  const [missingAudioAlert, setMissingAudioAlert] = useState(false);
  const [missingLightAlert, setMissingLightAlert] = useState(false);
  const [missingSensitivity, setMissingSensitivity] = useState(0);
  const [isMissingModalOpen, setIsMissingModalOpen] = useState(false);
  const [detectMissing, setDetectMissing] = useState(null);
  const [missingDirection, setMissingDirection] = useState(null);
  const [unattendedDuration, setUnattendedDuration] = useState(0);
  const [missingDuration, setMissingDuration] = useState(0);
  const [qualityLoading, setQualityLoading] = useState(false);
  //  Firmware Version
  const [updateFirmwareButton, setUpdateFirmwareButton] = useState(false);
  const [checkStatus, setCheckStatus] = useState("");

  //Mute Notifications
  const [muteNotifications, setMuteNotifications] = useState(false);

  //loader states
  const [audioLoading, setAudioLoading] = useState(true);
  const [muteNotifLoading, setMuteNotifLoading] = useState(true);
  const [aiEnabledLoading, setAiEnabledLoading] = useState(true);
  const [humanTrackingLoading, setHumanTrackingLoading] = useState(true);
  const [otaLoading, setOtaLoading] = useState(true);
  const [smartQLoading, setSmartQLoading] = useState(true);
  const [antiFlickerLoading, setAntiFlickerLoading] = useState(true);
  const [mediaLoading, setMediaLoading] = useState(true);
  const [mediaSaving, setMediaSaving] = useState(false);
  const MAX_CHARACTERS = 30;

  // Credentials States
  const [cameraUsername, setCameraUserName] = useState("admin");
  const [cameraOldPassword, setCameraOldPassword] = useState("");
  const [cameraPassword, setCameraPassword] = useState("");
  const [cameraConfirmPassword, setConfirmCameraPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // alert dialog for automiacally disable human,face,and motion detection while activating line crossing

  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);

  const [dialogResolve, setDialogResolve] = useState(null);

  const cancelRef = useRef();

  // use in Cruise Mode
  const [type, setType] = useState("");
  // useDisclousr to model Model
  const {
    isOpen: isCruiseModeOpen,
    onOpen: onCruiseModeOpen,
    onClose: onCruiseModeClose,
  } = useDisclosure();

  const {
    isOpen: isTrafficStatsOpen,
    onOpen: onTrafficStatsOpen,
    onClose: onTrafficStatsClose,
  } = useDisclosure();

  const {
    isOpen: isGuideOpen,
    onOpen: onGuideOpen,
    onClose: onGuideClose,
  } = useDisclosure();

  const [guideImages, setGuideImages] = useState(["/images/IR_Guide_Mode.png"]);

  const handleGuideOpen = (e, images) => {
    e.stopPropagation();
    if (images) {
      setGuideImages(images);
    }
    onGuideOpen();
  };

  const saveButtonBackgroundColor = useColorModeValue(
    theme.colors.custom.primary,
    theme.colors.custom.darkModePrimary
  );
  const saveButtonColor = useColorModeValue(
    theme.colors.custom.lightModeText,
    theme.colors.custom.darkModeText
  );
  const saveButtonHoverBackgroundColor = useColorModeValue(
    theme.colors.custom.darkModePrimary,
    theme.colors.custom.primary
  );
  const saveButtonHoverColor = useColorModeValue(
    theme.colors.custom.darkModeText,
    theme.colors.custom.lightModeText
  );

  const selectBgColor = useColorModeValue("custom.lightModeBg", "#2c3648");
  const selectBorder = useColorModeValue(theme.colors.custom.primary);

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

  const switchColor = useColorModeValue(
    "custom.lightModeGreen",
    "custom.darkModeGreen"
  );

  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const openCanvasModal = () => {
    setIsCanvasModalOpen(true);
  };
  const closeCanvasModal = () => {
    setIsCanvasModalOpen(false);
  };

  const handleToggleSmartQuality = (modal) => {
    if (!enablesmartQuality) {
      // User is turning ON: show modal
      setSmartQualityActiveModal(modal);
      onOpen();
    } else {
      // User is turning OFF: update immediately
      setenableSmartQuality(false);
      setSmartQualityActiveModal(null);
      handleToggleSmart(false); // directly call with false
    }
  };

  // line cross modal
  const handleCanvasData = (line, direction) => {
    setDetectLine(line);
    setDirection(direction);
  };
  // traffic detection modal
  const openTrafficModal = () => {
    setIsTrafficModalOpen(true);
  };
  const closeTrafficModal = () => {
    setIsTrafficModalOpen(false);
  };
  const handleTrafficData = (traffic, direction) => {
    setDetectTraffic(traffic);
    setTrafficDirection(direction);
  };
  // unattended object modal
  const openUnattendedModal = () => {
    setIsUnattendedModalOpen(true);
  };
  const closeUnattendedModal = () => {
    setIsUnattendedModalOpen(false);
  };
  const handleUnattendedData = (unattended, direction) => {
    setDetectUnattended(unattended);
    setUnattendedDirection(direction);
  };

  // missing object modal
  const openMissingModal = () => {
    setIsMissingModalOpen(true);
  };
  const closeMissingModal = () => {
    setIsMissingModalOpen(false);
  };
  const handleMissingData = (missing, direction) => {
    setDetectMissing(missing);
    setMissingDirection(direction);
  };

  // Area detection modal
  const openAreaModal = () => {
    setIsAreaModalOpen(true);
  };
  const closeAreaModal = () => {
    setIsAreaModalOpen(false);
  };

  const handleAreaData = (area, direction, action) => {
    console.log("area", area, direction, action);
    setDetectArea(area);
    setAreaDirection(direction);
    setAction(action);
  };

  const handleQualityChange = async (value) => {
    setQuality(value); // Update the state with the selected quality
    setQualityLoading(true); // Show the loader
    try {
      const qualityResponse = await setQualitySettings(
        selectedDeviceId,
        value,
        enableAntiFlickering
      );
      toast({
        title: "Quality Settings Updated Successfully",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
      fetchData(); // Fetch updated data
      // console.log("qualityResponse", qualityResponse);
    } catch (error) {
      toast({
        title: "Failed to Update Quality Settings",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      console.error("Error updating quality settings:", error);
    } finally {
      setQualityLoading(false); // Hide the loader
    }
  };

  const fetchData = async () => {
    try {
      setMediaLoading(true);
      if (activeTab === "Media") {
        try {
          const response = await getVideoSettings(selectedDeviceId);
          const response2 = await getImageInfo(selectedDeviceId);
          // console.log("getVideoSettings", response2);
          setIrCutMode(response2.irCutMode);
          setBrightness(response.brightnessLevel);
          setContrast(response.contrastLevel);
          setSaturation(response.saturationLevel);
          setSharpness(response.sharpnessLevel);
          setHue(response.hueLevel);
          setMirror(response.mirrorEnabled);
          setFlip(response.flipEnabled);
        } finally {
          setMediaLoading(false);
        }
      } else if (activeTab === "General") {
        // Quality API

        setAntiFlickerLoading(true);
        try {
          const qualityResponse = await getQuality(selectedDeviceId);
          setQuality(qualityResponse.quality.quality);
          setEnableAntiFlickering(qualityResponse.quality.antiFlicker);
        } finally {
          setAntiFlickerLoading(false);
        }

        // Audio
        setAudioLoading(true);
        try {
          const response = await getAudioInfo(selectedDeviceId);
          setAudio(response.enabled);
        } finally {
          setAudioLoading(false);
        }

        // Mute Notifications
        setMuteNotifLoading(true);
        try {
          const muteResponse = await getMuteNotication(selectedDeviceId);
          setMuteNotifications(muteResponse.data.muteNotification);
        } finally {
          setMuteNotifLoading(false);
        }

        const smartQualityresponse = await getSmartQuality(selectedDeviceId);
        // console.log("smartQualityresponse", smartQualityresponse);
        setenableSmartQuality(smartQualityresponse.smartQuality.smartQuality);
        setdataPlan(smartQualityresponse.smartQuality.dataPlan);

        // Alerts & Human Tracking API
        if (selectedCameraType && selectedCameraType.includes("S-Series")) {
          setAiEnabledLoading(true);
          try {
            const aiResponse = await getAlertSettings(selectedDeviceId);
            setAiEnabled(aiResponse.bEnable);
          } finally {
            setAiEnabledLoading(false);
          }
        }
        if (selectedCameraType && !selectedCameraType.includes("A-Series")) {
          setHumanTrackingLoading(true);
          try {
            const aiResponse2 = await getHumanTracking(selectedDeviceId);
            setHumanTracking(aiResponse2.motionTracking);
            const mode = aiResponse2.cruiseMode?.toLowerCase();
            // console.log("human tracin", mode);

            switch (mode) {
              case "preset":
                setCruiseMode(true); // or your boolean for cruiseMode
                setType("cruise_preset");
                break;
              case "all_round":
                setCruiseMode(true); // or your boolean for cruiseMode
                setType("cruise_allround");
                break;
              case "none":
              default:
                setCruiseMode(false);
                setType("cruise_stop");
                break;
            }
          } finally {
            setHumanTrackingLoading(false);
          }
        }

        // OTA API
        if (selectedCameraType) {
          setOtaLoading(true);
          try {
            const checkOtaStatus = await getOta(selectedDeviceId);
            // console.log("getOta", checkOtaStatus);
            // Extract firmware version after the second underscore
            const currentFirmware =
              checkOtaStatus?.data?.currentFirmware?.split("_")[2] ||
              "N/A";

            const latestFirmware =
              checkOtaStatus?.data?.new_availableFirmware || "N/A";

            setOtaVersion(currentFirmware);
            setUpdateFirmwareButton(
              checkOtaStatus &&
                checkOtaStatus.data?.data !== "version up to date" &&
                currentFirmware !== latestFirmware,
            );
          } finally {
            setOtaLoading(false);
          }
        }
      } else if (
        activeTab === "AI Settings" &&
        activeDropdown === "Motion Detection"
      ) {
        const response = await getMotionDetection(selectedDeviceId);
        const response2 = await getMotionAudioLightAlert(selectedDeviceId);
        // console.log("getMotionAudioLightAlert", response2);
        setMotionEnabled(response.enabled);
        setMotionSensitivity(response.detectionGrid.sensitivityLevel);
        setMotionAudioAlert(response2.AlarmSound.Enabled);
        setMotionLightAlert(response2.AlarmWhiteLight.Enabled);
        // setMotionAudioAlert(response.alarmOut.audioAlert.enabled);
        // setMotionLightAlert(response.alarmOut.lightAlert.enabled);
        // // console.log("getMotionDetection", response);
      } else if (
        activeTab === "AI Settings" &&
        activeDropdown === "Human Detection"
      ) {
        // // console.log("getAISettings");
        const response = await getHumanoid(selectedDeviceId);
        setHumanEnabled(response.Enabled ? response.Enabled : response.enabled);
        setHumanSensitivity(response.Sensitivity);
        setHumanSensitivityLevel(response.sensitivityStep);
        setHumanAudioAlert(response.AlarmOut.AudioAlert.Enabled);
        setHumanLightAlert(response.AlarmOut.LightAlert.Enabled);
        // // console.log("getHumanDetection", response);
      } else if (
        activeTab === "AI Settings" &&
        activeDropdown === "Face Detection"
      ) {
        const response = await getFace(selectedDeviceId);
        setFaceEnabled(response.Enabled);
        setFaceSensitivity(response.Sensitivity);
        setAudioAlert(response.AlarmOut.AudioAlert.Enabled);
        setLightAlert(response.AlarmOut.LightAlert.Enabled);
        // // console.log("getFace", response);
      } else if (
        activeTab === "AI Settings" &&
        activeDropdown === "Line Crossing Detection"
      ) {
        const response = await getLineCross(selectedDeviceId);
        // console.log("Line Cross Detection", response);
        setLineCrossEnabled(response.Enabled);
        setLineCrossSensitivity(response.Sensitivity);
        setLineCrossAudioAlert(response.AlarmOut.AudioAlert.Enabled);
        setLineCrossLightAlert(response.AlarmOut.LightAlert.Enabled);
        setDetectLine(response.DetectLine);
        setDirection(response.Direction);
        // // console.log("getLineCross", response);
      } else if (
        activeTab === "AI Settings" &&
        activeDropdown === "Area Detection"
      ) {
        const response = await getAreaDetection(selectedDeviceId);
        // console.log("Area Detection", response);
        setAreaEnabled(response.Enabled);
        setAreaSensitivity(response.Sensitivity);
        setAreaAudioAlert(response.AlarmOut.AudioAlert.Enabled);
        setAreaLightAlert(response.AlarmOut.LightAlert.Enabled);
        setAction(response.Action);
        setAreaDirection(response.Direction);
        setDetectArea(response.DetectRegion);
        setAreaDuration(response.MinDuration);
        setAreaAlarmTime(response.RepeatAlarmTime);
        // console.log("getAreaDetection", response);
      } else if (
        activeTab === "AI Settings" &&
        activeDropdown === "Traffic Detection"
      ) {
        const response = await getCustomerStats(selectedDeviceId);
        // console.log("Customer Traffice", response);
        setTrafficEnabled(response.Enabled);
        setTrafficDirection(response.Direction);
        setDetectTraffic(response.DetectLine);
        // // console.log("getCustomerStats", response);
      } else if (
        activeTab === "AI Settings" &&
        activeDropdown === "Unattended Object"
      ) {
        const response = await getUnattendedObjectDetection(selectedDeviceId);
        // console.log("Unattended", response);
        setUnattendedEnabled(response.Enabled);
        setUnattendedSensitivity(response.Sensitivity);
        setUnattendedAudioAlert(response.AlarmOut.AudioAlert.Enabled);
        setUnattendedLightAlert(response.AlarmOut.LightAlert.Enabled);
        setUnattendedDuration(response.Duration);
        // setUnattendedDirection(null);
        setDetectUnattended(response.DetectAera);
        // // console.log("getunattendedobject", response);
      } else if (
        activeTab === "AI Settings" &&
        activeDropdown === "Missing Object"
      ) {
        const response = await getMissingObjectDetection(selectedDeviceId);
        // console.log("Missing Object", response);
        setMissingEnabled(response.Enabled);
        setMissingSensitivity(response.Sensitivity);
        setMissingAudioAlert(response.AlarmOut.AudioAlert.Enabled);
        setMissingLightAlert(response.AlarmOut.LightAlert.Enabled);
        setMissingDuration(response.Duration);
        setDetectMissing(response.DetectAera);

        // // console.log("getMissing", response);
      }
      // else if( activeTab === "Credentials" ){
      //   const response = await getUnattendedObjectDetection()
      // }
    } catch (error) {
      console.error(`Failed to fetch ${activeTab} settings:`, error);
    }
  };

  useEffect(() => {
    // Only proceed if the modal is open and is the Camera Settings modal
    if (!(isModalOpen && activeModal === "Camera Settings")) {
      return;
    }

    fetchData();
  }, [isModalOpen, activeModal, activeTab, activeDropdown]);

  const handleUpdateFirmware = async () => {
    try {
      const response = await setOta(selectedDeviceId);
      setCheckStatus("");
      // console.log("setOta", selectedDeviceId);
      if (response.data === "Please insert SD card! SD card needed") {
        const toastId = "firmware error";
        if (!toast.isActive(toastId)) {
          toast({
            id: toastId,
            title: response.data,
            status: "error",
            duration: 1500,
            isClosable: true,
          });
        }
      } else {
        const toastId = "firmware success";
        if (!toast.isActive(toastId)) {
          toast({
            id: toastId,
            title: response.data || "Firmware updated successfully",
            status: "success",
            duration: 1500,
            isClosable: true,
          });
        }
      }
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: error || "Firmware update failed",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
    }
  };
  // Set AI Settings

  const handleAISettings = async () => {
    try {
      // console.log("handleAISettings", activeDropdown);
      if (activeDropdown === "Motion Detection") {
        const response = await setMotionDetection(
          selectedDeviceId,
          motionEnabled,
          motionSensitivity
          // motionAudioAlert,
          // motionLightAlert
        );
        const response2 = await setMotionAlarmSettings(
          selectedDeviceId,
          motionAudioAlert,
          motionLightAlert
        );
        // console.log("setMotionDetectionlalalalallala", response);
        toast({
          title: "Motion Settings Updated Successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else if (activeDropdown === "Human Detection") {
        const response = await setHumanoid(
          selectedDeviceId,
          humanEnabled,
          humanSensitivity,
          humanSensitivityLevel,
          humanAudioAlert,
          humanLightAlert
        );
        // // console.log("setHumanoid", response);
        toast({
          title: "Human Settings Updated Successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else if (activeDropdown === "Face Detection") {
        const response = await setFace(
          selectedDeviceId,
          faceEnabled,
          faceSensitivity,
          audioAlert,
          lightAlert
        );
        // console.log("setFace", response);
        toast({
          title: "Face Settings Updated Successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else if (activeDropdown === "Traffic Detection") {
        const response = await setCustomerStats(
          selectedDeviceId,
          trafficEnabled,
          detectTraffic,
          trafficDirection
        );
        // console.log("setLineCross", response);
        toast({
          title: "Customer Traffic Detection Settings Updated Successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else if (activeDropdown === "Line Crossing Detection") {
        if (lineCrossEnabled === true) {
          const userConfirmed = await new Promise((resolve) => {
            setDialogResolve(() => resolve); // store resolver correctly

            setIsAlertDialogOpen(true); // open dialog
          });

          if (!userConfirmed) return;

          await setMotionDetection(selectedDeviceId, false, 50);

          await setHumanoid(
            selectedDeviceId,

            false,

            5,

            undefined,

            false,

            false
          );

          await setFace(selectedDeviceId, false, 5, false, false);
        }
        const response = await setLineCross(
          selectedDeviceId,
          lineCrossEnabled,
          lineCrossSensitivity,
          lineCrossAudioAlert,
          lineCrossLightAlert,
          detectLine,
          direction
        );

        // console.log("setLineCross", response);
        toast({
          title: "Line Crossing Settings Updated Successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else if (activeDropdown === "Area Detection") {
        const response = await setAreaDetection(
          selectedDeviceId,
          areaEnabled,
          areaSensitivity,
          areaAudioAlert,
          areaLightAlert,
          detectArea,
          areaDirection,
          Action,
          areaAlarmTime,
          areaDuration
        );

        // console.log("setAreaDetection", response);
        toast({
          title: "Area Detection Settings Updated Successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else if (activeDropdown === "Missing Object") {
        const response = await setMissingObjectDetection(
          selectedDeviceId,
          missingEnabled,
          missingSensitivity,
          missingAudioAlert,
          missingLightAlert,
          detectMissing,
          missingDuration
        );
        // console.log("setMissingObjectDetection", response);
        toast({
          title: "Missing Object Settings Updated Successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else if (activeDropdown === "Unattended Object") {
        const response = await setUnattendedObjectDetection(
          selectedDeviceId,
          unattendedEnabled,
          unattendedSensitivity,
          unattendedAudioAlert,
          unattendedLightAlert,
          detectUnattended,
          unattendedDuration
        );
        // console.log("setUnattendedObjectDetection", response);
        toast({
          title: "Unattended Object Settings Updated Successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error("Error updating camera:", error);
    }
  };

  const handleCredentialSettings = async () => {
    // if (activeTab === "Credentials") {
    //   if (!cameraOldPassword || !cameraPassword || !cameraConfirmPassword) {
    //     toast({
    //       description: "All fields are required",
    //       status: "error",
    //       duration: 1500,
    //       isClosable: true,
    //     });
    //     return;
    //   }
    // }

    if (
      activeTab === "Credentials" &&
      cameraPassword !== cameraConfirmPassword
    ) {
      toast({
        description: "Both passwords do not match.",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      return;
    }
    try {
      const data = await changeCameraCredentials(
        selectedDeviceId,
        cameraUsername,
        cameraOldPassword,
        cameraPassword
      );

      toast({
        title: data.message || "Camera credentials updated successfully",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
      closeModal();
    } catch (error) {
      toast({
        title: error.message || "Credentials change failed",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
    }
  };

  // Reboot Settings
  const handleRebootCamera = async () => {
    try {
      setIsLoading(true);

      const response = await rebootCamera(selectedDeviceId);

      toast({
        title: "Camera Rebooted Successfully",
        status: "success",
        duration: 1500,
        isClosable: true,
      });

      setSelectedDeviceId(null);
      closeModal();
    } catch (error) {
      toast({
        title: "Reboot Failed",
        description: error.message || "Something went wrong.",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // handle General Settings
  const handleGeneralSettings = async () => {
    try {
      // try {
      const response = await setAudioInfo(selectedDeviceId, audio);
      // } catch (error) {
      //   console.error("Error updating camera:", error);
      // }
      const aiResponse = await setAlertSettings(selectedDeviceId, aiEnabled);
      // const savesmartQuality = await setSmartQuality(
      //   selectedDeviceId,
      //   enablesmartQuality,
      //   dataPlan
      // );
      const cruiseModeValue =
        type === "cruise_preset"
          ? "preset"
          : type === "cruise_allround"
            ? "all_round"
            : "none";
      const humanTrackingResponse = await setHumanTrackingSettings(
        selectedDeviceId,
        humanTracking,
        cruiseModeValue
      );
      fetchData();
      setSelectedDeviceId(null);
      closeModal();
      toast({
        title: "Settings Updated Successfully",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error updating camera:", error);
    }
  };

  // handle Media setting
  const handleMediaSettings = async () => {
    setMediaSaving(true);
    try {
      const response = await setImageInfo(selectedDeviceId, irCutMode);
      const response2 = await setVideoSettings(
        selectedDeviceId,
        brightness,
        contrast,
        saturation,
        sharpness,
        hue,
        mirror,
        flip
      );
      // console.log("updateVideoSettings", response2);
      fetchData();
      setSelectedDeviceId(null);
      closeModal();
      toast({
        title: "Settings Updated Successfully",
        // description: "The video failed to load.",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error updating camera:", error);
    } finally {
      setMediaSaving(false);
    }
  };

  const resetStates = () => {
    // General
    setAiEnabled(false);
    setHumanTracking(false);
    setMuteNotifications(false);
    setAudio(false);
    setenableSmartQuality(false);
    setEnableAntiFlickering(false);
    setQuality("");
    setdataPlan(0);
    setOtaVersion("");
    setUpdateFirmwareButton(false);

    // Media
    setBrightness(0);
    setContrast(0);
    setSaturation(0);
    setHue(0);
    setSharpness(0);
    setFlip(false);
    setMirror(false);
    setIrCutMode(false);

    // AI Settings
    setMotionEnabled(false);
    setMotionSensitivity(0);
    setMotionAudioAlert(false);
    setMotionLightAlert(false);

    setHumanEnabled(false);
    setHumanSensitivity(0);
    setHumanSensitivityLevel(0);
    setHumanAudioAlert(false);
    setHumanLightAlert(false);

    setFaceEnabled(false);
    setAudioAlert(false);
    setLightAlert(false);
    setFaceSensitivity(0);

    setLineCrossEnabled(false);
    setLineCrossAudioAlert(false);
    setLineCrossLightAlert(false);
    setLineCrossSensitivity(0);
    setDetectLine(null);
    setDirection(null);

    setAreaEnabled(false);
    setAreaAudioAlert(false);
    setAreaLightAlert(false);
    setAreaSensitivity(0);
    setDetectArea([]);
    setAreaDirection(null);
    setAction("");
    setAreaDuration(0);
    setAreaAlarmTime(0);

    setTrafficEnabled(false);
    setDetectTraffic(null);
    setTrafficDirection(null);

    setUnattendedEnabled(false);
    setUnattendedAudioAlert(false);
    setUnattendedLightAlert(false);
    setUnattendedSensitivity(0);
    setDetectUnattended(null);
    setUnattendedDirection(null);
    setUnattendedDuration(0);

    setMissingEnabled(false);
    setMissingAudioAlert(false);
    setMissingLightAlert(false);
    setMissingSensitivity(0);
    setDetectMissing(null);
    setMissingDirection(null);
    setMissingDuration(0);

    // Other UI states
    setSmartQualityActiveModal(null);
    setActiveDropdown(null);
    setQualityLoading(false);
    setIsCanvasModalOpen(false);
    setIsAreaModalOpen(false);
    setIsTrafficModalOpen(false);
    setIsUnattendedModalOpen(false);
    setIsMissingModalOpen(false);

    // Reset loading flags to avoid flicker on reopen
    setAudioLoading(true);
    setMuteNotifLoading(true);
    setAiEnabledLoading(true);
    setHumanTrackingLoading(true);
    setOtaLoading(true);
    setSmartQLoading(true);
    setAntiFlickerLoading(true);
    setMediaLoading(true);

    setCameraOldPassword("");
    setCameraPassword("");
    setConfirmCameraPassword("");
  };

  const closeModal = () => {
    resetStates();
    setActiveModal(null);
    setActiveTab("General");
    onClose();
  };

  const handleToggleSmart = async (newState) => {
    try {
      const response = await setSmartQuality(
        selectedDeviceId,
        newState,
        dataPlan
      );
      console.log("setSmartQuality", response);
      setenableSmartQuality(newState);
      setSmartQualityActiveModal(null);
      toast({
        title: "Smart Quality Settings Updated Successfully",
        status: "success",
        duration: 1500,
      });
    } catch (error) {
      console.error("Error updating camera:", error);
    }
  };

  const handleDataPlanChange = (e, setDataPlan) => {
    const value = e.target.value;
    const toastId = "only-numbers-toast";

    if (/^\d*\.?\d*$/.test(value) && Number(value) >= 0) {
      setDataPlan(value);
    } else {
      if (!toast.isActive(toastId)) {
        toast({
          id: toastId,
          description: "Only numbers are allowed.",
          status: "warning",
          duration: 1500,
          isClosable: true,
        });
      }
    }
  };

  const handleSave = () => {
    switch (activeTab) {
      case "General":
        handleGeneralSettings();
        break;
      case "Media":
        handleMediaSettings();
        break;
      case "AI Settings":
        handleAISettings();
        break;
      case "Credentials":
        handleCredentialSettings();
      default:
        break;
    }
  };

  const handleToggleMuteNotification = async () => {
    const newValue = !muteNotifications;
    setMuteNotifications(newValue); // optimistic UI

    try {
      const response = await updateMutenotification(selectedDeviceId, newValue);

      if (response.success) {
        toast({
          title: "Mute Notifications settings updated successfully",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
      } else {
        // backend responded with success: false
        toast({
          title: response.message || "Failed to update mute notification",
          status: "error",
          duration: 2000,
          isClosable: true,
        });
        // revert toggle
        setMuteNotifications((prev) => !prev);
      }
    } catch (error) {
      console.error("Failed to update mute notification:", error);
      toast({
        title: "An error occurred while updating mute notification",
        status: "error",
        duration: 2000,
        isClosable: true,
      });
      // revert toggle
      setMuteNotifications((prev) => !prev);
    }
  };

  const handleToggleAntiFlickering = async () => {
    const newValue = !enableAntiFlickering;
    setEnableAntiFlickering(newValue); // optimistic UI

    try {
      const qualityResponse = await setQualitySettings(
        selectedDeviceId,
        quality,
        newValue
      );
      toast({
        title: "Anti Flickering Updated Successfully",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
      fetchData(); // Fetch updated data
    } catch (error) {
      toast({
        title: "Failed to Update Anti Flickering",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      console.error("Error updating quality settings:", error);
    }
  };

  const activateCruiseModeModel = () => {
    if (cruiseMode) {
      // If already active → turning it off
      setCruiseMode(false);
      setType("cruise_stop");
    } else {
      // If OFF → open modal instead of directly setting false
      onCruiseModeOpen();
    }
  };

  const today = new Date().toISOString();
  return (
    <>
      <Modal
        onClose={closeModal}
        isOpen={isModalOpen && activeModal === "Camera Settings"}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          w={{ base: "90%", md: "100%", lg: "100%" }}
          bg={useColorModeValue(
            theme.colors.custom.lightModeBg,
            theme.colors.custom.darkModeBg
          )}
          color={textColor}
          maxW="656px"
          boxShadow={modalBoxShadow}
        // h="675PX"
        >
          <ModalHeader
            textAlign={"center"}
            p={1}
            mt={3}
            fontSize={"LG"}
            color={textColor}
          >
            Camera Settings
          </ModalHeader>

          {/* Modal Body */}
          <ModalBody>
            {/* Tabs */}
            <Tabs
              variant="unstyled"
              mb={6}
              onChange={(index) =>
                setActiveTab(
                  ["General", "Media", "AI Settings", "Credentials"][index]
                )
              }
            >
              <TabList overflowX="auto" whiteSpace="nowrap">
                <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: secondaryTextColor,
                  }}
                >
                  General
                </Tab>
                <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: secondaryTextColor,
                  }}
                >
                  Media
                </Tab>
                <Tab
                  _selected={{
                    fontWeight: "bold",
                    borderBottom: "4px solid",
                    borderColor: secondaryTextColor,
                  }}
                >
                  AI Settings
                </Tab>
                {!selectedCameraType?.includes("Augentix") && (
                  <Tab
                    _selected={{
                      fontWeight: "bold",
                      borderBottom: "4px solid",
                      borderColor: secondaryTextColor,
                    }}
                  >
                    Credentials
                  </Tab>
                )}
                {/* {selectedCameraType === "Wifi-S-Series" && (
                  <Tab
                    _selected={{
                      fontWeight: "bold",
                      borderBottom: "4px solid",
                      borderColor: saveButtonBackgroundColor,
                    }}
                  >
                    Wifi Settings
                  </Tab>
                )} */}
              </TabList>
            </Tabs>

            {/* Conditional Content Based on Active Tab */}
            {activeTab === "General" && (
              <>
                {selectedCameraType &&
                  selectedCameraType.includes("S-Series") && (
                    <>
                      <Flex
                        justifyContent="space-between"
                        alignItems="center"
                        mb={4}
                      >
                        <Text>AI Reports</Text>
                        {aiEnabledLoading ? (
                          <Skeleton
                            height="20px"
                            width="40px"
                            borderRadius="full"
                          />
                        ) : (
                          <Switch
                            isChecked={aiEnabled}
                            onChange={() => setAiEnabled(!aiEnabled)}
                            size="md"
                          />
                        )}
                      </Flex>
                     


                    </>
                  )}
                {/* cruise Mode */}
                {selectedCameraType &&
                  !selectedCameraType.includes("A-Series") && (
                    <>
                     {/* human Tracking */}
                     <Flex
                     justifyContent="space-between"
                     alignItems="center"
                     mb={4}
                   >
                     <Text>Human Tracking</Text>
                     {humanTrackingLoading ? (
                       <Skeleton
                         height="20px"
                         width="40px"
                         borderRadius="full"
                       />
                     ) : (
                       <Switch
                         isChecked={humanTracking}
                         onChange={() => setHumanTracking(!humanTracking)}
                         size="md"
                       // sx={{
                       //   "span.chakra-switch__track": {
                       //     // This sets the color when the switch is OFF (unchecked)
                       //     bg: secondaryTextColor,

                       //     // This sets the color when the switch is ON (checked)
                       //     _checked: {
                       //       bg: switchColor,
                       //     },
                       //   },
                       // }}
                       />
                     )}
                   </Flex>
                    <Flex
                      justifyContent="space-between"
                      alignItems="center"
                      mb={4}
                    >
                      <Text>Cruise Mode</Text>
                      {humanTrackingLoading ? (
                        <Skeleton
                          height="20px"
                          width="40px"
                          borderRadius="full"
                        />
                      ) : (
                        <Switch
                          isChecked={cruiseMode}
                          onChange={activateCruiseModeModel}
                          size="md"
                        />
                      )}
                    </Flex>
                  </>
                  )}
                <Flex
                  justifyContent="space-between"
                  alignItems="center"
                  mb={4}
                  display={{ base: "flex", md: "flex", lg: "none" }}
                >
                  <Text>Mute Notifications</Text>
                  {muteNotifLoading ? (
                    <Skeleton height="20px" width="40px" borderRadius="full" />
                  ) : (
                    <Switch
                      isChecked={muteNotifications}
                      onChange={handleToggleMuteNotification}
                      size="md"
                    />
                  )}
                </Flex>
                {/* {selectedCameraType &&
                  !selectedCameraType.includes("Augentix") && ( */}
                <Flex justifyContent="space-between" alignItems="center" mb={4}>
                  <Text>Audio</Text>
                  {audioLoading ? (
                    <Skeleton height="20px" width="40px" borderRadius="full" />
                  ) : (
                    <Switch
                      isChecked={audio}
                      onChange={() => setAudio(!audio)}
                      size="md"
                    />
                  )}
                </Flex>
                {/* )} */}

                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text>Camera name</Text>
                  <Text fontWeight="bold">{selectedCameraName}</Text>
                  {/* <Input
                    disabled
                    defaultValue={selectedCameraName}
                    size="sm"
                    maxW="60%"
                  /> */}
                </Flex>

                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text>Camera model</Text>
                  <Text fontWeight="bold">{selectedCameraType}</Text>
                </Flex>

                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text>Device ID</Text>
                  <Text fontWeight="bold">{selectedDeviceId}</Text>
                </Flex>

                {otaVersion && (
                  <Flex
                    alignItems="center"
                    justifyContent="space-between"
                    mb={4}
                  >
                    <Text>Firmware</Text>
                    {otaLoading ? (
                      <Skeleton height="40px" width="120px" borderRadius="md" />
                    ) : (
                      <Text fontWeight="bold">
                        {updateFirmwareButton && (
                          <Button
                            mr={2}
                            colorScheme="green"
                            variant={"outline"}
                            onClick={handleUpdateFirmware}
                          >
                            <MdOutlineSystemUpdateAlt size={12} />
                          </Button>
                        )}
                        {otaVersion}
                      </Text>
                    )}
                  </Flex>
                )}

                <Flex justifyContent="space-between" alignItems="center" mb={4}>
                  <>
                    <Flex alignItems={"center"}>
                      <Text>Anti Flickering</Text>
                    </Flex>

                    {antiFlickerLoading ? (
                      <Skeleton
                        height="20px"
                        width="40px"
                        borderRadius="full"
                      />
                    ) : (
                      <Switch
                        isChecked={enableAntiFlickering}
                        onChange={() => handleToggleAntiFlickering()}
                        size="md"
                      />
                    )}
                  </>
                </Flex>

                <Flex justifyContent="space-between" alignItems="center" mb={4}>
                  {selectedCameraType &&
                    !selectedCameraType.includes("Wifi") && (
                      <>
                        <Flex alignItems={"center"}>
                          <Text>Smart Quality</Text>
                          <Tooltip
                            label="Only for SIM based Cameras"
                            aria-label="SIM based Tooltip"
                            placement="right"
                          >
                            <Text ml={2} cursor="pointer">
                              <FiInfo />
                            </Text>
                          </Tooltip>
                        </Flex>

                        <Switch
                          isChecked={enablesmartQuality}
                          onChange={() =>
                            handleToggleSmartQuality("Smart Quality")
                          }
                          size="md"
                        />
                      </>
                    )}
                </Flex>

                <Flex alignItems="center" justifyContent="space-between">
                  <Text>Quality</Text>
                  {/* <Flex maxW="60%" alignItems="center"> */}
                  {antiFlickerLoading ? (
                    <Skeleton
                      height="36px"
                      w={{ base: "35%", md: "35%", lg: "35%" }}
                      borderRadius="8px"
                    />
                  ) : (
                    <Select
                      disabled={enablesmartQuality}
                      value={quality}
                      onChange={(e) => handleQualityChange(e.target.value)}
                      pt={2}
                      width={"auto"}
                      borderColor={secondaryTextColor}
                      fontSize="16px"
                    // flex={1}
                    // style={{
                    //   padding: "2px",
                    //   fontSize: "14px",
                    //   backgroundColor: selectBgColor,
                    //   color: textColor,
                    //   border: "1px solid",
                    //   borderColor: selectBorder,
                    //   borderRadius: "8px",
                    //   height: "3.4vh",
                    //   width: "100%", // Use 100% and set maxWidth separately
                    //   maxWidth: "25vw",
                    //   minWidth: "25vw",
                    //   flex: 1, // help distribute width on small screens
                    // }}
                    >
                      {selectedDeviceId &&
                        selectedCameraType.includes("Augentix") ? (
                        <>
                          <option value="mid">Low (~2.1 GB/day)</option>
                          <option value="high">Mid (~4.32 GB/day)</option>
                          <option value="veryhigh">High (~8.64 GB/day)</option>
                        </>
                      ) : (
                        <>
                          <option value="verylow">
                            Very Low (~540 MB/day)
                          </option>
                          <option value="low">Low (~1.08 GB/day) </option>
                          <option value="mid">Medium (~2.1 GB/day)</option>
                          <option value="high">High (~4.32 GB/day)</option>
                          <option value="veryhigh">
                            Very High (~8.64 GB/day)
                          </option>
                        </>
                      )}
                    </Select>
                  )}
                  {qualityLoading && <Spinner size="sm" ml={0} />}{" "}
                  {/* Loader next to the input */}
                  {/* </Flex> */}
                </Flex>
                {/* <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text>Cruise Mode</Text>
                  <Select
                    value={cruiseMode}
                    onChange={(e) => setCruiseMode(e.target.value)}
                    size="sm"
                    maxW="60%"
                  >
                    <option value="cruise_stop">None</option>
                    <option value="cruise_preset">Preset</option>
                    <option value="cruise_allround">All Round</option>
                  </Select>
                  {qualityLoading && <Spinner size="sm" ml={0} />}{" "}
                </Flex> */}

                {/* <Divider mb={4} />

                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text>Time Zone</Text>
                  <Select
                    value={timeZoneOffset}
                    onChange={handleTimeZoneChange}
                    size="sm"
                    maxW="60%"
                  >
                    {[
                      "-12:00",
                      "-11:00",
                      "-10:00",
                      "-09:00",
                      "-08:00",
                      "-07:00",
                      "-06:00",
                      "-05:00",
                      "-04:00",
                      "-03:00",
                      "-02:00",
                      "-01:00",
                      "+00:00",
                      "+01:00",
                      "+02:00",
                      "+03:00",
                      "+04:00",
                      "+05:00",
                      "+05:30",
                      "+06:00",
                      "+07:00",
                      "+08:00",
                      "+09:00",
                      "+10:00",
                      "+11:00",
                      "+12:00",
                    ].map((tz) => (
                      <option key={tz} value={tz}>{`GMT ${tz}`}</option>
                    ))}
                  </Select>
                </Flex> */}
              </>
            )}

            {/* Media Tab Content */}
            {activeTab === "Media" && (
              <Box>
                {/* <Text mb={4} fontWeight="bold">Media Settings</Text> */}

                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text w={"45%"}>IR Mode</Text>
                  {mediaLoading ? (
                    <Skeleton
                      height="36px"
                      w={{ base: "65%", md: "55%", lg: "55%" }}
                      borderRadius="8px"
                    />
                  ) : (
                    <Menu matchWidth>
                      <MenuButton
                        as={Button}
                        w={{ base: "65%", md: "55%", lg: "55%" }}
                        textAlign="left"
                        variant="outline"
                        rightIcon={<ChevronDownIcon />}
                        borderColor={secondaryTextColor}
                        fontSize={"16px"}
                        fontWeight="normal"
                        _active={{
                          bg: "transparent",
                          borderColor: secondaryTextColor,
                        }}
                        _hover={{
                          bg: "transparent",
                          borderColor: secondaryTextColor,
                        }}
                      >
                        {{
                          auto: "IrLedMode",
                          light: "Light Mode",
                          smart: "Smart Mode",
                          daylight: "Daylight Mode",
                          night: "Night Mode",
                        }[irCutMode] || "IrLedMode"}
                      </MenuButton>
                      <MenuList>
                        <MenuItem
                          onClick={() => setIrCutMode("auto")}
                          justifyContent="space-between"
                        >
                          IrLedMode
                          <Tooltip label="Click here to know what is this" hasArrow placement="top">
                            <Box
                              as="span"
                              onClick={(e) =>
                                handleGuideOpen(e, ["./images/IrLedModeGuide.png"])
                              }

                            >
                              <IoMdHelpCircleOutline />
                            </Box>
                          </Tooltip>
                        </MenuItem>
                        <MenuItem
                          onClick={() => setIrCutMode("light")}
                          justifyContent="space-between"
                        >
                          Light Mode
                          <Tooltip label="Click here to know what is this" hasArrow placement="top">
                            <Box
                              as="span"
                              onClick={(e) =>
                                handleGuideOpen(e, ["./images/LightmodeGuide.png"])
                              }

                            >
                              <IoMdHelpCircleOutline />
                            </Box>
                          </Tooltip>
                        </MenuItem>
                        <MenuItem
                          onClick={() => setIrCutMode("smart")}
                          justifyContent="space-between"
                        >
                          Smart Mode
                          <Tooltip label="Click here to know what is this" hasArrow placement="top">
                            <Box
                              as="span"
                              onClick={(e) =>
                                handleGuideOpen(e, ["./images/SmartModeGuide.png"])
                              }

                            >
                              <IoMdHelpCircleOutline />
                            </Box>
                          </Tooltip>
                        </MenuItem>
                        <MenuItem
                          onClick={() => setIrCutMode("daylight")}
                          justifyContent="space-between"
                        >
                          Daylight Mode
                          <Tooltip label="Click here to know what is this" hasArrow placement="top">
                            <Box
                              as="span"
                              onClick={(e) =>
                                handleGuideOpen(e, ["./images/DaylightModeGuide.png"])
                              }

                            >
                              <IoMdHelpCircleOutline />
                            </Box>
                          </Tooltip>
                        </MenuItem>
                        <MenuItem
                          onClick={() => setIrCutMode("night")}
                          justifyContent="space-between"
                        >
                          Night Mode
                          <Tooltip label="Click here to know what is this" hasArrow placement="top">
                            <Box
                              as="span"
                              onClick={(e) =>
                                handleGuideOpen(e, ["./images/NightModeGuide.png"])
                              }
                            >
                              <IoMdHelpCircleOutline />
                            </Box>
                          </Tooltip>
                        </MenuItem>
                      </MenuList>
                    </Menu>
                  )}
                  {/* <IconButton aria-label="Info" icon={<InfoIcon />} size="xs" variant="ghost" /> */}
                </Flex>
                {selectedCameraType && !selectedCameraType.includes("Augentix") && (<>
                  {/* Brightness Slider */}
                  <Flex alignItems="center" justifyContent="space-between" mb={4}>
                    <Text w={{ base: "105px", md: "260px", lg: "260px" }}>
                      Brightness
                    </Text>
                    <Box flex="1" mx={4}>
                      {mediaLoading ? (
                        <Skeleton height="8px" borderRadius="full" />
                      ) : (
                        <Slider
                          value={brightness}
                          onChange={(val) => setBrightness(val)}
                          min={0}
                          max={100}
                          step={1}
                        >
                          <SliderTrack>
                            <SliderFilledTrack />
                          </SliderTrack>
                          <SliderThumb />
                        </Slider>
                      )}
                    </Box>
                    <Text
                      w={{ base: "45px", md: "45px", lg: "45px" }}
                      textAlign="right"
                    >
                      {mediaLoading ? "--%" : `${brightness}%`}
                    </Text>
                  </Flex>

                  {/* Contrast Slider */}
                  <Flex alignItems="center" justifyContent="space-between" mb={4}>
                    <Text w={{ base: "105px", md: "260px", lg: "260px" }}>
                      Contrast
                    </Text>

                    <Box flex="1" mx={4}>
                      {mediaLoading ? (
                        <Skeleton height="8px" borderRadius="full" />
                      ) : (
                        <Slider
                          value={contrast}
                          onChange={(val) => setContrast(val)}
                          min={0}
                          max={100}
                          step={1}
                        >
                          <SliderTrack>
                            <SliderFilledTrack />
                          </SliderTrack>
                          <SliderThumb />
                        </Slider>
                      )}
                    </Box>

                    <Text
                      w={{ base: "45px", md: "45px", lg: "45px" }}
                      textAlign="right"
                    >
                      {mediaLoading ? "--%" : `${contrast}%`}
                    </Text>
                  </Flex>

                  {/* Saturation Slider */}
                  <Flex alignItems="center" justifyContent="space-between" mb={4}>
                    <Text w={{ base: "105px", md: "260px", lg: "260px" }}>
                      Saturation
                    </Text>

                    <Box flex="1" mx={4}>
                      {mediaLoading ? (
                        <Skeleton height="8px" borderRadius="full" />
                      ) : (
                        <Slider
                          value={saturation}
                          onChange={(val) => setSaturation(val)}
                          min={0}
                          max={100}
                          step={1}
                        >
                          <SliderTrack>
                            <SliderFilledTrack />
                          </SliderTrack>
                          <SliderThumb />
                        </Slider>
                      )}
                    </Box>
                    <Text
                      w={{ base: "45px", md: "45px", lg: "45px" }}
                      textAlign="right"
                    >
                      {mediaLoading ? "--%" : `${saturation}%`}
                    </Text>
                  </Flex>

                  {/* Hue Slider */}
                  <Flex alignItems="center" justifyContent="space-between" mb={4}>
                    <Text w={{ base: "105px", md: "260px", lg: "260px" }}>
                      Hue
                    </Text>
                    <Box flex="1" mx={4}>
                      {mediaLoading ? (
                        <Skeleton height="8px" borderRadius="full" />
                      ) : (
                        <Slider
                          value={hue}
                          onChange={(val) => setHue(val)}
                          min={0}
                          max={100}
                          step={1}
                        >
                          <SliderTrack>
                            <SliderFilledTrack />
                          </SliderTrack>
                          <SliderThumb />
                        </Slider>
                      )}
                    </Box>
                    <Text
                      w={{ base: "45px", md: "45px", lg: "45px" }}
                      textAlign="right"
                    >
                      {mediaLoading ? "--%" : `${hue}%`}
                    </Text>
                  </Flex>

                  {/* Sharpness Slider */}
                  <Flex alignItems="center" justifyContent="space-between" mb={4}>
                    <Text w={{ base: "105px", md: "260px", lg: "260px" }}>
                      Sharpness
                    </Text>
                    <Box flex="1" mx={4}>
                      {mediaLoading ? (
                        <Skeleton height="8px" borderRadius="full" />
                      ) : (
                        <Slider
                          value={sharpness}
                          onChange={(val) => setSharpness(val)}
                          min={0}
                          max={100}
                          step={1}
                        >
                          <SliderTrack>
                            <SliderFilledTrack />
                          </SliderTrack>
                          <SliderThumb />
                        </Slider>
                      )}
                    </Box>
                    <Text
                      w={{ base: "45px", md: "45px", lg: "45px" }}
                      textAlign="right"
                    >
                      {mediaLoading ? "--%" : `${sharpness}%`}
                    </Text>
                  </Flex>

                </>)}
                {/* Flip Check box */}
                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text flex="1">Flip</Text>
                  {mediaLoading ? (
                    <Skeleton height="20px" width="40px" borderRadius="full" />
                  ) : (
                    <Switch
                      size="sm"
                      isChecked={flip}
                      onChange={() => setFlip(!flip)}
                    />
                  )}
                </Flex>

                {/* Mirror Check box */}
                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text flex="1">Mirror</Text>
                  {mediaLoading ? (
                    <Skeleton height="20px" width="40px" borderRadius="full" />
                  ) : (
                    <Switch
                      size="sm"
                      isChecked={mirror}
                      onChange={() => setMirror(!mirror)}
                    />
                  )}
                </Flex>

                {/* <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text>Media Quality</Text>
                  <Input placeholder="Enter media quality" size="sm" maxW="60%" />
                </Flex> */}

                {/* <Divider mb={2} />

                <Flex w="full" justifyContent="space-between">
                  <Button
                    p={1}
                    colorScheme="red"
                    variant="outline"
                    // textDecoration={"underline"}
                    size="sm"
                    onClick={() => handleRebootCamera()}
                    isDisabled={isLoading}
                    isLoading={isLoading}
                  >
                    Reboot Camera
                  </Button>
                  <Spacer />
                  <Button
                    variant="outline"
                    size="sm"
                    mr={2}
                    onClick={closeModal}
                  >
                    Close
                  </Button>
                  <Button
                    size="sm"
                    background={saveButtonBackgroundColor}
                    color={saveButtonColor}
                    fontWeight={"normal"}
                    _hover={{
                      backgroundColor: saveButtonHoverBackgroundColor,
                      color: saveButtonHoverColor,
                    }}
                    onClick={() => handleMediaSettings()}
                  >
                    Save
                  </Button>
                </Flex> */}
              </Box>
            )}

            {activeTab === "AI Settings" && (
              <Box>
                {/* Dropdown for Motion Detection */}
                <Box maxH={"90vh"} overflowY="auto">
                  <Flex
                    justifyContent="space-between"
                    alignItems="center"
                    // color={theme.colors.custom.primary}
                    onClick={() =>
                      setActiveDropdown(
                        activeDropdown === "Motion Detection"
                          ? null
                          : "Motion Detection"
                      )
                    }
                    cursor="pointer"
                    mb={4}
                  >
                    <Flex align="center" gap={2}>
                      <Text>Motion Detection</Text>
                      <Tooltip
                        label="Detects movement within the camera's field of view."
                        hasArrow
                        placement="top"
                        size={"xs"}
                      >
                        <span><FiInfo cursor="pointer" /></span>
                      </Tooltip>
                    </Flex>
                    <Icon
                      as={
                        activeDropdown === "Motion Detection"
                          ? ChevronUpIcon
                          : ChevronDownIcon
                      }
                    />
                  </Flex>
                  {activeDropdown === "Motion Detection" && (
                    <Box pl={4} pb={4}>
                      {/* Grid for Switches */}
                      <Grid
                        templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
                        gap={4}
                        mb={4}
                      >
                        <Flex
                          width={{ base: "auto", md: "260px" }}
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Text>Enable</Text>
                          <Switch
                            isChecked={motionEnabled}
                            onChange={() => setMotionEnabled(!motionEnabled)}
                            size="md"
                          />
                        </Flex>
                        <Flex
                          width={{ base: "auto", md: "260px" }}
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Text>Alarm Sound</Text>
                          <Switch
                            isChecked={motionAudioAlert}
                            onChange={() =>
                              setMotionAudioAlert(!motionAudioAlert)
                            }
                            size="md"
                          />
                        </Flex>
                        <Flex
                          width={{ base: "auto", md: "260px" }}
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Text>Light Alert</Text>
                          <Switch
                            isChecked={motionLightAlert}
                            onChange={() =>
                              setMotionLightAlert(!motionLightAlert)
                            }
                            size="md"
                          />
                        </Flex>
                        {/* <Flex width={{ base: 'auto', md: '260px' }} justifyContent="space-between" alignItems="center">
                          <Text>App Notification</Text>
                          <Switch size="md" />
                        </Flex> */}
                      </Grid>

                      {/* Slider for Brightness */}
                      <Flex
                        alignItems="center"
                        justifyContent="space-between"
                        mb={4}
                      >
                        <Text flex="1">Sensitivity Level</Text>
                        <Box flex="1" mx={4}>
                          <Slider
                            value={motionSensitivity}
                            onChange={(val) => setMotionSensitivity(val)}
                            min={0}
                            max={100}
                            step={1}
                          >
                            <SliderTrack>
                              <SliderFilledTrack />
                            </SliderTrack>
                            <SliderThumb />
                          </Slider>
                        </Box>
                        <Text
                          w={{ base: "45px", md: "45px", lg: "45px" }}
                          textAlign="right"
                        >
                          {motionSensitivity}%
                        </Text>
                      </Flex>
                    </Box>
                  )}
                </Box>

                {/* Dropdown for Human Detection */}
                {selectedCameraType && (
                  <Box>
                    <Flex
                      justifyContent="space-between"
                      alignItems="center"
                      // color={theme.colors.custom.primary}
                      onClick={() =>
                        setActiveDropdown(
                          activeDropdown === "Human Detection"
                            ? null
                            : "Human Detection"
                        )
                      }
                      cursor="pointer"
                      mb={4}
                    >
                      <Flex align="center" gap={2}>
                        <Text>Human Detection</Text>
                        <Tooltip
                          label="Identifies and tracks human shapes to reduce false alarms from other moving objects."
                          hasArrow
                          placement="top"
                          size={"xs"}
                        >
                          <span><FiInfo cursor="pointer" /></span>
                        </Tooltip>
                      </Flex>
                      <Icon
                        as={
                          activeDropdown === "Human Detection"
                            ? ChevronUpIcon
                            : ChevronDownIcon
                        }
                      />
                    </Flex>
                    {activeDropdown === "Human Detection" && (
                      <Box pl={4} pb={4}>
                        {selectedCameraType &&
                          selectedCameraType.includes("S-Series") ? (
                          <>
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, 1fr)",
                              }}
                              gap={4}
                              mb={4}
                            >
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                              >
                                <Text>Enable</Text>
                                <Switch
                                  isChecked={humanEnabled}
                                  onChange={() =>
                                    setHumanEnabled(!humanEnabled)
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                              >
                                <Text>Alarm Alert</Text>
                                <Switch
                                  isChecked={humanAudioAlert}
                                  onChange={() =>
                                    setHumanAudioAlert(!humanAudioAlert)
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                              >
                                <Text>Light Alert</Text>
                                <Switch
                                  isChecked={humanLightAlert}
                                  onChange={() =>
                                    setHumanLightAlert(!humanLightAlert)
                                  }
                                  size="md"
                                />
                              </Flex>
                            </Grid>
                          </>
                        ) : (
                          <>
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(1, 1fr)",
                              }}
                              gap={4}
                              mb={4}
                            >
                              <Flex
                                width={{ base: "auto", md: "auto" }}
                                justifyContent="space-between"
                                alignItems="center"
                              >
                                <Text>Enable</Text>
                                <Switch
                                  isChecked={humanEnabled}
                                  onChange={() =>
                                    setHumanEnabled(!humanEnabled)
                                  }
                                  size="md"
                                />
                              </Flex>
                            </Grid>
                          </>
                        )}
                        {selectedCameraType &&
                          selectedCameraType.includes("S-Series") ? (
                          <Flex
                            alignItems="center"
                            justifyContent="space-between"
                            mb={4}
                          >
                            <Text flex="1">Sensitivity Level</Text>
                            <Box flex="1" mx={4} position="relative">
                              <Slider
                                value={humanSensitivity}
                                onChange={(val) => setHumanSensitivity(val)}
                                min={0}
                                max={10}
                                step={2} // Makes the slider snap to 0, 20, 40, 60, 80, 100
                              >
                                <SliderTrack>
                                  <SliderFilledTrack />
                                </SliderTrack>
                                <SliderThumb />
                              </Slider>
                              {/* Custom labels for slider points */}
                              {/* <Flex justifyContent="space-between" mt={2} position="absolute" width="100%">
                            {[0, 20, 40, 60, 80, 100].map((point) => (
                              <Text key={point} fontSize="sm" textAlign="center" width="25px">
                                {point}
                              </Text>
                            ))}
                          </Flex> */}
                            </Box>
                            <Text w={"20px"} textAlign="right">
                              {humanSensitivity}
                            </Text>
                          </Flex>
                        ) : (
                          <Flex
                            alignItems="center"
                            justifyContent="space-between"
                            mb={4}
                          >
                            <Text>Sensitivity Level</Text>
                            <Select
                              value={humanSensitivityLevel}
                              onChange={(e) =>
                                setHumanSensitivityLevel(e.target.value)
                              }
                              size="sm"
                              maxW="40%"
                            >
                              <option value="lowest">Lowest</option>
                              <option value="low">Low</option>
                              <option value="normal">Normal</option>
                              <option value="high">High</option>
                              <option value="highest">Highest</option>
                            </Select>
                            {/* <IconButton aria-label="Info" icon={<InfoIcon />} size="xs" variant="ghost" /> */}
                          </Flex>
                        )}
                      </Box>
                    )}
                  </Box>
                )}

                {selectedCameraType &&
                  selectedCameraType.includes("S-Series") && (
                    <>
                      {/* Dropdown for Face Detection */}
                      <Box>
                        <Flex
                          justifyContent="space-between"
                          alignItems="center"
                          // color={theme.colors.custom.primary}
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === "Face Detection"
                                ? null
                                : "Face Detection"
                            )
                          }
                          cursor="pointer"
                          mb={4}
                        >
                          <Flex align="center" gap={2}>
                            <Text>Face Detection</Text>
                            <Tooltip
                              label="Detects and captures human faces within the monitored area."
                              hasArrow
                              placement="top"
                              size={"xs"}
                            >
                              <span><FiInfo cursor="pointer" /></span>
                            </Tooltip>
                          </Flex>
                          <Icon
                            as={
                              activeDropdown === "Face Detection"
                                ? ChevronUpIcon
                                : ChevronDownIcon
                            }
                          />
                        </Flex>
                        {activeDropdown === "Face Detection" && (
                          <Box pl={4} pb={4}>
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, 1fr)",
                              }}
                            // gap={4}
                            // mb={4}
                            >
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Enable Face Detection</Text>
                                <Switch
                                  isChecked={faceEnabled}
                                  onChange={() => setFaceEnabled(!faceEnabled)}
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Audio Alert</Text>
                                <Switch
                                  isChecked={audioAlert}
                                  onChange={() => setAudioAlert(!audioAlert)}
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Light Alert</Text>
                                <Switch
                                  isChecked={lightAlert}
                                  onChange={() => setLightAlert(!lightAlert)}
                                  size="md"
                                />
                              </Flex>
                            </Grid>
                            <Flex
                              alignItems="center"
                              justifyContent="space-between"
                              mb={4}
                            >
                              <Text flex="1">Sensitivity Level</Text>
                              <Box flex="1" mx={4}>
                                <Slider
                                  value={faceSensitivity}
                                  onChange={(val) => setFaceSensitivity(val)}
                                  min={0}
                                  max={10}
                                  step={1}
                                >
                                  <SliderTrack>
                                    <SliderFilledTrack />
                                  </SliderTrack>
                                  <SliderThumb />
                                </Slider>
                              </Box>
                              <Text w={"20px"} textAlign="right">
                                {faceSensitivity}
                              </Text>
                            </Flex>
                            {/* Add additional controls here */}
                          </Box>
                        )}
                      </Box>

                      {/* Dropdown for Line Crossing Detection */}
                      <Box>
                        <Flex
                          justifyContent="space-between"
                          alignItems="center"
                          // color={theme.colors.custom.primary}
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === "Line Crossing Detection"
                                ? null
                                : "Line Crossing Detection"
                            )
                          }
                          cursor="pointer"
                          mb={4}
                        >
                          <Flex align="center" gap={2}>
                            <Text>Line Crossing Detection</Text>
                            <Tooltip
                              label="When Line Crossing Detection is activated, Motion, Human, and Face Detection will be disabled to improve Al analytics accuracy.
Would you like to proceed?"
                              hasArrow
                              placement="top"
                              size={'xs'}
                            >
                              <span><FiInfo cursor="pointer" /></span>
                            </Tooltip>
                          </Flex>
                          <Icon
                            as={
                              activeDropdown === "Line Crossing Detection"
                                ? ChevronUpIcon
                                : ChevronDownIcon
                            }
                          />
                        </Flex>
                        {activeDropdown === "Line Crossing Detection" && (
                          <Box pl={4} pb={4}>
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, 1fr)",
                              }}
                            // gap={4}
                            // mb={4}
                            >
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Line Crossing Detection</Text>
                                <Switch
                                  isChecked={lineCrossEnabled}
                                  onChange={() =>
                                    setLineCrossEnabled(!lineCrossEnabled)
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Alarm Alert</Text>
                                <Switch
                                  isChecked={lineCrossAudioAlert}
                                  onChange={() =>
                                    setLineCrossAudioAlert(!lineCrossAudioAlert)
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Light Alert</Text>
                                <Switch
                                  isChecked={lineCrossLightAlert}
                                  onChange={() =>
                                    setLineCrossLightAlert(!lineCrossLightAlert)
                                  }
                                  size="md"
                                />
                              </Flex>
                            </Grid>
                            {/* <Flex
                            alignItems="center"
                            justifyContent="space-between"
                            mb={4}
                          >
                            <Text flex="1">Sensitivity Level</Text>
                            <Box flex="1" mx={4}>
                              <Slider
                                value={lineCrossSensitivity}
                                onChange={(val) => setLineCrossSensitivity(val)}
                                min={0}
                                max={100}
                                step={1}
                              >
                                <SliderTrack>
                                  <SliderFilledTrack />
                                </SliderTrack>
                                <SliderThumb />
                              </Slider>
                            </Box>
                            <Text>{lineCrossSensitivity}</Text>
                          </Flex> */}
                            <Flex
                              width={{ base: "auto", md: "260px" }}
                              justifyContent="space-between"
                              alignItems="center"
                              mb={4}
                            >
                              <Button onClick={openCanvasModal}>
                                Open Canvas
                              </Button>
                            </Flex>
                          </Box>
                        )}
                      </Box>

                      <LineCrossCanvas
                        isOpen={isCanvasModalOpen}
                        onClose={closeCanvasModal}
                        onCanvasData={handleCanvasData}
                        existingCoordinates={detectLine}
                        existingDirection={direction}
                        deviceId={selectedDeviceId}
                      />

                      {/* Dropdown for Traffic/Customer Statistics */}
                      <Box>
                        <Flex
                          justifyContent="space-between"
                          alignItems="center"
                          // color={theme.colors.custom.primary}
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === "Traffic Detection"
                                ? null
                                : "Traffic Detection"
                            )
                          }
                          cursor="pointer"
                          mb={4}
                        >
                          <Flex align="center" gap={2}>
                            <Text>Customer Traffic Detection</Text>
                            <Tooltip
                              label="Counts the number of people entering or exiting to analyze foot traffic flow."
                              hasArrow
                              placement="top"
                              size={"xs"}
                            >
                              <span><FiInfo cursor="pointer" /></span>
                            </Tooltip>
                          </Flex>
                          <Icon
                            as={
                              activeDropdown === "Traffic Detection"
                                ? ChevronUpIcon
                                : ChevronDownIcon
                            }
                          />
                        </Flex>
                        {activeDropdown === "Traffic Detection" && (
                          <Box pl={4} pb={4}>
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, 1fr)",
                              }}
                            // gap={4}
                            // mb={4}
                            >
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text> Customer Traffic Detection</Text>
                                <Switch
                                  isChecked={trafficEnabled}
                                  onChange={() =>
                                    setTrafficEnabled(!trafficEnabled)
                                  }
                                  size="md"
                                />
                              </Flex>
                              {/* <Flex width={{ base: 'auto', md: '260px' }} justifyContent="space-between" alignItems="center" mb={4}>
                          <Text>Audio Alert</Text>
                          <Switch isChecked={audioAlert} onChange={() => setAudioAlert(!audioAlert)} size="md" />
                        </Flex> */}
                            </Grid>
                            <Flex
                              width="100%"
                              justifyContent={"flex-start"}
                              alignItems="center"
                              mb={4}
                              gap={4}
                            >
                              <Button fontSize="sm" onClick={openTrafficModal}>
                                Open Canvas
                              </Button>

                              <Button
                                fontSize="sm"
                                onClick={onTrafficStatsOpen}
                              >
                                View Statistics
                              </Button>
                            </Flex>
                          </Box>
                        )}
                      </Box>

                      <CustomerCanvas
                        isOpen={isTrafficModalOpen}
                        onClose={closeTrafficModal}
                        onCanvasData={handleTrafficData}
                        existingCoordinates={detectTraffic}
                        existingDirection={trafficDirection}
                        deviceId={selectedDeviceId}
                      />

                      {/* Dropdown for Unattended Luggage Detection */}
                      <Box>
                        <Flex
                          justifyContent="space-between"
                          alignItems="center"
                          // color={theme.colors.custom.primary}
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === "Unattended Object"
                                ? null
                                : "Unattended Object"
                            )
                          }
                          cursor="pointer"
                          mb={4}
                        >
                          <Flex align="center" gap={2}>
                            <Text>Unattended Object</Text>
                            <Tooltip
                              label="Triggers an alert when an object is left behind in a monitored area for a set duration."
                              hasArrow
                              placement="top"
                              size={"xs"}
                            >
                              <span><FiInfo cursor="pointer" /></span>
                            </Tooltip>
                          </Flex>
                          <Icon
                            as={
                              activeDropdown === "Unattended Object"
                                ? ChevronUpIcon
                                : ChevronDownIcon
                            }
                          />
                        </Flex>
                        {activeDropdown === "Unattended Object" && (
                          <Box pl={4} pb={4}>
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, 1fr)",
                              }}
                            // gap={4}
                            // mb={4}
                            >
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Unattended Object Detection</Text>
                                <Switch
                                  isChecked={unattendedEnabled}
                                  onChange={() =>
                                    setUnattendedEnabled(!unattendedEnabled)
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Alarm Alert</Text>
                                <Switch
                                  isChecked={unattendedAudioAlert}
                                  onChange={() =>
                                    setUnattendedAudioAlert(
                                      !unattendedAudioAlert
                                    )
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Light Alert</Text>
                                <Switch
                                  isChecked={unattendedLightAlert}
                                  onChange={() =>
                                    setUnattendedLightAlert(
                                      !unattendedLightAlert
                                    )
                                  }
                                  size="md"
                                />
                              </Flex>
                            </Grid>
                            <Flex
                              alignItems="center"
                              justifyContent="space-between"
                              mb={4}
                            >
                              <Text w={"35%"}>Min. Duration</Text>
                              <Box flex="1" mx={4}>
                                <Slider
                                  value={unattendedDuration}
                                  onChange={(val) => setUnattendedDuration(val)}
                                  min={0}
                                  max={60}
                                  step={1}
                                  colorScheme="blue"
                                >
                                  <SliderTrack>
                                    <SliderFilledTrack />
                                  </SliderTrack>
                                  <SliderThumb />
                                </Slider>
                              </Box>
                              <Text minW="30px" textAlign="right">
                                {unattendedDuration}s
                              </Text>
                            </Flex>

                            <Flex
                              alignItems="center"
                              justifyContent="space-between"
                              mb={4}
                            >
                              <Text w={"35%"}>Sensitivity Level</Text>
                              <Box flex="1" mx={4}>
                                <Slider
                                  value={unattendedSensitivity}
                                  onChange={(val) =>
                                    setUnattendedSensitivity(val)
                                  }
                                  min={0}
                                  max={10}
                                  step={1}
                                  colorScheme="blue"
                                >
                                  <SliderTrack>
                                    <SliderFilledTrack />
                                  </SliderTrack>
                                  <SliderThumb />
                                </Slider>
                              </Box>
                              <Text minW="30px" textAlign="right">
                                {unattendedSensitivity}
                              </Text>
                            </Flex>

                            <Flex
                              width={{ base: "auto", md: "260px" }}
                              justifyContent="space-between"
                              alignItems="center"
                              mb={4}
                            >
                              <Button onClick={openUnattendedModal}>
                                Open Canvas
                              </Button>
                            </Flex>
                          </Box>
                        )}
                      </Box>

                      <UAOCanvas
                        isOpen={isUnattendedModalOpen}
                        onClose={closeUnattendedModal}
                        onCanvasData={handleUnattendedData}
                        existingCoordinates={detectUnattended}
                        deviceId={selectedDeviceId}
                      />

                      {/* Dropdown for Missing Object */}
                      <Box>
                        <Flex
                          justifyContent="space-between"
                          alignItems="center"
                          // color={theme.colors.custom.primary}
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === "Missing Object"
                                ? null
                                : "Missing Object"
                            )
                          }
                          cursor="pointer"
                          mb={4}
                        >
                          <Flex align="center" gap={2}>
                            <Text>Missing Object</Text>
                            <Tooltip
                              label="Triggers an alert when a designated object is removed from a monitored area."
                              hasArrow
                              placement="top"
                              size={"xs"}
                            >
                              <span><FiInfo cursor="pointer" /></span>
                            </Tooltip>
                          </Flex>
                          <Icon
                            as={
                              activeDropdown === "Missing Object"
                                ? ChevronUpIcon
                                : ChevronDownIcon
                            }
                          />
                        </Flex>
                        {activeDropdown === "Missing Object" && (
                          <Box pl={4} pb={4}>
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, 1fr)",
                              }}
                            // gap={4}
                            // mb={4}
                            >
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Missing Object Detection</Text>
                                <Switch
                                  isChecked={missingEnabled}
                                  onChange={() =>
                                    setMissingEnabled(!missingEnabled)
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Alarm Alert</Text>
                                <Switch
                                  isChecked={missingAudioAlert}
                                  onChange={() =>
                                    setMissingAudioAlert(!missingAudioAlert)
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Light Alert</Text>
                                <Switch
                                  isChecked={missingLightAlert}
                                  onChange={() =>
                                    setMissingLightAlert(!missingLightAlert)
                                  }
                                  size="md"
                                />
                              </Flex>
                            </Grid>
                            <Flex
                              alignItems="center"
                              justifyContent="space-between"
                              mb={4}
                            >
                              <Text flex="1">Min. Duration</Text>
                              <Box flex="1" mx={4}>
                                <Slider
                                  value={missingDuration}
                                  onChange={(val) => setMissingDuration(val)}
                                  min={0}
                                  max={60}
                                  step={1}
                                >
                                  <SliderTrack>
                                    <SliderFilledTrack />
                                  </SliderTrack>
                                  <SliderThumb />
                                </Slider>
                              </Box>
                              <Text w={"30px"} textAlign="right">
                                {missingDuration}s
                              </Text>
                            </Flex>
                            <Flex
                              alignItems="center"
                              justifyContent="space-between"
                              mb={4}
                            >
                              <Text flex="1">Sensitivity Level</Text>
                              <Box flex="1" mx={4}>
                                <Slider
                                  value={missingSensitivity}
                                  onChange={(val) => setMissingSensitivity(val)}
                                  min={0}
                                  max={10}
                                  step={1}
                                >
                                  <SliderTrack>
                                    <SliderFilledTrack />
                                  </SliderTrack>
                                  <SliderThumb />
                                </Slider>
                              </Box>
                              <Text w={"30px"} textAlign="right">
                                {missingSensitivity}
                              </Text>
                            </Flex>
                            <Flex
                              width={{ base: "auto", md: "260px" }}
                              justifyContent="space-between"
                              alignItems="center"
                              mb={4}
                            >
                              <Button onClick={openMissingModal}>
                                Open Canvas
                              </Button>
                            </Flex>
                          </Box>
                        )}
                      </Box>
                      <MODCanvas
                        isOpen={isMissingModalOpen}
                        onClose={closeMissingModal}
                        onCanvasData={handleMissingData}
                        existingCoordinates={detectMissing}
                        deviceId={selectedDeviceId}
                      />

                      {/* Dropdown for Area Detection */}
                      <Box>
                        <Flex
                          justifyContent="space-between"
                          alignItems="center"
                          // color={theme.colors.custom.primary}
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === "Area Detection"
                                ? null
                                : "Area Detection"
                            )
                          }
                          cursor="pointer"
                          mb={4}
                        >
                          <Flex align="center" gap={2}>
                            <Text>Area Detection</Text>
                            <Tooltip
                              label="Monitors a specific zone for any unauthorized entry or intrusion."
                              hasArrow
                              placement="top"
                              size={"xs"}
                            >
                              <span><FiInfo cursor="pointer" /></span>
                            </Tooltip>
                          </Flex>
                          <Icon
                            as={
                              activeDropdown === "Area Detection"
                                ? ChevronUpIcon
                                : ChevronDownIcon
                            }
                          />
                        </Flex>
                        {activeDropdown === "Area Detection" && (
                          <Box pl={4} pb={4}>
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, 1fr)",
                              }}
                            >
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Area Detection</Text>
                                <Switch
                                  isChecked={areaEnabled}
                                  onChange={() => setAreaEnabled(!areaEnabled)}
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Alarm Alert</Text>
                                <Switch
                                  isChecked={areaAudioAlert}
                                  onChange={() =>
                                    setAreaAudioAlert(!areaAudioAlert)
                                  }
                                  size="md"
                                />
                              </Flex>
                              <Flex
                                width={{ base: "auto", md: "260px" }}
                                justifyContent="space-between"
                                alignItems="center"
                                mb={4}
                              >
                                <Text>Light Alert</Text>
                                <Switch
                                  isChecked={areaLightAlert}
                                  onChange={() =>
                                    setAreaLightAlert(!areaLightAlert)
                                  }
                                  size="md"
                                />
                              </Flex>
                            </Grid>
                            {/* <Flex
                            alignItems="center"
                            justifyContent="space-between"
                            mb={4}
                          >
                            <Text flex="1">Sensitivity Level</Text>
                            <Box flex="1" mx={4}>
                              <Slider
                                value={areaSensitivity}
                                onChange={(val) => setAreaSensitivity(val)}
                                min={0}
                                max={100}
                                step={1}
                              >
                                <SliderTrack>
                                  <SliderFilledTrack />
                                </SliderTrack>
                                <SliderThumb />
                              </Slider>
                            </Box>
                            <Text>{areaSensitivity}%</Text>
                          </Flex> */}
                            <Flex
                              width={{ base: "auto", md: "260px" }}
                              justifyContent="space-between"
                              alignItems="center"
                              mb={4}
                            >
                              <Button onClick={openAreaModal}>
                                Open Canvas
                              </Button>
                            </Flex>
                          </Box>
                        )}
                      </Box>
                      <AreaCanvas
                        isOpen={isAreaModalOpen}
                        onClose={closeAreaModal}
                        onCanvasData={handleAreaData}
                        existingAction={Action}
                        existingCoordinates={detectArea}
                        existingDirection={areaDirection}
                        deviceId={selectedDeviceId}
                      />
                    </>
                  )}
                {/* <Divider mb={2} />

                <Flex w="full" justifyContent="space-between">
                  
                  <Button
                    p={1}
                    colorScheme="red"
                    variant="outline"
                    // textDecoration={"underline"}
                    size="sm"
                    onClick={() => handleRebootCamera()}
                    isDisabled={isLoading}
                    isLoading={isLoading}
                  >
                    Reboot Camera
                  </Button>
                  <Spacer />
                  <Button
                    variant="outline"
                    size="sm"
                    mr={2}
                    onClick={closeModal}
                  >
                    Close
                  </Button>
                  <Button
                    size="sm"
                    background={saveButtonBackgroundColor}
                    color={saveButtonColor}
                    fontWeight={"normal"}
                    _hover={{
                      backgroundColor: saveButtonHoverBackgroundColor,
                      color: saveButtonHoverColor,
                    }}
                    onClick={() => handleAISettings()}
                  >
                    Save
                  </Button>
                </Flex> */}
              </Box>
            )}

            {activeTab === "Credentials" && (
              <Box>
                <Flex
                  mb={4}
                  ml={{ base: 2, md: 4 }}
                  justifyContent={"space-between"}
                  alignItems={"center"}
                >
                  <FormLabel w={{ base: "33%", md: "15%" }}>Username</FormLabel>
                  <Tooltip label="Cannot be changed" hasArrow>
                    <InputGroup w={"65%"}>
                      <Input
                        isDisabled={true}
                        // placeholder="Enter New Username"
                        value={cameraUsername || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          const filtered = value.replace(/[^a-zA-Z0-9_]/g, "");
                          setCameraUserName(filtered);
                        }}
                        size="md"
                        pr="4em"
                        maxWidth="full"
                        borderColor={secondaryTextColor}
                        borderRadius="10px"
                        color={textColor}
                        _placeholder={{
                          color: secondaryTextColor,
                          fontSize: "15px",
                        }}
                        _focus={{
                          borderColor: focusColor,
                          boxShadow: ` 0 0 0 0.55px ${focusColor}`,
                        }}
                        _hover={{
                          boxShadow: `0 0 0 0.4px ${focusColor}`, // show shadow on hover
                          borderColor: focusColor, // keep border unchanged
                        }}
                        maxLength={MAX_CHARACTERS}
                      />
                      {/* <InputRightElement width={"4em"}>
                      <Box color={secondaryTextColor} fontSize="sm">
                        {cameraUsername.length} / {MAX_CHARACTERS}
                      </Box>
                    </InputRightElement> */}
                    </InputGroup>
                  </Tooltip>
                </Flex>
                <Flex
                  mb={4}
                  ml={{ base: 2, md: 4 }}
                  justifyContent={"space-between"}
                  alignItems={"center"}
                >
                  <FormLabel w={{ base: "33%", md: "25%" }}>
                    Old Password
                  </FormLabel>
                  <InputGroup w={"65%"}>
                    <Input
                      type={showOldPassword ? "text" : "password"}
                      placeholder="Old Password"
                      value={cameraOldPassword || ""}
                      onChange={(e) => {
                        setCameraOldPassword(e.target.value);
                      }}
                      id="old-password"
                      name="old-password"
                      autoComplete="old-password"
                      size="md"
                      maxWidth="full"
                      borderColor={secondaryTextColor}
                      borderRadius="10px"
                      color={textColor}
                      _placeholder={{
                        color: secondaryTextColor,
                        fontSize: "15px",
                      }}
                      _focus={{
                        borderColor: focusColor,
                        boxShadow: ` 0 0 0 0.55px ${focusColor}`,
                      }}
                      _hover={{
                        boxShadow: `0 0 0 0.4px ${focusColor}`, // show shadow on hover
                        borderColor: focusColor, // keep border unchanged
                      }}
                    />
                    <InputRightElement>
                      <IconButton
                        aria-label={
                          showOldPassword ? "Hide password" : "Show password"
                        }
                        icon={showOldPassword ? <ViewIcon /> : <ViewOffIcon />}
                        onClick={() => setShowOldPassword(!showOldPassword)}
                        size="lg"
                        variant="plain"
                      />
                    </InputRightElement>
                  </InputGroup>
                </Flex>
                <Flex
                  mb={4}
                  ml={{ base: 2, md: 4 }}
                  justifyContent={"space-between"}
                  alignItems={"center"}
                >
                  <FormLabel w={{ base: "33%", md: "15%" }}>Password</FormLabel>
                  <InputGroup w={"65%"}>
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="New Password"
                      value={cameraPassword || ""}
                      id="new-password"
                      name="device-password"
                      autoComplete="new-password"
                      onChange={(e) => {
                        setCameraPassword(e.target.value);
                      }}
                      size="md"
                      maxWidth="full"
                      borderColor={secondaryTextColor}
                      borderRadius="10px"
                      color={textColor}
                      _placeholder={{
                        color: secondaryTextColor,
                        fontSize: "15px",
                      }}
                      _focus={{
                        borderColor: focusColor,
                        boxShadow: ` 0 0 0 0.55px ${focusColor}`,
                      }}
                      _hover={{
                        boxShadow: `0 0 0 0.4px ${focusColor}`, // show shadow on hover
                        borderColor: focusColor, // keep border unchanged
                      }}
                    />
                    <InputRightElement>
                      <IconButton
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        icon={showPassword ? <ViewIcon /> : <ViewOffIcon />}
                        onClick={() => setShowPassword(!showPassword)}
                        size="lg"
                        variant="plain"
                      />
                    </InputRightElement>
                  </InputGroup>
                </Flex>
                <Flex
                  mb={6}
                  ml={{ base: 2, md: 4 }}
                  justifyContent={"space-between"}
                  alignItems={"center"}
                >
                  <FormLabel
                    color={textColor}
                    fontSize={"sm"}
                    w={{ base: "33%", md: "25%" }}
                  >
                    Confirm Password
                  </FormLabel>
                  <InputGroup mb={1} w={"65%"}>
                    <Input
                      id="new-confirm-password"
                      name="device-confirm-password"
                      autoComplete="new-confirm-password"
                      placeholder="Confirm New Password"
                      value={cameraConfirmPassword}
                      _placeholder={{
                        color: secondaryTextColor,
                        fontSize: "15px",
                      }}
                      _focus={{
                        borderColor: focusColor,
                        boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                      }}
                      _hover={{
                        boxShadow: `0 0 0 0.3px ${focusColor}`,
                        borderColor: focusColor,
                      }}
                      type={showConfirmPassword ? "text" : "password"}
                      onChange={(e) => setConfirmCameraPassword(e.target.value)}
                      borderColor={secondaryTextColor}
                      borderRadius="10px"
                    />
                    <InputRightElement>
                      <IconButton
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        icon={
                          showConfirmPassword ? <ViewIcon /> : <ViewOffIcon />
                        }
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        size="lg"
                        variant="plain"
                      />
                    </InputRightElement>
                  </InputGroup>
                </Flex>
              </Box>
            )}

            {/* {activeTab === "Wifi Settings" && (
              <>
                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text>Wifi Name</Text>
                  <Input
                    value={wifiName}
                    onChange={(event) => setWifiName(event.target.value)}
                    size="sm"
                    maxW="60%"
                  />
                </Flex>

                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Text>Password</Text>
                  <Input
                    value={wifiPassword}
                    onChange={(event) => setWifiPassword(event.target.value)}
                    size="sm"
                    maxW="60%"
                  />
                </Flex>

                <Flex alignItems="center" justifyContent="space-between" mb={4}>
                  <Button
                    p={0}
                    colorScheme=""
                    variant=""
                    textDecoration={""}
                    size="sm"
                    onClick={() => handleGenerateQR()}
                  >
                    Generate QR
                  </Button>
                </Flex>

                <Divider mb={2} />

                <Flex w="full" justifyContent="space-between">
                  {/* <Button colorScheme="red" variant="outline" size="sm">
                Set to Default
              </Button> */}
            {/* <Button
                    p={0}
                    colorScheme="red"
                    variant="ghost"
                    textDecoration={"underline"}
                    size="sm"
                    onClick={() => handleRebootCamera()}
                  >
                    Reboot Camera
                  </Button>
                  <IconButton
                    colorScheme="red"
                    aria-label="Info"
                    icon={<InfoIcon />}
                    size="sm"
                    variant="ghost"
                  />
                  <Spacer />
                  <Button
                    variant="outline"
                    size="sm"
                    mr={2}
                    onClick={closeModal}
                  >
                    Close
                  </Button>
                  <Button
                    size="sm"
                    background={saveButtonBackgroundColor}
                    color={saveButtonColor}
                    fontWeight={"normal"}
                    _hover={{
                      backgroundColor: saveButtonHoverBackgroundColor,
                      color: saveButtonHoverColor,
                    }}
                    onClick={() => handleWifiSettings()}
                  >
                    Save
                  </Button>
                </Flex>
              </> */}

            {/* Add other tab contents here if needed */}
          </ModalBody>

          {activeTab == "General" && (
            <Flex
              justify="flex-start"
              borderTop="1px solid"
              borderColor={secondaryTextColor}
              mx={6}
              mt={12}
            >
              <Button
                mb={6}
                mt={2}
                size="sm"
                color={closeColor}
                variant="link"
                onClick={() => handleRebootCamera()}
                isDisabled={isLoading}
                isLoading={isLoading}
                fontSize={"sm"}
                textDecoration="underline"
              >
                REBOOT CAMERA
              </Button>
            </Flex>
          )}

          <Box
            borderBottomWidth="2px"
            borderBottomStyle="solid"
            borderColor={borderColor}
            mt={-3}
          />

          {/* Modal Footer */}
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
                w="144px"
                h={"34px"}
                variant="outline"
                size="sm"
                mr={2}
                onClick={closeModal}
                color={closeColor}
                borderRadius={"8px"}
                borderColor={closeColor}
              >
                Close
              </Button>
              <Button
                w="144px"
                h={"34px"}
                size="sm"
                background={useColorModeValue(
                  theme.colors.custom.primary,
                  theme.colors.custom.darkModePrimary
                )}
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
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
                onClick={handleSave}
                borderRadius={"8px"}
              >
                Save
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Smart Quality Modal */}
      <Modal
        isOpen={isOpen && smartQualityActiveModal === "Smart Quality"}
        onClose={onClose}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          bg={modalBg}
          color={textColor}
          w={{ base: "90%", md: "90%", lg: "100%" }}
          maxW="456px"
          boxShadow={modalBoxShadow}
        >
          <ModalHeader
            textAlign={"center"}
            p={1}
            mt={3}
            fontSize={"md"}
            color={textColor}
          >
            Enter your SIM's daily limit
          </ModalHeader>
          <ModalBody textAlign="center">
            <Flex
              direction="column"
              align="center"
              justify="center"
              p={1}
              mt={1}
            >
              <Input
                placeholder="Enter data plan in GB (no need to add GB)"
                value={dataPlan || ""}
                onChange={(e) => handleDataPlanChange(e, setdataPlan)}
                size="md"
                maxWidth="full"
                borderColor={secondaryTextColor}
                borderRadius="10px"
                color={textColor}
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.55px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.4px ${focusColor}`, // show shadow on hover
                  borderColor: focusColor, // keep border unchanged
                }}
                maxLength={3}
              />
            </Flex>
          </ModalBody>

          <Box
            mt={3}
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
                onClick={() => setSmartQualityActiveModal(null)}
                w="144px"
                h={"34px"}
                border="1px"
                background="0"
                color={closeColor}
                borderColor={closeColor}
                _hover={{ background: "none" }}
                borderRadius={"8px"}
              >
                Cancel
              </Button>

              <Button
                w="144px"
                h={"34px"}
                background={useColorModeValue(
                  theme.colors.custom.primary,
                  theme.colors.custom.darkModePrimary
                )}
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
                fontWeight="normal"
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
                // onClick={handleRemoveSharedCamera}
                onClick={() => handleToggleSmart(true)}
                borderRadius="6px"
                isDisabled={!dataPlan || dataPlan === "0"}
              >
                Save
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <CruiseModeModel
        isOpen={isCruiseModeOpen}
        onClose={onCruiseModeClose}
        deviceId={selectedDeviceId}
        type={type}
        onSave={(selectedType) => {
          if (selectedType === "cruise_preset") {
            setCruiseMode(true);
            setType("cruise_preset");
          } else if (selectedType === "cruise_allround") {
            setCruiseMode(true);
            setType("cruise_allround");
          } else {
            setCruiseMode(false);
            setType("cruise_stop");
          }
        }}
      />

      <TrafficStatsModal
        isOpen={isTrafficStatsOpen}
        onClose={onTrafficStatsClose}
        // data={trafficStatsData} // <-- pass your data here
        deviceId={selectedDeviceId} // <-- pass your deviceId here
        today={today}
      />

      <AlertDialog
        isOpen={isAlertDialogOpen}
        leastDestructiveRef={cancelRef}
        onClose={() => {
          setIsAlertDialogOpen(false);

          dialogResolve?.(false);
        }}
        isCentered
        size={"lg"}
      >
        <AlertDialogOverlay bg={modalOverlayBg}>
          <AlertDialogContent
            w={{ base: "90%", md: "100%", lg: "100%" }}
            bg={useColorModeValue(
              theme.colors.custom.lightModeBg,

              theme.colors.custom.darkModeBg
            )}
            color={textColor}
            maxW="656px"
            boxShadow={modalBoxShadow}
          >
            <AlertDialogHeader
              textAlign={"center"}
              p={1}
              mt={3}
              fontSize={"LG"}
              color={textColor}
            >
              Activating Line Crossing?
            </AlertDialogHeader>

            <AlertDialogBody>
              When Line Crossing Detection is activated, Motion, Human, and Face
              Detection will be disabled to improve AI analytics accuracy. Would
              you like to proceed?
            </AlertDialogBody>

            <AlertDialogFooter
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
                  w="144px"
                  h={"34px"}
                  variant="outline"
                  size="sm"
                  mr={2}
                  ref={cancelRef}
                  onClick={() => {
                    setIsAlertDialogOpen(false);

                    dialogResolve?.(false);
                  }}
                  color={closeColor}
                  borderRadius={"8px"}
                  borderColor={closeColor}
                >
                  Cancel
                </Button>

                <Button
                  w="144px"
                  h={"34px"}
                  size="sm"
                  background={useColorModeValue(
                    theme.colors.custom.primary,

                    theme.colors.custom.darkModePrimary
                  )}
                  color={useColorModeValue(
                    theme.colors.custom.lightModeText,

                    theme.colors.custom.darkModeText
                  )}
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
                  onClick={() => {
                    setIsAlertDialogOpen(false);

                    dialogResolve?.(true);
                  }}
                  borderRadius={"8px"}
                >
                  Yes, Disable
                </Button>
              </Flex>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
      <GuideModel
        images={guideImages}
        isHelpOpen={isGuideOpen}
        onHelpClose={onGuideClose}
        title={"IR Mode Guide"}
      />
    </>
  );
}

export default CameraSettingModal;
