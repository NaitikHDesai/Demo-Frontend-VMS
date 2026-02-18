import {
  Box,
  Divider,
  Flex,
  IconButton,
  Image,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Portal,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { BsThreeDotsVertical } from "react-icons/bs";
import { IoPlayCircleOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import WifiModal from "./Modals/WifiModal";
import MenuItemModal from "./Modals/MenuItemModal";

function CameraCard({
  index,
  camera,
  page,
  viewType,
  openSettingsModal,
  openShareAccessModal,
  openModal,
  openShareModal,
  openRemoveCamera,
  openRemoveSharedCameraModal,
}) {
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");

  const gridBorderColor = useColorModeValue(
    "custom.lightModeBg",
    "custom.darkModeBg"
  );

  const [isWiFiModalOpen, setWiFiModalOpen] = useState(false);
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const navigate = useNavigate();
  const handleCameraClick = (cameraId, status, pageType) => {
    navigate(`/camera/${cameraId}`, { state: { status, pageType } });
  };

  const greenColor = useColorModeValue(
    "custom.lightModeGreen",
    "custom.darkModeGreen"
  );
  const redColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );
  // Utility function to calculate the time difference
  const getTimeAgo = (timestamp) => {
    const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds
    const timeDiffInSeconds = currentTime - timestamp;

    if (timeDiffInSeconds < 60) {
      return `${timeDiffInSeconds} seconds ago`;
    } else if (timeDiffInSeconds < 3600) {
      const minutes = Math.floor(timeDiffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    } else if (timeDiffInSeconds < 86400) {
      const hours = Math.floor(timeDiffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    } else {
      const days = Math.floor(timeDiffInSeconds / 86400);
      return `${days} day${days > 1 ? "s" : ""} ago`;
    }
  };

  //   const updateCameraData = () => {
  //     setCameras((prevCameras) =>
  //       prevCameras.map((camera) => {
  //         const storedData = localStorage.getItem(
  //           `deviceImage_${camera.deviceId}`
  //         );
  //         if (storedData) {
  //           const parsedData = JSON.parse(storedData);
  //           return {
  //             ...camera,
  //             imageUrl:
  //               parsedData.imageUrl || "https://view.arcisai.io/images/icon2.png", // Default fallback
  //             lastOpened: getTimeAgo(parsedData.timestamp),
  //           };
  //         }
  //         return {
  //           ...camera,
  //           imageUrl: "https://view.arcisai.io/images/icon2.png", // Default fallback
  //           lastOpened: "N/A",
  //         };
  //       })
  //     );
  //   };

  const timestamp = camera.timestamp ? camera.timestamp : null;
  const imageUrl = camera.lastImage
    ? camera.lastImage
    : "https://view.arcisai.io/images/icon2.png";
  const fallbackUrl = "https://view.arcisai.io/images/icon2.png";
  const [src, setSrc] = useState(imageUrl);

  return (
    <>
      {viewType === "list" ? (
        <Box
          key={index}
          borderRadius="4px"
          overflow="hidden"
          bg={bgColor}
          position="relative" // Make Box position relative for absolute positioning
        >
          {/* MenuButton positioned in top-right corner without extra space */}
          <Box position="absolute" top={1} right={0} zIndex={2} p={0}>
            <Menu>
              <MenuButton
                as={IconButton}
                icon={<BsThreeDotsVertical />}
                color={secondaryTextColor}
                variant="unstyled"
                size="md"
                fontSize={"xl"}
                aria-label="Options"
              />
              <Portal>
                <MenuItemModal
                  page={page}
                  openSettingsModal={openSettingsModal}
                  camera={camera}
                  setWiFiModalOpen={setWiFiModalOpen}
                  openModal={openModal}
                  openShareModal={openShareModal}
                  openShareAccessModal={openShareAccessModal}
                  openRemoveSharedCameraModal={openRemoveSharedCameraModal}
                  openRemoveCamera={openRemoveCamera}
                />
              </Portal>
            </Menu>
          </Box>

          <Flex direction={"row"} align="stretch" h={"100%"} p={0}>
            <Box
              w={"90px"}
              minW={"90px"}
              h={"100%"}
              position="relative"
              onClick={() =>
                handleCameraClick(camera.deviceId, camera.status, page)
              }
              cursor={"pointer"}
              borderRight="3px solid"
              borderColor={gridBorderColor}
            >
              <Image
                src={imageUrl}
                fallbackSrc={fallbackUrl}
                alt="Camera Snapshot"
                width="100%"
                height="100%"
                objectFit="cover"
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
                loading="lazy"
              />

              {/* Play button */}
              <IconButton
                aria-label="Play Video"
                icon={<IoPlayCircleOutline size="28px" />}
                opacity={0.8}
                bg={bgColor}
                variant="ghost"
                isRound
                size="sm"
                position="absolute"
                top="50%"
                left="50%"
                transform="translate(-50%, -50%)"
              />

              {/* Status indicator */}
              <Box
                position="absolute"
                top="1"
                left="1"
                bg={camera.status === "online" ? greenColor : redColor}
                borderRadius="full"
                h="11px"
                w="11px"
                aria-label="Active status indicator"
              />
            </Box>
            <Flex
              flexDirection={"column"}
              p={3}
              // px={3}
              pr="36px"
              flex={1}
              overflow={"hidden"}
            >
              <Text
                fontWeight="bold"
                fontSize="14px"
                color={textColor}
                isTruncated
                mb={6}
              >
                {camera.name}
              </Text>
              <Text fontSize="12px" color={textColor} noOfLines={"1"}>
                Snapshot: {timestamp ? getTimeAgo(timestamp) : "N/A"}
              </Text>
            </Flex>
          </Flex>
        </Box>
      ) : (
        // Grid View
        <Box
          key={index}
          borderRadius="8px"
          overflow="hidden"
          w={"auto"}
          flexShrink={0}
        >
          {/*  Image Section */}
          <Box
            cursor={"pointer"}
            position="relative"
            w="100%"
            onClick={() =>
              handleCameraClick(camera.deviceId, camera.status, page)
            }
            borderBottom="2px solid"
            borderColor={gridBorderColor}
          >
            <Image
              src={imageUrl}
              fallbackSrc={fallbackUrl}
              alt="Camera Snapshot"
              width="100%"
              borderRadius="8px 8px 0 0"
              height={["200px", "242px"]} // Responsive height
              objectFit="cover"
              onError={() => setSrc(fallbackUrl)}
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
            />
            {/* Status Indicator */}
            <Box
              position="absolute"
              top="2"
              // right="2"
              left={"2"}
              bg={camera.status === "online" ? greenColor : redColor}
              borderRadius="full"
              h="13px"
              w="13px"
              aria-label="Active status indicator"
            />

            {/* Play Icon */}
            <IconButton
              bg={bgColor}
              aria-label="Play Video"
              icon={<IoPlayCircleOutline size="30px" />}
              opacity={0.8}
              variant="ghost"
              position="absolute"
              bottom="2"
              right="2"
              isRound
              size="md"
            />
          </Box>

          {/* Details Section */}
          <Box p={2} bg={bgColor}>
            <Flex justify="space-between" align="center">
              {/* Text Container */}
              <Box>
                <Text fontWeight="bold" fontSize="14px" color={textColor}>
                  {camera.name}
                </Text>

                <Text fontSize="12px" color={textColor} opacity={1}>
                  Snapshot: {timestamp ? getTimeAgo(camera.timestamp) : "N/A"}
                </Text>
              </Box>

              {/* Menu for More Options */}
              <Menu>
                <MenuButton
                  as={IconButton}
                  aria-label="More options"
                  icon={<BsThreeDotsVertical />}
                  color={secondaryTextColor}
                  variant="unstyled"
                  size="md"
                  fontSize={"xl"}
                  mr={"-10px"}
                />
                <MenuItemModal
                  openSettingsModal={openSettingsModal}
                  camera={camera}
                  page={page}
                  setWiFiModalOpen={setWiFiModalOpen}
                  openModal={openModal}
                  openShareModal={openShareModal}
                  openShareAccessModal={openShareAccessModal}
                  openRemoveSharedCameraModal={openRemoveSharedCameraModal}
                  openRemoveCamera={openRemoveCamera}
                />
              </Menu>
            </Flex>
          </Box>
        </Box>
      )}
      <WifiModal
        isWiFiModalOpen={isWiFiModalOpen}
        setWiFiModalOpen={setWiFiModalOpen}
        selectedDeviceId={camera.deviceId}
      />
    </>
  );
}

export default CameraCard;
