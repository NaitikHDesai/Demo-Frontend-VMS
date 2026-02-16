import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  IconButton,
  Input,
  InputGroup,
  InputRightElement,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
  useDisclosure,
  useToast,
  Span,
  RadioGroup,
  Stack,
  Radio,
  Collapse,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import theme from "../../theme";
import { addDevice } from "../../actions/cameraActions";
import GuideModel from "./GuideModel";
import { MdQrCodeScanner } from "react-icons/md";
import QRCodeScanner from "../QRCodeScanner";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { addAbdDevice } from "../../actions/abdAction";

function AddNewDeviceModel({ isOpen, onClose, activeModal, closeModal }) {
  const [deviceId, setDeviceId] = useState("");
  const [cameraName, setCameraName] = useState("");
  const [cameraUserName, setCameraUserName] = useState("admin");
  const [cameraPassword, setCameraPassword] = useState("");
  const [cameraConfirmPassword, setConfirmCameraPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [credentialOption, setCredentialOption] = useState("default");
  const [addLoading, setAddLoading] = useState(false);
  const [addDeviceType, setAddDeviceType] = useState("standard"); // "manual" or "qr"
  const toast = useToast();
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

  const [showScanner, setShowScanner] = useState(false);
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

  const MAX_CHARACTERS = 30;
  const handleScanSuccess = (text) => {
    // console.log(text);
    setShowScanner(false);
    setDeviceId(text);
    // setScannedQRCode(text);
  };
  const handleAddDevice = async () => {
    // Logic to handle adding a new device

    if (
      credentialOption === "set" &&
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

    if (!cameraName.trim() || !deviceId.trim()) {
      // Display an error or feedback to the user
      // alert("Both fields are required to add a device.");
      toast({
        description: "Both fields are required to add a device..",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      return;
    }
    const isValidName = /^[a-zA-Z0-9 _-]+$/.test(cameraName);
    if (!isValidName) {
      toast({
        description:
          "Only letters, numbers, spaces, underscores, and hyphens are allowed.",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      return;
    }
    try {
      setAddLoading(true);
      let response;

      // 🔹 Check device type
      if (addDeviceType === "abd") {
        // ✅ Only send what ABD needs
        response = await addAbdDevice(cameraName, deviceId);
      } else {
         response = await addDevice(
          cameraName,
          deviceId,
          cameraUserName,
          cameraPassword,
          credentialOption
        );
      }
      // console.log("Device added:", response);
      toast({
        // title: "Device Added",
        description: response.message,
        status: "success",
        duration: 1500,
        isClosable: true,
      });
      closeModal();
    } catch (error) {
      // Safely handle all possible error formats
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to add device. Please try again.";

      toast({
        description: errorMessage,
        status: "error",
        duration: 2000,
        isClosable: true,
      });
    } finally {
      setAddLoading(false);
    }
  };

  // Ensure that when 'default' is selected we keep username as 'admin' (not editable)
  useEffect(() => {
    if (credentialOption === "default") {
      setCameraUserName("admin");
      setCameraPassword("");
    } else {
      setCameraUserName("admin");
    }
  }, [credentialOption]);

  const {
    isOpen: isHelpOpen,
    onOpen: onHelpOpen,
    onClose: onHelpClose,
  } = useDisclosure();

  const images = ["/images/AddNewDeviceGuide.png"];

  return (
    <>
      <Modal
        onClose={onClose}
        isOpen={isOpen && activeModal === "addNewDevice"}
        isCentered
        size={"lg"}
      >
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
            Add New Device
          </ModalHeader>
          <ModalBody textAlign="center">
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              width="100%"
              //   padding="10px"
              p={1}
            >
              {/* Credential choice: Default vs Set custom */}
              <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                <FormLabel
                  htmlFor="device-type"
                  fontSize="sm"
                  textAlign="start"
                  color={textColor}
                  fontWeight={"bold"}
                >
                  Device Type
                </FormLabel>
                <RadioGroup
                  onChange={setAddDeviceType}
                  value={addDeviceType}
                  sx={{
                    "& .chakra-radio__control": {
                      borderColor: secondaryTextColor, // border color
                    },
                    "& .chakra-radio__control[data-checked]": {
                      borderColor: secondaryTextColor, // border color when selected
                      bg: secondaryTextColor, // fill dot color
                    },
                    "& .chakra-radio__label[data-checked]": {
                      color: textColor, // label text color when checked
                    },
                  }}
                  color={secondaryTextColor}
                >
                  <Stack direction="row" spacing={4}>
                    <Radio value="standard">Standard</Radio>
                    <Radio value="abd">ABD device</Radio>
                  </Stack>
                </RadioGroup>
              </FormControl>
              <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                <FormLabel
                  htmlFor="device-name"
                  fontSize="sm"
                  textAlign="start"
                  color={textColor}
                  fontWeight={"bold"}
                >
                  Enter Device Name:
                </FormLabel>
                <InputGroup
                  endElement={
                    <span color="fg.muted" textStyle="xs">
                      {cameraName.length} / {MAX_CHARACTERS}
                    </span>
                  }
                >
                  <Input
                    id="device-name"
                    placeholder="Device Name"
                    borderColor={secondaryTextColor}
                    borderRadius="10px"
                    color={textColor}
                    px={4}
                    pr="4.5em"
                    value={cameraName}
                    onChange={(e) => setCameraName(e.target.value)}
                    _placeholder={{
                      color: secondaryTextColor,
                      fontSize: "15px",
                    }}
                    _focus={{
                      borderColor: focusColor,
                      boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                    }}
                    _hover={{
                      boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                      borderColor: focusColor, // keep border unchanged
                    }}
                    maxLength={30}
                  />
                  <InputRightElement width={"4em"}>
                    <Box color={secondaryTextColor} fontSize="sm">
                      {cameraName.length} / {MAX_CHARACTERS}
                    </Box>
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                <FormLabel
                  htmlFor="device-id"
                  textAlign="start"
                  fontSize="sm"
                  color={textColor}
                  fontWeight={"bold"}
                >
                  Enter Device ID:
                </FormLabel>
                <InputGroup>
                  <Input
                    id="device-id"
                    placeholder="Device ID"
                    borderColor="gray"
                    borderRadius="10px"
                    color={textColor}
                    px={4}
                    value={deviceId}
                    onChange={(e) => setDeviceId(e.target.value)}
                    _placeholder={{
                      color: secondaryTextColor,
                      fontSize: "15px",
                    }}
                    _focus={{
                      borderColor: focusColor,
                      boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                    }}
                    _hover={{
                      boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                      borderColor: focusColor, // keep border unchanged
                    }}
                  />
                  <InputRightElement>
                    <IconButton
                      icon={<MdQrCodeScanner />}
                      aria-label="Scan QR Code"
                      variant="ghost"
                      _hover={{ bg: "transparent" }}
                      _focus={{ boxShadow: "none" }}
                      _active={{ bg: "transparent" }}
                      onClick={() => setShowScanner((prev) => !prev)}
                    />
                  </InputRightElement>
                </InputGroup>

                {showScanner && (
                  <Box mt={4}>
                    <QRCodeScanner onScanSuccess={handleScanSuccess} />
                  </Box>
                )}
              </FormControl>
              <Text
                fontSize="sm"
                mt={1}
                textAlign="start"
                color={secondaryTextColor}
                width={{ base: "95%", md: "350px" }}
              >
                Find this ID in your mail
              </Text>

              {/* Credential choice: Default vs Set custom */}
              {addDeviceType !== "abd" && (
                <>
                  <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                    <FormLabel
                      htmlFor="credential-option"
                      fontSize="sm"
                      textAlign="start"
                      color={textColor}
                      fontWeight={"bold"}
                    >
                      Device credentials
                    </FormLabel>
                    <RadioGroup
                      onChange={setCredentialOption}
                      value={credentialOption}
                      sx={{
                        "& .chakra-radio__control": {
                          borderColor: secondaryTextColor, // border color
                        },
                        "& .chakra-radio__control[data-checked]": {
                          borderColor: secondaryTextColor, // border color when selected
                          bg: secondaryTextColor, // fill dot color
                        },
                        "& .chakra-radio__label[data-checked]": {
                          color: textColor, // label text color when checked
                        },
                      }}
                      color={secondaryTextColor}
                    >
                      <Stack direction="row" spacing={4}>
                        <Radio value="default">Use default</Radio>
                        <Radio value="set">Set custom</Radio>
                      </Stack>
                    </RadioGroup>
                  </FormControl>

                  <Collapse
                    in={credentialOption === "set"}
                    animateOpacity
                    startingHeight={20}
                  >
                    <>
                      <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                        <FormLabel
                          htmlFor="device-username"
                          fontSize="sm"
                          textAlign="start"
                          color={textColor}
                          fontWeight={"bold"}
                        >
                          Username (can't be changed)
                        </FormLabel>
                        <InputGroup>
                          <Input
                            id="device-username"
                            name="device-username"
                            autoComplete="new-username"
                            placeholder="Device Username"
                            borderColor={secondaryTextColor}
                            borderRadius="10px"
                            color={textColor}
                            px={4}
                            pr="4.5em"
                            value={cameraUserName}
                            onChange={(e) => setCameraUserName(e.target.value)}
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
                            maxLength={30}
                            isDisabled={true} // username disabled to edit per your request
                          />
                        </InputGroup>
                      </FormControl>

                      <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                        <FormLabel
                          htmlFor="new-password"
                          textAlign="start"
                          color={textColor}
                          fontWeight={"bold"}
                          fontSize={"sm"}
                        >
                          Enter Device Password:
                        </FormLabel>
                        <InputGroup mb={1}>
                          <Input
                            id="new-password"
                            name="device-password"
                            autoComplete="new-password"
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
                            type={showPassword ? "text" : "password"}
                            placeholder="Device Password"
                            value={cameraPassword}
                            onChange={(e) => setCameraPassword(e.target.value)}
                            borderColor={secondaryTextColor}
                          />
                          <InputRightElement>
                            <IconButton
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                              icon={
                                showPassword ? <ViewIcon /> : <ViewOffIcon />
                              }
                              onClick={() => setShowPassword(!showPassword)}
                              size="lg"
                              variant="plain"
                            />
                          </InputRightElement>
                        </InputGroup>
                      </FormControl>

                      <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                        <FormLabel
                          htmlFor="new-password"
                          textAlign="start"
                          color={textColor}
                          fontWeight={"bold"}
                          fontSize={"sm"}
                        >
                          Confirm Device Password:
                        </FormLabel>
                        <InputGroup mb={1}>
                          <Input
                            id="new-confirm-password"
                            name="device-confirm-password"
                            autoComplete="new-confirm-password"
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
                            placeholder="Confirm Device Password"
                            value={cameraConfirmPassword}
                            onChange={(e) =>
                              setConfirmCameraPassword(e.target.value)
                            }
                            borderColor={secondaryTextColor}
                          />
                          <InputRightElement>
                            <IconButton
                              aria-label={
                                showConfirmPassword
                                  ? "Hide password"
                                  : "Show password"
                              }
                              icon={
                                showConfirmPassword ? (
                                  <ViewIcon />
                                ) : (
                                  <ViewOffIcon />
                                )
                              }
                              onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                              }
                              size="lg"
                              variant="plain"
                            />
                          </InputRightElement>
                        </InputGroup>
                        <Text
                          fontSize="sm"
                          color={secondaryTextColor}
                          textAlign={"start"}
                        >
                          Both passwords must match.
                        </Text>
                      </FormControl>
                    </>
                  </Collapse>
                </>
              )}
            </Box>
          </ModalBody>

          <Box
            mt={6}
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
                  onClick={handleAddDevice}
                  w="144px"
                  h={"34px"}
                  background={useColorModeValue(
                    theme.colors.custom.primary,
                    theme.colors.custom.darkModePrimary
                  )}
                  color={textColor}
                  isDisabled={
                    !cameraName.trim() ||
                    !deviceId.trim() ||
                    !cameraUserName.trim() ||
                    (credentialOption === "set" && !cameraPassword.trim())
                  }
                  isLoading={addLoading}
                  disabled={addLoading}
                  fontWeight="normal"
                  borderRadius={"8px"}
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
                >
                  Save Device
                </Button>
              </Flex>
              <Text
                fontSize="sm"
                color={secondaryTextColor}
                textAlign="center"
                // mb={2}
              >
                How to Add Camera?{" "}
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

      <GuideModel
        images={images}
        isHelpOpen={isHelpOpen}
        onHelpClose={onHelpClose}
        title={"How to add device"}
      />
    </>
  );
}

export default AddNewDeviceModel;
