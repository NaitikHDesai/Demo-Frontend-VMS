import {
  Box,
  Button,
  Divider,
  Flex,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Text,
  Toast,
  useBreakpointValue,
  useColorModeValue,
  useEditable,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import theme from "../../theme";
import CameraPTZ from "../../components/CameraPTZ";
import Player from "../../components/Player";
import {
  getStreamDetails,
 
} from "../../actions/cameraActions";
import { activateCruiseMode, clearPreset, gotoPreset, storePreset } from "../../actions/settingsActions";

function CruiseModeModel({ isOpen, onClose, deviceId, type, onSave }) {
  const [cruiseType, setCruiseType] = useState(""); // default

  const [device, setDevice] = useState([]);
  const [presetNum, setPresetNum] = useState(null);
  const toast = useToast();

  const showToast = (msg, status, id) => {
    if (!toast.isActive(id)) {
      toast({
        id: id,
        description: msg,
        status: status,
        duration: 1500,
        position: "bottom-center",
        isClosable: true,
      });
    }
  };

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );
  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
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

  const width = useBreakpointValue({ base: "100%" });
  const getResponsivePlayerStyle = () => ({
    width,
    height: "auto",
    aspectRatio: "16 / 9",
    borderRadius: "8px",
  });

  const fetchStreamDetails = async (deviceId) => {
    try {
      const response = await getStreamDetails(deviceId);

      // Check if response contains streamData and set it to device state
      if (
        response.success &&
        response.streamData &&
        response.streamData.length > 0
      ) {
        setDevice(response.streamData[0]);
      } else {
        setDevice({});
      }
    } catch (error) {
      console.error("Error fetching cameras:", error);
    } finally {
      // setIsLoading(false); // Stop loading when data is fetched
    }
  };

  useEffect(() => {
    if (!isOpen || !deviceId) return;
    fetchStreamDetails(deviceId);
  }, [isOpen, deviceId]);

  const handleActivateCruiseType = async (type, deviceId) => {
    try {
      const response = await activateCruiseMode(type, deviceId);
      showToast(response.message, "success", "ticket-success");

      // ✅ notify parent
      if (onSave) {
        onSave(cruiseType);
      }

      onClose();
    } catch (error) {
      showToast(error.message, "error", "ticket-error");
    }
  };

  const handleStorePreset = async (num, deviceId) => {
    try {
      const response = await storePreset(num, deviceId);
      showToast(response.message, "success", "ticket-success");
    } catch (error) {
      showToast(error.message, "error", "ticket-error");
    }
  };

  const handleGoToPreset = async (num, deviceId) => {
    try {
      const response = await gotoPreset(num, deviceId);
      showToast(response.message, "success", "ticket-success");
    } catch (error) {
      showToast(error.message, "error", "ticket-error");
    }
  };

  const handleClearPreset = async (num, deviceId) => {
    try {
      const response = await clearPreset(num, deviceId);
      showToast(response.message, "success", "ticket-success");
    } catch (error) {
      showToast(error.message, "error", "ticket-error");
    }
  };
  // Keep internal state in sync with parent type
  useEffect(() => {
    if (!type) return;
    switch (type) {
      case "preset":
        setCruiseType("cruise_preset");
        break;
      case "allround":
        setCruiseType("cruise_allround");
        break;
      case "none":
      default:
        setCruiseType("cruise_stop");
    }
  }, [type]);

  return (
    <Modal onClose={onClose} isOpen={isOpen} isCentered size={"lg"}>
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        bg={modalBg}
        color={textColor}
        w={{ base: "90%", md: "90%", lg: "100%" }}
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
          Cruise Mode
        </ModalHeader>
        <ModalBody textAlign="center">
          <Flex
            w="100%"
            gap={4}
            flexDirection={{ base: "column", md: "column", lg: "row" }}
          >
            {/* Left Column - 40% */}
            <Flex
              flex="0 0 60%"
              justify="center"
              align="center"
              //   borderRight="1px solid red"
              px={{ base: 0, md: 0, lg: 2 }}
            >
              <Player
                device={device}
                initialPlayUrl={
                  device?.cameraType?.includes("Augentix")
                    ? `https://${device.mediaUrl}/flv/DVR/RTSP-${device.deviceId}.flv`
                    : device?.plan === "LIVE"
                    ? `https://${device.deviceId}.${device.p2purl}/flv/live_ch0_0.flv?verify=${device.token}`
                    : `wss://${device.mediaUrl}/jessica/DVR/RTSP-${device.deviceId}.flv`
                }
                style={getResponsivePlayerStyle()}
                width="100%"
                height="100%"
                status={device.status}
                showControls={false}
                className=""
                isNotMute={true}
                isPTZ={device.isPTZ}
                cameraStatus={device.status}
                pageType={"Cameras"}
              />
            </Flex>

            {/* Divider between columns */}

            {/* Right Column - 60% */}
            <Flex
              flex="0 0 40%"
              direction="column"
              gap={4}
              justify="flex-start"
              align="center"
            >
              {/* PTZ Camera */}
              <CameraPTZ deviceId={device.deviceId} overlay={false} />

              {/* Type Selection */}
              <Flex
                justifyContent={"space-between"}
                align={"center"}
                w={"100%"}
                gap={2}
              >
                <Text fontWeight={"bold"}>Type</Text>
                <Select
                  value={cruiseType}
                  onChange={(e) => setCruiseType(e.target.value)}
                  placeholder="Select Type"
                  pt={2}
                >
                  <option value="cruise_preset">Preset</option>
                  <option value="cruise_allround">Allround</option>
                  <option value="cruise_stop">None</option>
                </Select>
              </Flex>

              {/* Show Input if Preset is Selected */}

              {/* {type === "preset" && ( */}
              {cruiseType === "cruise_preset" && (
                <Flex
                  justifyContent={"space-between"}
                  align={"center"}
                  w={"100%"}
                  gap={2}
                >
                  <Text fontWeight={"bold"}>Type</Text>
                  <Input
                    type="number" // restricts input to numeric
                    placeholder="Enter preset number"
                    value={presetNum ?? ""}
                    onChange={(e) => {
                      // const value = e.target.value;
                      setPresetNum(e.target.value);
                      // setPresetNum(value === "" ? null : parseInt(value, 10));
                    }}
                    min={1} // optional: restrict minimum
                  />
                </Flex>
              )}
              {/* )} */}

              {cruiseType === "cruise_preset" && (
                <Flex justifyContent={"space-between"} align={"center"} gap={2}>
                  <Button
                    onClick={() =>
                      handleStorePreset(presetNum, device.deviceId)
                    }
                  >
                    Store
                  </Button>
                  <Button
                    onClick={() => handleGoToPreset(presetNum, device.deviceId)}
                  >
                    Go To
                  </Button>
                  <Button
                    onClick={() =>
                      handleClearPreset(presetNum, device.deviceId)
                    }
                  >
                    Clear
                  </Button>
                </Flex>
              )}
            </Flex>
          </Flex>
          <Text
            fontSize="xs"
            color={secondaryTextColor}
            // textAlign="center"
            mt={5}
            fontStyle="italic"
            fontWeight={"semibold"}
            align={"center"}
          >
            Note:{" "}
            {
              "Cruise starts, in order to ensure the life of the PTZ, cruise will automatically stop after 4 hours"
            }
          </Text>
        </ModalBody>

        <Box
          mt={10}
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
            direction={{ base: "column", md: "column" }}
            alignItems="center"
            justifyContent="center"
            w="100%"
            gap={4}
          >
            <Flex gap={4} justifyContent={"space-between"}>
              <Button
                onClick={onClose}
                w="144px"
                h={"34px"}
                border="1px"
                background="transparent"
                color={closeColor}
                borderColor={closeColor}
                _hover={{ background: "none" }}
                borderRadius={"8px"}
              >
                Close
              </Button>

              <Button
                onClick={() =>
                  handleActivateCruiseType(cruiseType, device.deviceId)
                }
                w="144px"
                h={"34px"}
                background={useColorModeValue(
                  theme.colors.custom.primary,
                  theme.colors.custom.darkModePrimary
                )}
                color={textColor}
                fontWeight="normal"
                borderRadius={"8px"}
                _hover={{
                  backgroundColor: useColorModeValue(
                    theme.colors.custom.darkSecondaryText,
                    theme.colors.custom.lightSecondaryText
                  ),
                  color: textColor,
                }}
              >
                Save
              </Button>
            </Flex>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default CruiseModeModel;
