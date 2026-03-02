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
import { ChevronDownIcon } from "@chakra-ui/icons";

const ReportCustomCard = ({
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
  onClick,
  cursor = "default",
  isExpanded = false, // ✅ accordion control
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
  );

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
        onClick={onClick} // 🔥 REQUIRED
        cursor={cursor}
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
            alignItems={'center'}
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
              <HStack justifyContent="space-between">
                {isLoading ? (
                  <SkeletonText
                    mt="2"
                    noOfLines={1}
                    skeletonHeight="12"
                    width="60px"
                  />
                ) : (
                  <Fade in={!isLoading}>
                    <Flex
                      direction="row"
                      align="center"
                      justify="center"
                      gap={5}
                      mt={2}
                      mb={2}
                    >
                      <Text
                        fontSize={{ base: "28px", md: "36px" }}
                        fontWeight="700"
                        lineHeight="1"
                        color={
                          title === "Total Cameras" ? valueColor : resolvedColor
                        }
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

              </HStack>
              {/* <Text >
              {sanand}
            </Text> */}
            </Stack>
           
             {(title==="EDGEAI" || title==="CLOUDAI") && (
            <ChevronDownIcon
              boxSize={6}
              color={secondaryTextColor}
              transition="transform 0.25s ease"
              transform={
                isExpanded ? "rotate(180deg)" : "rotate(0deg)"
              }
            />
          )}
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
      </Box>

    </>
  );
};

export default ReportCustomCard;
