// MobileGridView.js
import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  GridItem,
  Text,
  IconButton,
  useColorModeValue,
} from "@chakra-ui/react";
import { getMultipleCameras } from "../actions/cameraActions";
import Player from "../components/Player";
import NoCameraFound from "../components/NoCameraFound";
import { ScreenOrientation } from "@capacitor/screen-orientation";
import { ArrowBackIcon } from "@chakra-ui/icons";
import { useNavigate } from "react-router-dom";

function MobileGridView({ cameras: initialCameras = [], onExit, forwardedRef }) {
  const [cameras, setCameras] = useState(initialCameras);
  const [isLoading, setIsLoading] = useState(initialCameras.length === 0);
  const navigate = useNavigate();

  // Theme colors
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const textColor = useColorModeValue("custom.lightModeText", "custom.darkModeText");

  // Orientation lock
  useEffect(() => {
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lock({ orientation: "landscape" });
      } catch (err) {
        console.warn("Orientation lock failed:", err);
      }
    };
    lockOrientation();

    return () => {
      try {
        ScreenOrientation.unlock();
      } catch (err) {
        console.warn("Orientation unlock failed:", err);
      }
    };
  }, []);

  // Fetch cameras if not provided
  useEffect(() => {
    if (initialCameras.length === 0) {
      const fetchCameras = async () => {
        try {
          setIsLoading(true);
          const response = await getMultipleCameras(1, 4);
          setCameras(response?.data?.data || []);
        } catch (error) {
          console.error("Error fetching cameras:", error?.response || error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchCameras();
    }
  }, [initialCameras]);

  // Handle exit fullscreen when back button is pressed
 
  const handleExit = async () => {
    try {
      // Exit fullscreen if active
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch((err) =>
          console.warn("Exit fullscreen failed:", err)
        );
      }

      // 🔹 Force portrait orientation on exit
      await ScreenOrientation.lock({ orientation: "portrait" }).catch((err) =>
        console.warn("Portrait lock failed:", err)
      );

      onExit?.();
      navigate("/multiscreen");
    } catch (err) {
      console.warn("Error on exit:", err);
    }
  };


  return (
    <Box
      ref={forwardedRef} // forward ref for fullscreen
      position="fixed"
      inset={0}
      w="100vw"
      h="100vh"
      bg={bgColor}
    >
      {/* 🔹 Exit Button (top-left corner) */}
      {onExit && (
        <IconButton
          icon={<ArrowBackIcon />}
          position="absolute"
          bottom="2"
          right="2"
          zIndex="1000"
          colorScheme="red"
          onClick={handleExit}
          aria-label="Exit Fullscreen"
        />
      )}

      {isLoading ? (
        <Text color={textColor} textAlign="center" mt={4}>
          Loading cameras...
        </Text>
      ) : cameras.length > 0 ? (
        <Grid
          templateColumns="repeat(2, 1fr)"
          templateRows="repeat(2, 1fr)"
          gap={1}
          h="100%"
          w="100%"
        >
          {cameras.map((camera) => (
            <GridItem key={camera.deviceId} borderRadius="md" overflow="hidden" bg="black">
              {camera.status === "online" ? (
                <Player
                  device={camera}
                  initialPlayUrl={
                    camera?.plan?.startsWith("LIVE")
                      ? `https://${camera?.deviceId}.${camera?.p2purl}/flv/live_ch0_0.flv?verify=${camera?.token}`
                      : `wss://${camera?.mediaUrl}/jessica/DVR/RTSP-${camera?.deviceId}.flv`
                  }
                  width="100%"
                  height="100%"
                  isNotMute={false}
                  showControls={false}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <Text color="red.400" textAlign="center" mt={4}>
                  Camera NOT FOUND
                </Text>
              )}
            </GridItem>
          ))}
        </Grid>
      ) : (
        <NoCameraFound
          title="No Cameras Available"
          description="Please check your camera connections."
        />
      )}
    </Box>
  );
}

export default React.forwardRef((props, ref) => (
  <MobileGridView {...props} forwardedRef={ref} />
));
