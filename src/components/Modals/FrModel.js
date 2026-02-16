import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  useColorModeValue,
  Button,
  VStack,
  Box,
  Text,
  useDisclosure,
  FormControl,
  FormLabel,
  Input,
  HStack,
  Image,
  Flex,
  Icon,
  useToast,
  IconButton,
  Avatar,
  Tooltip,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import theme from "../../theme";
import { LuUpload } from "react-icons/lu";
// import { enrollFaced, getUploadUrl } from "../../actions/aiActions";

import { CloseIcon, DeleteIcon } from "@chakra-ui/icons";
import { enrollFacedUniversal, getAllFaces } from "../../actions/frAction";
import { deleteFace, getUploadUrl } from "../../actions/aiActions";
import { AiOutlineInfo } from "react-icons/ai";

function FrModel({ isOpen, onClose, plan }) {
  // console.log("hello", plan);
  const [name, setName] = useState("");
  const [enrollUrl, setEnrollUrl] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]); // store the 3 image files
  const [frData, setFrData] = useState([]);
  const TWO_MINUTES = 5 * 60 * 1000;
  const toast = useToast();
  const showToast = (msg, status) => {
    toast({
      description: msg,
      status,
      duration: 1500,
      position: "bottom-center",
      isClosable: true,
    });
  };

  const {
    isOpen: isEnrollFaceOpen,
    onOpen: onEnrollFace,
    onClose: closeEnrollFace,
  } = useDisclosure();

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

  const infoBgColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );
  const handleFileChange = (event) => {
    const files = Array.from(event.target.files); // convert FileList to array
    if (!files || files.length === 0) return;

    // Merge new files into selectedFiles state
    let updatedFiles = [...selectedFiles];

    // Replace files at the same index or add new ones
    files.forEach((file) => {
      if (updatedFiles.length < 3) {
        updatedFiles.push(file);
      } else {
        // Optionally replace the first file if limit is reached
        // Or ignore extra files
      }
    });

    setSelectedFiles(updatedFiles.slice(0, 3)); // keep max 3
  };

  // const handleEnrollFace = async (name, deviceId) => {
  const handleEnrollFace = async (name) => {
    if (!selectedFiles || selectedFiles.length !== 3) {
      showToast("Please select exactly 3 images.", "warning");
      return;
    }

    try {
      const uploadedUrls = [];

      // Upload all selected files
      for (const file of selectedFiles) {
        const fileUrlResponse = await getUploadUrl(file);

        if (fileUrlResponse && fileUrlResponse.url) {
          uploadedUrls.push(fileUrlResponse.url);
        } else {
          showToast("Image upload failed for one of the files.", "error");
          return;
        }
      }

      // Send uploaded URLs to your API
      // const response = await enrollFaced(uploadedUrls, name, deviceId);

      const response = await enrollFacedUniversal(uploadedUrls, name);
      // Clear states and close modal
      setSelectedFiles([]);
      setEnrollUrl([]); // optional if you want to show previews
      setName("");
      closeEnrollFace();
      await getFaces();
      // onClose();

      showToast(response.data.message, "success");
    } catch (error) {
      console.error("🚨 Enrollment error:", error);
      showToast(
        error.response.data.message || "Failed to enroll face",
        "error"
      );
    }
  };

  // Inside your component, above the return
  const handleRemoveImage = (index) => {
    setEnrollUrl((prevUrls) => prevUrls.filter((_, i) => i !== index));
  };

  // added new for universal fr
  const getFaces = async () => {
    try {
      const response = await getAllFaces();
      console.log("Faces response:", response.data.frData);
      setFrData(response.data); // <-- extract the array
      // console.log("Faces:", response.data);
    } catch (error) {
      console.error("Error fetching faces:", error);
    }
  };

  useEffect(() => {
    getFaces();
  }, []);

  const handleDeleteFace = async (name) => {
    try {
      const response = await deleteFace(name);

      showToast(response.message, "success"); // ✅ FIX
      getFaces(); // Refresh the list
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to delete face",
        "error"
      );
    }
  };

  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // ⏱️ Check if delete is allowed
  const isDeleteEnabled = (createdAt) => {
    if (!createdAt) return false;
    const createdTime = new Date(createdAt).getTime();
    return Date.now() - createdTime >= TWO_MINUTES;
  };

  return (
    <>
      {/* Show already enroll face */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          bg={modalBg}
          color={textColor}
          w={{ base: "90%", md: "90%", lg: "100%" }}
          maxW="656px"
          boxShadow={modalBoxShadow}
        >
          {/* Header */}
          <ModalHeader
            textAlign="center"
            p={1}
            mt={3}
            fontSize="md"
            color={textColor}
          >
            {/* FR in {plan?.cameraName} */}
            Enrolled Faces in {frData?.email || localStorage.getItem("email")}
          </ModalHeader>

          {/* Body */}
          <ModalBody>
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="flex-start"
              w="100%"
              // px={{ base: 2, md: 4 }}
              py={3}
            >
              {/* Enrolled Faces List */}
              <Box
                w={{ base: "100%", md: "400px" }}
                maxH="360px"
                overflowY="auto"
                borderRadius="12px"
                border="1px solid"
                borderColor={borderColor}
                p={3}
                // bg={useColorModeValue("gray.50", "gray.800")}
                boxShadow="sm"
                css={{
                  scrollbarWidth: "none",
                  "&::-webkit-scrollbar": {
                    display: "none",
                  },
                }}
              >
                {frData && frData?.frData?.length > 0 ? (
                  <VStack spacing={4} align="stretch">
                    {frData.frData.map((face, idx) => (
                      <Flex
                        key={idx}
                        align="center"
                        justify="space-between"
                        // bg={useColorModeValue("white", "gray.700")}
                        border="1px solid"
                        borderColor={borderColor}
                        p={2}
                        borderRadius="8px"
                        _hover={{ boxShadow: "md", transform: "scale(1.01)" }}
                        transition="all 0.2s ease-in-out"
                      >
                        {/* SR Number */}
                        <Text
                          fontSize="sm"
                          fontWeight="bold"
                          color={textColor}
                          w="25px"
                        >
                          {idx + 1}
                        </Text>

                        {/* Multi-image avatar */}
                        <HStack spacing={-2} mr={3}>
                          {face.imageUrl.map((imgUrl, i) => (
                            <Box key={i} position="relative">
                              <Image
                                src={imgUrl}
                                alt={face.name}
                                boxSize={{ base: "40px", lg: "49px" }}
                                borderRadius="full"
                                objectFit="cover"
                                border="1px solid"
                                borderColor={borderColor}
                                draggable={false}
                                onContextMenu={(e) => e.preventDefault()}
                              />
                              <Text
                                position="absolute"
                                bottom="0"
                                right="0"
                                bg="purple.500"
                                color="white"
                                fontSize="10px"
                                fontWeight="bold"
                                px={1}
                                borderRadius="full"
                              >
                                {i + 1}
                              </Text>
                            </Box>
                          ))}
                        </HStack>

                        {/* Name + Delete */}
                        <Flex
                          align="center"
                          gap={2}
                          flex="1"
                          justify="flex-end"
                        >
                          <Text
                            fontSize="sm"
                            fontWeight="medium"
                            color={textColor}
                            noOfLines={1}
                            maxW="120px"
                            textAlign="right"
                          >
                            {face.name}
                          </Text>
                          <Tooltip
                            label="Delete enabled after 5 minutes"
                            isDisabled={isDeleteEnabled(face.createdAt)}
                          >
                            <IconButton
                              aria-label="Delete Face"
                              icon={<DeleteIcon />}
                              size="sm"
                              colorScheme="red"
                              isDisabled={!isDeleteEnabled(face.createdAt)}
                              variant="ghost"
                              onClick={() => handleDeleteFace(face.name)} // 👈 implement this
                            />
                          </Tooltip>
                        </Flex>
                      </Flex>
                    ))}
                  </VStack>
                ) : (
                  <Flex justify="center" align="center" h="150px">
                    <Text fontSize="sm" color="gray.500">
                      No faces enrolled yet.
                    </Text>
                  </Flex>
                )}
              </Box>

              {/* Info footer inside body */}
              <Flex
                mt={4}
                borderTop="1px solid"
                borderColor={borderColor}
                pt={2}
                w={{ base: "100%", md: "400px" }}
                justify="center"
              >
                <Text fontSize="sm" color={secondaryTextColor}>
                  Max 5 persons can be enrolled.
                </Text>
              </Flex>
            </Box>
          </ModalBody>

          <Box
            mt={2}
            borderBottomWidth="2px"
            borderBottomStyle="solid"
            borderColor={borderColor}
          />
          {/* Footer */}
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

                {/* Add Face Button */}
                <Button
                  onClick={onEnrollFace}
                  w="144px"
                  h={"34px"}
                  background={useColorModeValue(
                    theme.colors.custom.primary,
                    theme.colors.custom.darkModePrimary
                  )}
                  color={textColor}
                  fontWeight="normal"
                  borderRadius="8px"
                  // mb={5}
                  // _hover={{
                  //   backgroundColor: useColorModeValue(
                  //     theme.colors.custom.darkSecondaryText,
                  //     theme.colors.custom.lightSecondaryText
                  //   ),
                  //   color: useColorModeValue(
                  //     theme.colors.custom.darkSecondaryText,
                  //     theme.colors.custom.lightSecondaryText
                  //   ),
                  // }}
                >
                  Add New Face
                </Button>
              </Flex>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Enroll face Modal */}
      <Modal
        onClose={closeEnrollFace}
        isOpen={isEnrollFaceOpen}
        isCentered
        size="lg"
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          bg={modalBg}
          color={textColor}
          w={{ base: "90%", md: "90%", lg: "100%" }}
          maxW="656px"
          boxShadow="md"
        >
          <ModalHeader
            textAlign="center"
            p={1}
            mt={3}
            fontSize="md"
            fontWeight="bold"
          >
            Enroll New Face in {plan?.cameraName}
          </ModalHeader>

          <ModalBody textAlign="center">
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              width="100%"
              p={1}
            >
              {/* Person Name */}
              <FormControl
                width={{ base: "95%", md: "350px" }}
                mt={5}
                isRequired
              >
                <FormLabel
                  htmlFor="person-name"
                  fontSize="sm"
                  textAlign="start"
                  fontWeight="bold"
                >
                  Enter Person Name
                </FormLabel>
                <Input
                  id="person-name"
                  placeholder="Enter name"
                  borderColor="gray.300"
                  borderRadius="10px"
                  color={textColor}
                  px={4}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  _placeholder={{ color: "gray.400", fontSize: "15px" }}
                  _focus={{
                    borderColor: focusColor,
                    boxShadow: `0 0 0 0.35px ${focusColor}`,
                  }}
                  _hover={{
                    boxShadow: `0 0 0 0.3px ${focusColor}`,
                    borderColor: focusColor,
                  }}
                />
              </FormControl>

              {/* Upload Images */}
              <FormControl width={{ base: "95%", md: "350px" }} mt={5}>
                <FormLabel fontWeight="bold" fontSize="sm" textAlign="start">
                  Upload 3 Face Images
                </FormLabel>

                <label htmlFor="file-uploads">
                  <Box
                    cursor="pointer"
                    border="2px dashed"
                    borderColor="gray.300"
                    borderRadius="lg"
                    p={6}
                    textAlign="center"
                    _hover={{ bg: "gray.50" }}
                    transition="all 0.2s ease"
                  >
                    <Icon as={LuUpload} boxSize={10} color="#3F77A5" mb={2} />
                    <Text fontWeight="medium" color="gray.600">
                      Drag & Drop or Click to Upload
                    </Text>
                    <Text fontSize="sm" color="gray.400">
                      (Upload exactly 3 images: PNG, JPG, JPEG, WEBP)
                    </Text>
                  </Box>
                </label>

                <Input
                  id="file-uploads"
                  type="file"
                  multiple
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  display="none"
                  onChange={handleFileChange}
                />

                {/* Preview Images */}
                {selectedFiles.length > 0 && (
                  <HStack mt={4} spacing={3} justify="center" flexWrap="wrap">
                    {selectedFiles.map((file, idx) => (
                      <Box key={idx} position="relative">
                        <Image
                          src={URL.createObjectURL(file)}
                          alt={`Selected ${idx + 1}`}
                          boxSize="100px"
                          objectFit="cover"
                          borderRadius="md"
                        />
                        <IconButton
                          icon={<CloseIcon />}
                          size="xs"
                          aria-label="Remove"
                          position="absolute"
                          top="1"
                          right="1"
                          onClick={() =>
                            setSelectedFiles(
                              selectedFiles.filter((_, i) => i !== idx)
                            )
                          }
                        />
                      </Box>
                    ))}
                  </HStack>
                )}

                <Text
                  fontSize="sm"
                  mt={2}
                  textAlign="center"
                  color={selectedFiles.length === 3 ? "green.500" : "red.400"}
                >
                  {selectedFiles.length}/3 images selected
                </Text>
              </FormControl>
            </Box>
          </ModalBody>

          {/* Footer */}
          <Box
            mt={5}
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
              direction="column"
              alignItems="center"
              justifyContent="center"
              w="100%"
              gap={4}
            >
              <Flex gap={4} justifyContent="center">
                <Button
                  onClick={closeEnrollFace}
                  w="144px"
                  h="34px"
                  border="1px"
                  background="transparent"
                  color={closeColor}
                  borderColor={closeColor}
                  _hover={{ background: "none" }}
                  borderRadius="8px"
                >
                  Close
                </Button>

                <Button
                  // onClick={() => handleEnrollFace(name, plan.deviceId)}
                  onClick={() => handleEnrollFace(name)}
                  w="144px"
                  h="34px"
                  background={useColorModeValue(
                    theme.colors.custom.primary,
                    theme.colors.custom.darkModePrimary
                  )}
                  color={textColor}
                  isDisabled={!name.trim() || selectedFiles.length !== 3}
                  fontWeight="normal"
                  borderRadius="8px"
                  _hover={{
                    backgroundColor: useColorModeValue(
                      theme.colors.custom.darkSecondaryText,
                      theme.colors.custom.lightSecondaryText
                    ),
                    color: useColorModeValue(
                      theme.colors.custom.darkSecondaryText,
                      theme.colors.custom.lightSecondaryText
                    ),
                  }}
                >
                  Save Face
                </Button>
              </Flex>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default FrModel;
