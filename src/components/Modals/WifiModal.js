import { InfoIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Flex,
  IconButton,
  Image,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { QRCodeCanvas } from "qrcode.react";
import React, { useEffect, useState } from "react";
import theme from "../../theme";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import GuideModel from "./GuideModel";

const MotionBox = motion(Box);

function WifiModal({ isWiFiModalOpen, setWiFiModalOpen, selectedDeviceId }) {
  const { isOpen, onOpen, onClose } = useDisclosure();

  const {
    isOpen: isHelpOpen,
    onOpen: onHelpOpen,
    onClose: onHelpClose,
  } = useDisclosure();

  const toast = useToast();
  const [timer, setTimer] = useState(120);
  const base64Encode = (str) => btoa(unescape(encodeURIComponent(str)));
  const [isQRModalOpen, setQRModalOpen] = useState(false);
  const [qrValue, setQRValue] = useState("");

  const [wifiName, setWifiName] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiResponse, setWifiResponse] = useState(null);
  //   const [isWiFiModalOpen, setWiFiModalOpen] = useState(false); // Manage modal state
  //   const [timer, setTimer] = useState(120);

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  useEffect(() => {
    if (isWiFiModalOpen) {
      setTimer(120); // Reset timer when modal opens
      const countdown = setInterval(() => {
        setTimer((prev) => {
          if (prev === 1) {
            clearInterval(countdown);
            setWiFiModalOpen(false);
            toast({
              title: "Reboot your camera before generating QR",
              status: "warning",
              duration: 1500,
              isClosable: true,
            });
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(countdown);
    }
  }, [isWiFiModalOpen, toast]);

  const handleWifiSettings = async () => {
    const payload = {
      wirelessMode: "stationMode",
      stationMode: {
        wirelessStaMode: "802.11bgn mixed",
        wirelessApBssId: "123456",
        wirelessApEssId: "Torque4",
        wirelessApPsk: "Raptor@101",
        wirelessFixedBpsModeEnabled: false,
      },
    };

    try {
      const res = await fetch("/netsdk/Network/Interface/4/Wireless", {
        method: "PUT",
        headers: {
          Authorization: "Basic YWRtaW46", // Base64 encoded credentials
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setWifiResponse(`Success: ${JSON.stringify(data)}`);
      } else {
        throw new Error(`Error: ${res.status}, ${JSON.stringify(data)}`);
      }
    } catch (error) {
      setWifiResponse(`Failed: ${error.message}`);
    }
  };

  const handleGenerateQR = async () => {
    try {
      if (!wifiName || !wifiPassword) {
        alert("Please enter both Wifi Name and Password");
        return;
      }

      const encodedSSID = base64Encode(wifiName);
      const encodedPassword = base64Encode(wifiPassword);
      const encodedDeviceId = base64Encode(selectedDeviceId || "");
      const qrData = `V=5&E=${encodedSSID}&P=${encodedPassword}&T=+0800&L=EN&M=1&D=${encodedDeviceId}`;
      setQRValue(qrData);
      setQRModalOpen(true);
      setWifiName("");
      setWifiPassword("");
      onClose();
      setWiFiModalOpen(false);
    } catch (error) {
      console.error("Error generating QR:", error);
    }
  };

  const images = [
    "/images/WifiSetup1.png",
    "/images/WifiSetup2.png",
    "/images/WifiSetup3.png",
    "/images/WifiSetup4.png",
  ];

  return (
    <>
      <Modal
        isOpen={isWiFiModalOpen}
        isCentered
        onClose={() => setWiFiModalOpen(false)}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent boxShadow={modalBoxShadow} maxW="400px" p={1}>
          <ModalHeader textAlign="center">Wi-Fi QR Code Generator</ModalHeader>
          <ModalCloseButton onClick={() => setWiFiModalOpen(false)} />

          <ModalBody>
            <Flex alignItems="center" justifyContent="space-between" mb={4}>
              <Text>Wi-Fi Name</Text>
              <Input
                value={wifiName}
                placeholder="Enter Wifi-Name"
                onChange={(e) => {
                  let input = e.target.value;
                  if (input.startsWith(" ")) {
                    input = input.trimStart(); // Remove leading space(s)
                    toast({
                      description: "Wi-Fi Name cannot start with a space",
                      status: "warning",
                      duration: 1500,
                      isClosable: true,
                    });
                  }
                  setWifiName(input);
                }}
                size="sm"
                borderRadius={"10px"}
                maxW="60%"
                _placeholder={{ color: secondaryTextColor }}
                _focus={{
                  borderColor: theme.colors.custom.primary, // Custom purple border color on focus
                  boxShadow: `0 0 0 1px ${theme.colors.custom.primary}`, // Custom purple box shadow
                }}
              />
            </Flex>

            <Flex alignItems="center" justifyContent="space-between" mb={4}>
              <Text>Password</Text>
              <Input
                placeholder="Enter Wifi-Password"
                value={wifiPassword}
                onChange={(e) => {
                  let input = e.target.value;
                  if (input.startsWith(" ")) {
                    input = input.trimStart(); // Remove leading space(s)
                    toast({
                      description: "Wi-Fi Password cannot start with a space",
                      status: "warning",
                      duration: 1500,
                      isClosable: true,
                    });
                  }
                  setWifiPassword(input);
                }}
                borderRadius={"10px"}
                size="sm"
                maxW="60%"
                _placeholder={{ color: secondaryTextColor }}
                _focus={{
                  borderColor: theme.colors.custom.primary, // Custom purple border color on focus
                  boxShadow: `0 0 0 1px ${theme.colors.custom.primary}`, // Custom purple box shadow
                }}
              />
            </Flex>
            <Flex alignItems="center" mb={4}>
              <InfoIcon color="blue.500" boxSize={3} mr={2} />
              <Text fontSize="sm" color="blue.500">
                Scan the QR before the timer ends.
              </Text>
            </Flex>

            {/* Timer Display */}
            <Flex alignItems="center" justifyContent="center" mb={2}>
              <Text fontSize="lg" color="red.500">
                Time Left: {timer} sec
              </Text>
            </Flex>
          </ModalBody>
          <ModalFooter p={0}>
            <Flex
              direction={{ base: "column", md: "column" }}
              alignItems="center"
              justifyContent="center"
              w="100%"
              gap={4}
            >
              <Button
                w="150px"
                onClick={handleGenerateQR}
                background={useColorModeValue(
                  theme.colors.custom.primary,
                  theme.colors.custom.darkModePrimary
                )}
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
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
                Generate QR
              </Button>

              <Text fontSize="sm" color={secondaryTextColor} textAlign="center">
                How to Config Camera ?{" "}
                <Text
                  as="span"
                  color="blue.500"
                  cursor="pointer"
                  textDecoration="underline"
                  onClick={onHelpOpen}
                >
                  Click here
                </Text>
              </Text>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* QR Modal */}
      <Modal
        isOpen={isQRModalOpen}
        isCentered
        onClose={() => setQRModalOpen(false)}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent boxShadow={modalBoxShadow} maxW="400px" p={4}>
          <ModalBody
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
          >
            {qrValue ? (
              <QRCodeCanvas
                value={qrValue}
                size={350}
                style={{ width: "350px", height: "350px" }}
              />
            ) : (
              <Text>No QR Code Generated</Text>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      <GuideModel
        images={images}
        isHelpOpen={isHelpOpen}
        onHelpClose={onHelpClose}
        title={"How to Config Wifi Camera"}
      />
    </>
  );
}

export default WifiModal;
