import { Box, useToast } from "@chakra-ui/react";
import React, { useEffect, useState } from "react";

import {
  getAreaDetection,
  getCustomerStats,
  getLineCross,
  getMissingObjectDetection,
  getUnattendedObjectDetection,
  setAreaDetection,
  setCustomerStats,
  setLineCross,
  setMissingObjectDetection,
  setUnattendedObjectDetection,
} from "../actions/settingsActions";
import LineCrossCanvas from "../components/Canvas/LineCrossCanvas";
import CustomerCanvas from "../components/Canvas/CustomerCanvas";
import UAOCanvas from "../components/Canvas/UAOCanvas";
import MODCanvas from "../components/Canvas/MODCanvas";
import AreaCanvas from "../components/Canvas/AreaCanvas";

function AiSettings({
  deviceId,
  detectionType,
  enable,
  lightAlert,
  audioAlert,
}) {
  const toast = useToast();
  const [selectedDeviceId, setSelectedDeviceId] = useState(deviceId);
  const [openModal, setOpenModal] = useState(false);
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
  // line cross modal
  const handleCanvasData = (line, direction) => {
    setDetectLine(line);
    setDirection(direction);
  };

  // Area Detection Modal
  const handleAreaData = (area, direction) => {
    setDetectArea(area);
    setAreaDirection(direction);
  };
  // traffice Detection Control
  const handleTrafficData = (traffic, direction) => {
    setDetectTraffic(traffic);
    setTrafficDirection(direction);
  };

  // missing
  const handleMissingData = (missing, direction) => {
    setDetectMissing(missing);
    setMissingDirection(direction);
  };

  // unattended model
  const handleUnattendedData = (unattended, direction) => {
    setDetectUnattended(unattended);
    setUnattendedDirection(direction);
  };

  useEffect(() => {
    // console.log(
    //   "ai setting",
    //   deviceId,
    //   detectionType,
    //   enable,
    //   lightAlert,
    //   audioAlert
    // );

    const fetchData = async () => {
      try {
        if (detectionType === "line_crossing_detection") {
          const response = await getLineCross(selectedDeviceId);

          setLineCrossEnabled(response.Enabled);
          setLineCrossSensitivity(response.Sensitivity);
          setLineCrossAudioAlert(response.AlarmOut.AudioAlert.Enabled);
          setLineCrossLightAlert(response.AlarmOut.LightAlert.Enabled);
          setOpenModal(true);

          // // console.log("getLineCross", response);
        } else if (detectionType === "area_detection") {
          const response = await getAreaDetection(selectedDeviceId);
          setOpenModal(true);
          setAreaEnabled(response.Enabled);
          setAreaSensitivity(response.Sensitivity);
          setAreaAudioAlert(response.AlarmOut.AudioAlert.Enabled);
          setAreaLightAlert(response.AlarmOut.LightAlert.Enabled);
          setAction(response.Action);
          setAreaDirection(response.Direction);

          // setDetectArea(response.DetectRegion);
          // setAreaDuration(response.MinDuration);
          // console.log("getAreaDetection", response);
        } else if (detectionType === "traffic_detection") {
          //   setIsTrafficModalOpen(true);
          const response = await getCustomerStats(selectedDeviceId);
          setOpenModal(true);
          setTrafficEnabled(response.Enabled);

          // // console.log("getCustomerStats", response);
        } else if (detectionType === "unattended_object") {
          const response = await getUnattendedObjectDetection(selectedDeviceId);
          setOpenModal(true);
          setUnattendedEnabled(response.Enabled);
          setUnattendedSensitivity(response.Sensitivity);
          setUnattendedAudioAlert(response.AlarmOut.AudioAlert.Enabled);
          setUnattendedLightAlert(response.AlarmOut.LightAlert.Enabled);
          setUnattendedDuration(response.Duration);

          // // console.log("getunattendedobject", response);
        } else if (detectionType === "missing_object") {
          const response = await getMissingObjectDetection(selectedDeviceId);
          setOpenModal(true);
          setMissingEnabled(response.Enabled);
          setMissingSensitivity(response.Sensitivity);
          setMissingAudioAlert(response.AlarmOut.AudioAlert.Enabled);
          setMissingLightAlert(response.AlarmOut.LightAlert.Enabled);
          setMissingDuration(response.Duration);
          setIsMissingModalOpen(true);
          // // console.log("getMissing", response);
        }
      } catch (error) {
        console.error(`Failed to fetch ${detectionType} settings:`, error);
      }
    };

    fetchData();
  }, [deviceId, detectionType]);

  const handleCloseModal = async () => {
    try {
      // console.log("handleAISettings", activeDropdown);
      if (detectionType === "traffic_detection") {
        const trafficResponse = await setCustomerStats(
          selectedDeviceId,
          enable,
          detectTraffic,
          trafficDirection
        );
        setOpenModal(false);
        // console.log("setLineCross", response);
        if (trafficResponse) {
          toast({
            title: "Traffic Detection Updated Successfully",
            status: "success",
            duration: 1500,
            isClosable: true,
          });
        }
      } else if (detectionType === "line_crossing_detection") {
        const lineCrossResponse = await setLineCross(
          selectedDeviceId,
          //   lineCrossEnabled,
          enable,
          lineCrossSensitivity,
          //   lineCrossAudioAlert,
          //   lineCrossLightAlert,
          audioAlert,
          lightAlert,
          detectLine,
          direction
        );
        setOpenModal(false);
        // console.log("setLineCross", response);
        if (lineCrossResponse) {
          toast({
            title: "Line Crossing Detection Updated Successfully",
            status: "success",
            duration: 1500,
            isClosable: true,
          });
        }
      } else if (detectionType === "area_detection") {
        const areaResponse = await setAreaDetection(
          selectedDeviceId,
          //   areaEnabled,
          enable,
          areaSensitivity,
          //   areaAudioAlert,
          //   areaLightAlert,
          audioAlert,
          lightAlert,
          detectArea,
          areaDirection,
          Action
        );
        setOpenModal(false);
        // console.log("setAreaDetection", response);
        if (areaResponse) {
          toast({
            title: "Area Detection Updated Successfully",
            status: "success",
            duration: 1500,
            isClosable: true,
          });
        }
      } else if (detectionType === "missing_object") {
        const missingResponse = await setMissingObjectDetection(
          selectedDeviceId,
          //   missingEnabled,
          enable,
          missingSensitivity,
          //   missingAudioAlert,
          //   missingLightAlert,
          audioAlert,
          lightAlert,
          detectMissing,
          missingDuration
        );
        setOpenModal(false);
        // console.log("setMissingObjectDetection", response);
        if (missingResponse) {
          toast({
            title: "Missing Object Detection Updated Successfully",
            status: "success",
            duration: 1500,
            isClosable: true,
          });
        }
      } else if (detectionType === "unattended_object") {
        const unattendResponse = await setUnattendedObjectDetection(
          selectedDeviceId,
          //   unattendedEnabled,
          enable,
          unattendedSensitivity,
          //   unattendedAudioAlert,
          //   unattendedLightAlert,
          audioAlert,
          lightAlert,
          detectUnattended,
          unattendedDuration
        );
        setOpenModal(false);
        // console.log("setUnattendedObjectDetection", response);
        if (unattendResponse) {
          toast({
            title: "Unattended Object Detection Updated Successfully",
            status: "success",
            duration: 1500,
            isClosable: true,
          });
        }
      }
    } catch (error) {
      console.error("Error updating camera:", error);
    }
  };

  useEffect(() => {
    if (!enable) {
      // console.log("handleCloseModal");
      handleCloseModal();
    }
  }, [enable]);

  // Object mapping type to corresponding canvas component
  const canvasComponent = {
    line_crossing_detection: enable ? (
      <LineCrossCanvas
        isOpen={openModal}
        onClose={() => handleCloseModal()}
        onCanvasData={handleCanvasData}
        existingCoordinates={detectLine}
        existingDirection={direction}
        deviceId={selectedDeviceId}
      />
    ) : null,
    area_detection: enable ? (
      <AreaCanvas
        isOpen={openModal}
        onClose={() => handleCloseModal()}
        onCanvasData={handleAreaData}
        existingAction={Action}
        existingCoordinates={detectArea}
        existingDirection={areaDirection}
        deviceId={selectedDeviceId}
      />
    ) : null,
    traffic_detection: enable ? (
      <CustomerCanvas
        isOpen={openModal}
        onClose={() => handleCloseModal()}
        onCanvasData={handleTrafficData}
        existingCoordinates={detectTraffic}
        existingDirection={trafficDirection}
        deviceId={selectedDeviceId}
      />
    ) : null,
    missing_object: enable ? (
      <MODCanvas
        isOpen={openModal}
        onClose={() => handleCloseModal()}
        onCanvasData={handleMissingData}
        existingCoordinates={detectMissing}
        deviceId={selectedDeviceId}
      />
    ) : null,
    unattended_object: enable ? (
      <UAOCanvas
        isOpen={openModal}
        onClose={() => handleCloseModal()}
        onCanvasData={handleUnattendedData}
        existingCoordinates={detectUnattended}
        deviceId={selectedDeviceId}
      />
    ) : null,
  };

  return <>{canvasComponent[detectionType] || null}</>;
}

export default AiSettings;
