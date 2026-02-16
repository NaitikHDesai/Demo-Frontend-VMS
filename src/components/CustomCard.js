import {
  Box,
  Stack,
  Avatar,
  Text,
  Grid,
  useColorModeValue,
  SkeletonText,
  Fade,
  Button,
  HStack,
  Flex,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Table,
  Thead,
  Tr,
  Th,
  Tbody,
  Td,
  Wrap,
  Tag,
  TableContainer,
  IconButton,
  useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { FiEdit } from "react-icons/fi";
import theme from "../theme";
import { removeSharedCamera, dashboardData } from "../actions/cameraActions";

const CustomCard = ({
  title,
  value,
  sanand,
  color,
  bcolor,
  IconComponent,
  height,
  isLoading,
  button,
  imgCount,
  sharedDetails,
  onRefresh,
}) => {
  const toast = useToast();
  const valueColor = useColorModeValue(
    theme.colors.custom.lightModeText,
    theme.colors.custom.darkModeText
  );
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isEditOpen,
    onOpen: onEditOpen,
    onClose: onEditClose,
  } = useDisclosure();
  const [selectedCamera, setSelectedCamera] = useState(null);
  const resolvedColor = useColorModeValue(color.light, color.dark);

  // Handle opening edit modal for a specific camera
  const handleEditCamera = (camera) => {
    setSelectedCamera(camera);
    onEditOpen();
  };

  // Handle removing shared access
  const handleRemoveAccess = async (email, deviceId) => {
    try {
      await removeSharedCamera(email, deviceId);
      toast({
        title: "Camera Access Removed Successfully",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
      // Refresh the data
      if (onRefresh) {
        onRefresh();
      }
      // Update the selected camera's shared list locally
      if (selectedCamera) {
        const updatedSharedWith = selectedCamera.sharedWith.filter(
          (e) => e !== email
        );
        if (updatedSharedWith.length === 0) {
          onEditClose();
        } else {
          setSelectedCamera({
            ...selectedCamera,
            sharedWith: updatedSharedWith,
          });
        }
      }
    } catch (error) {
      console.error("Error removing camera access:", error);
      toast({
        title: "Failed to remove access",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
    }
  };

  const primaryColor = useColorModeValue(
    "custom.primary",
    "custom.darkModePrimary"
  )

  const avatarBg = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const tableHeaderColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  return (
    <>
      <Box
        borderWidth="0px"
        borderRadius="8px"
        overflow="hidden"
        style={{
          boxShadow:
            " 0px 5px 22px 0px rgba(0, 0, 0, 0.04), 0px 0px 0px 1px rgba(0, 0, 0, 0.06) ",
        }}
        backgroundColor={useColorModeValue(
          theme.colors.custom.dashboardCardLight,
          theme.colors.custom.dashboardCardDark
        )}
      >
        <Grid
          width="100%"
          templateColumns={{
            base: "repeat(1, 1fr)",
          }}
          gap={6}
          padding="1% 1%"
          height={height}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            pl={3}
            pr={2}
            pt={1}
            pb={1}
          >
            <Stack spacing={0} p="5px 0 5px 0" flex={1}>
              <Text
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
                fontWeight="400"
                fontSize={"16px"}
                lineHeight={2.5}
                letterSpacing={"0.5px"}
              >
                {title}
              </Text>
              <HStack justifyContent="space-between" >
                {isLoading ? (
                  <SkeletonText
                    mt="2"
                    noOfLines={1}
                    skeletonHeight="12"
                    width="60px"
                  />
                ) : (
                  <Fade in={!isLoading}>
                    <Flex direction="row" align="center" justify="center" gap={5} mt={2} mb={2}>
                      <Text
                        fontSize={{ base: "28px", md: "36px" }}
                        fontWeight="700"
                        lineHeight="1"
                        color={title === "Total Cameras" ? valueColor : resolvedColor}
                      >
                        {value}
                      </Text>

                      {imgCount !== 0 && (
                        <Text
                          mt={1}
                          fontSize={{ base: "14px", md: "18px" }}
                          fontWeight="600"
                          color={secondaryTextColor}
                        >
                          {imgCount}
                        </Text>
                      )}
                    </Flex>
                  </Fade>
                )}

                {button && !isLoading && sharedDetails.length > 0 && (
                  <Button size="sm" bg={primaryColor} onClick={onOpen} mr={{ base: 2 }}>
                    <Box display={{ base: "block", md: "none" }}>View</Box>
                    <Box display={{ base: "none", md: "block" }}>View Details</Box>
                  </Button>
                )}

              </HStack>
              {/* <Text >
              {sanand}
            </Text> */}
            </Stack>
            {/* <Avatar
          bg={color}
          borderColor={bcolor}
          borderWidth="0px"
          boxShadow="md"
          height="12"
          width="12"
        >
          {IconComponent && <IconComponent />}
        </Avatar> */}
            {/* <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            bg={color}
            borderColor={bcolor}
            borderWidth="0px"
            height="56px"
            width="56px"
            borderRadius="50%"
          >
            {IconComponent && <IconComponent color={bcolor} size="24px" />}
        </Box> */}
          </Stack>
        </Grid>
      </Box >

      <Modal
        isOpen={isOpen}
        onClose={onClose}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          boxShadow={modalBoxShadow}
          bg={useColorModeValue(
            theme.colors.custom.lightModeBg,
            theme.colors.custom.darkModeBg
          )}
          color={textColor}
          w={{ base: "90%", md: "100%", lg: "100%" }}
          overflow="hidden"
          maxW="856px"
          maxH={"756px"}
        >
          <ModalHeader
            textAlign={"center"}
            p={1}
            mt={3}
            fontSize={"md"}
            color={textColor}
          >
            Shared Cameras Details
          </ModalHeader>
          <ModalBody pb={6} textAlign="center" overflowY="auto" maxH="600px">
            <TableContainer
              border="1px solid"
              borderColor={secondaryTextColor}
              borderRadius="8px"
              w="100%"
              maxW="100%"
              overflowX="auto"
              p={0}
              mt={4}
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
                  "th:first-of-type, td:first-of-type": {
                    position: "sticky",
                    left: 0,
                    zIndex: 2,
                    textAlign: "center",
                    background: useColorModeValue(
                      theme.colors.custom.lightModeBg,
                      theme.colors.custom.darkModeBg
                    ),

                  },
                  "thead th:first-of-type": {
                    zIndex: 3, // keep header above cells
                    background: tableHeaderColor,
                  },
                }}
              >
                <Thead bg={tableHeaderColor} color={textColor}>
                  {Array.isArray(sharedDetails) && sharedDetails.length > 0 && (
                    <Tr>
                      <Th textAlign="center">
                        Sr.<br />No.
                      </Th>
                      <Th>Camera</Th>
                      <Th>Shared With</Th>
                      <Th textAlign="center">Edit</Th>
                    </Tr>
                  )}
                </Thead>
                <Tbody>
                  {(sharedDetails?.length ? sharedDetails : []).map((detail, index) => (
                    <Tr key={index}>
                      <Td>{index + 1}</Td>
                      <Td>{detail?.name || "—"}</Td>
                      <Td>
                        {Array.isArray(detail?.sharedWith) && detail.sharedWith.length > 0 ? (
                          <Wrap spacing={2}>
                            {detail.sharedWith.map((email, i) => (
                              <Flex align="center" key={i}>
                                <Avatar
                                  size="sm"
                                  fontWeight={"extrabold"}
                                  name={email} // this makes Chakra auto use first letter capitalized
                                  bg={avatarBg} // or any color you like
                                  color={textColor}
                                  mr={2}
                                />
                                <Text mt={-1}>{email}</Text>
                              </Flex>
                            ))}
                          </Wrap>
                        ) : (
                          "—"
                        )}
                      </Td>
                      <Td textAlign="center">
                        <IconButton
                          aria-label="Edit sharing"
                          icon={<FiEdit color={textColor} />}
                          size="md"
                          variant="ghost"
                          onClick={() => handleEditCamera(detail)}
                        />
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </TableContainer>

          </ModalBody>

          <Box
            mt={4}
            borderBottomWidth="2px"
            borderBottomStyle="solid"
            borderColor={borderColor}
          />

          <ModalFooter
            marginRight={"10px"}
            justifyContent={"space-evenly"}
            p={0}
            mt={3}
            mb={3}
          >
            <Button
              onClick={onClose}
              w="144px"
              h={"34px"}
              border="1px"
              background="0"
              color={closeColor}
              borderColor={closeColor}
              borderRadius={"8px"}
              _hover={{ background: "none" }}
            >
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal >

      {/* Edit Sharing Access Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={onEditClose}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          boxShadow={modalBoxShadow}
          bg={useColorModeValue(
            theme.colors.custom.lightModeBg,
            theme.colors.custom.darkModeBg
          )}
          color={textColor}
          w={{ base: "90%", md: "100%", lg: "100%" }}
          maxW="656px"
        >
          <ModalHeader
            textAlign={"center"}
            p={1}
            mt={3}
            fontSize={"md"}
            color={textColor}
          >
            Edit Sharing Access Right
          </ModalHeader>
          <ModalBody pb={6} textAlign="center">
            {/* {selectedCamera && (
              <Text mb={4} fontWeight="600" fontSize="sm">
                Camera: {selectedCamera.name || "—"}
              </Text>
            )} */}
            {selectedCamera?.sharedWith?.length === 0 ? (
              <Text>No users have access to this camera.</Text>
            ) : (
              selectedCamera?.sharedWith?.map((email, index) => (
                <Flex
                  key={index}
                  alignItems="center"
                  justifyContent="space-between"
                  mb={2}
                  fontSize={"sm"}
                >
                  <Flex align="center">
                    <Avatar
                      size="sm"
                      fontWeight={"extrabold"}
                      name={email}
                      bg={avatarBg}
                      color={textColor}
                      mr={2}
                    />
                    <Text mt={-1}>{email}</Text>
                  </Flex>
                  <Button
                    color={closeColor}
                    variant={"unstyled"}
                    fontSize={"sm"}
                    fontWeight={"400"}
                    onClick={() => handleRemoveAccess(email, selectedCamera.deviceId)}
                  >
                    Remove Access
                  </Button>
                </Flex>
              ))
            )}
          </ModalBody>

          <Box
            mt={8}
            borderBottomWidth="2px"
            borderBottomStyle="solid"
            borderColor={borderColor}
          />

          <ModalFooter
            marginRight={"10px"}
            justifyContent={"space-evenly"}
            p={0}
            mt={3}
            mb={3}
          >
            <Button
              onClick={onEditClose}
              w="144px"
              h={"34px"}
              border="1px"
              background="0"
              color={closeColor}
              borderColor={closeColor}
              borderRadius={"8px"}
              _hover={{ background: "none" }}
            >
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

    </>
  );
};

export default CustomCard;
