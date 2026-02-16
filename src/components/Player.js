import React, { useEffect, useRef, useState } from "react";
import JessibucaPlayer from "react-jessibuca";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Image,
  Button,
  ModalFooter,
  useDisclosure,
  Box,
  Flex,
  Skeleton,
  Tooltip,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";

import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";

// import styles from "./Dashboard.module.css";
import axios from "axios";
import PlayerControls from "./PlayerControls";
// import Controls from "../../pages/Dashboard/DeviceView/Controls";
import ImageMask from "./ImageMask";
import { useLocation } from "react-router-dom";
import CameraPTZ from "./CameraPTZ";
import { FaCircle } from "react-icons/fa";
import usePlayerLoader from "./usePlayerLoader";
const Player = ({
  device,
  initialPlayUrl,
  className,
  style,
  showControls,
  width,
  height,
  isNotMute,
  status,
  isPTZ,
  cameraStatus,
  pageType,
  sdData,
  isAlertPlayback = false,
  liveUrl = null,
  onGoLive = null,
}) => {
  // console.log("initial", initialPlayUrl);

  // console.log("isPTZZZZZ", isPTZ);
  const goliveUrl = liveUrl || initialPlayUrl;
  const [isPlayBack, setIsPlayBack] = useState(isAlertPlayback);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [playUrl, setPlayUrl] = useState(initialPlayUrl);
  const jessibucaRef = useRef(null);
  const containerRef = useRef(null);
  const playerRef = useRef(null); // For JessibucaPlayer reference
  const jessibucaContainerRef = useRef(null); // for JessibucaPro div
  const ptzHandlerRef = useRef(null); // Store PTZ handler for cleanup
  const [error, setError] = useState(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectDelayRef = useRef(1000);
  const isReconnectingRef = useRef(false); // Track if reconnection is in progress
  const reconnectDisabledRef = useRef(false); // Track if reconnection is disabled (max attempts reached)
  const lastReconnectCallRef = useRef(0); // Track last reconnect call time for debouncing
  const reconnectDebounceTimeoutRef = useRef(null); // Debounce timeout
  const isConnectedRef = useRef(false); // Track if player is actually connected
  const connectionCheckTimeoutRef = useRef(null); // Timeout to verify connection after play
  const showOperateBtns = true;
  const forceNoOffscreen = false;
  const { isOpen, onOpen, onClose } = useDisclosure(); // Initialize useDisclosure to manage modal state
  const [screenshotUrl, setScreenshotUrl] = useState(null); // State to hold the screenshot URL
  const [isModalOpen, setIsModalOpen] = useState(false); // State to control modal visibility
  const [showCameraPTZ, setShowCameraPTZ] = useState(false);
  const location = useLocation();
  // const [zoomIndex, setZoomIndex] = useState(0);
  const [volume, setVolume] = useState(isNotMute ? 50 : 0); // Initial volume (50%)
  const [isMuted, setIsMuted] = useState(!isNotMute);
  const [isLoading, setIsLoading] = useState(true);

  const isJessibucaLoaded = usePlayerLoader();

  // all the  4 state are use for Zooming Functionailiy
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  // Pinch-to-zoom states
  const [isPinching, setIsPinching] = useState(false);
  const [initialDistance, setInitialDistance] = useState(0);
  const [initialZoom, setInitialZoom] = useState(1);
  // end of Zoom state
  useEffect(() => {
    // Update playUrl when initialPlayUrl changes
    if (initialPlayUrl) {
      setPlayUrl(initialPlayUrl);
    }
  }, [initialPlayUrl]);

  // useEffect(() => {
  //   // Initialize Jessibuca player on mount if URL contains "hdl"
  //   if (playUrl && playUrl.includes("hdl")) {
  //     create();
  //   }

  //   // Cleanup Jessibuca instance on unmount
  //   return () => {
  //     destroy();
  //   };
  // }, []);

  // Update isPlayBack when isAlertPlayback prop changes
  useEffect(() => {
    setIsPlayBack(isAlertPlayback);
  }, [isAlertPlayback]);

  useEffect(() => {
    // Logic to handle tab change
    return () => {
      // console.log("Tab changed");
      destroy(); // Cleanup player when the component unmounts or tab changes
    };
  }, [location.pathname]); // Runs whenever the location changes

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Clear all timeouts
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (reconnectDebounceTimeoutRef.current) {
        clearTimeout(reconnectDebounceTimeoutRef.current);
        reconnectDebounceTimeoutRef.current = null;
      }
      if (connectionCheckTimeoutRef.current) {
        clearTimeout(connectionCheckTimeoutRef.current);
        connectionCheckTimeoutRef.current = null;
      }
      // Reset reconnection state
      reconnectAttemptsRef.current = 0;
      reconnectDelayRef.current = 1000;
      reconnectDisabledRef.current = false;
      isReconnectingRef.current = false;
      lastReconnectCallRef.current = 0;
      isConnectedRef.current = false;
      destroy();
      // Cleanup screenshot URL if exists
      if (screenshotUrl) {
        URL.revokeObjectURL(screenshotUrl);
      }
    };
  }, []);

  useEffect(() => {
    if (!isJessibucaLoaded) return;

    const handlePlayUrlChange = async () => {
      // Clear any pending reconnection attempts
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (reconnectDebounceTimeoutRef.current) {
        clearTimeout(reconnectDebounceTimeoutRef.current);
        reconnectDebounceTimeoutRef.current = null;
      }
      if (connectionCheckTimeoutRef.current) {
        clearTimeout(connectionCheckTimeoutRef.current);
        connectionCheckTimeoutRef.current = null;
      }
      // Reset reconnection state when URL changes
      reconnectAttemptsRef.current = 0;
      reconnectDelayRef.current = 1000;
      reconnectDisabledRef.current = false;
      isReconnectingRef.current = false;
      lastReconnectCallRef.current = 0;
      isConnectedRef.current = false;

      if (jessibucaRef.current) {
        await destroy();
      }

      if (playUrl) {
        if (playUrl.includes("smedia") || playUrl.includes("hdl") || playUrl.includes("jessica")) {
          create(); // ✅ Only called after JessibucaPro is loaded
          play();
        } else {
          setIsPlaying(true);
          isConnectedRef.current = true;
        }
      }
    };

    handlePlayUrlChange();
  }, [playUrl, isJessibucaLoaded]);

  // Auto-reconnect handler with debouncing and connection state tracking
  const handleAutoReconnect = () => {
    // Don't reconnect if already disabled, already reconnecting, or if we're connected
    if (reconnectDisabledRef.current || isReconnectingRef.current || isConnectedRef.current) {
      return;
    }

    // Debounce: Prevent multiple simultaneous calls (critical for Firefox/Edge)
    const now = Date.now();
    const timeSinceLastCall = now - lastReconnectCallRef.current;
    const debounceDelay = 500; // 500ms debounce

    if (timeSinceLastCall < debounceDelay) {
      // Clear existing debounce timeout
      if (reconnectDebounceTimeoutRef.current) {
        clearTimeout(reconnectDebounceTimeoutRef.current);
      }
      // Schedule reconnect after debounce period
      reconnectDebounceTimeoutRef.current = setTimeout(() => {
        reconnectDebounceTimeoutRef.current = null;
        handleAutoReconnect();
      }, debounceDelay - timeSinceLastCall);
      return;
    }

    lastReconnectCallRef.current = now;

    // Check if we've exceeded max attempts BEFORE incrementing
    if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
      console.error("Max reconnection attempts reached. Stopping reconnection attempts.");
      setError("Connection lost after multiple attempts. Please refresh the page.");
      reconnectDisabledRef.current = true; // Disable further reconnection attempts
      return;
    }

    // Clear any existing reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    reconnectAttemptsRef.current += 1;
    const delay = reconnectDelayRef.current;
    isReconnectingRef.current = true;

  //  console.log(`Auto-reconnecting... Attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts} in ${delay}ms`);

    reconnectTimeoutRef.current = setTimeout(async () => {
      if (!playUrl || reconnectDisabledRef.current || isConnectedRef.current) {
        isReconnectingRef.current = false;
        return;
      }

      try {
        // Destroy existing player
        if (jessibucaRef.current) {
          await destroy();
          // Small delay to ensure cleanup completes (important for Firefox/Edge)
          await new Promise(resolve => setTimeout(resolve, 150));
        }

        // Verify container exists
        const container = jessibucaContainerRef.current;
        if (!container || !(container instanceof HTMLElement)) {
          console.error("Container not available for reconnection");
          isReconnectingRef.current = false;
          return;
        }

        // Recreate and play
        if (playUrl.includes("smedia") || playUrl.includes("hdl") || playUrl.includes("jessica")) {
          create();
          
          // Small delay before playing to ensure player is ready (cross-browser)
          await new Promise(resolve => setTimeout(resolve, 200));
          
          play();
          
          // Don't mark as connected yet - wait for play/load events
          // Verify connection is actually working after play
          if (connectionCheckTimeoutRef.current) {
            clearTimeout(connectionCheckTimeoutRef.current);
          }
          connectionCheckTimeoutRef.current = setTimeout(() => {
            // If still connected after 3 seconds (confirmed by play/load events), consider it successful
            if (isConnectedRef.current) {
              // Reset attempts and state on successful reconnection
              reconnectAttemptsRef.current = 0;
              reconnectDelayRef.current = 1000;
              reconnectDisabledRef.current = false;
              isReconnectingRef.current = false;
              setError(null);
            //  console.log("Reconnection successful!");
            } else {
              // Connection failed, mark for retry
              isReconnectingRef.current = false;
              console.warn("Connection verification failed, will retry");
              // Trigger another reconnect attempt if not at max
              if (reconnectAttemptsRef.current < maxReconnectAttempts) {
                handleAutoReconnect();
              }
            }
          }, 3000);
        }
      } catch (error) {
        console.error("Reconnection failed:", error);
        isReconnectingRef.current = false;
        isConnectedRef.current = false;
        
        // Check if we've reached max attempts
        if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
          console.error("Max reconnection attempts reached. Stopping reconnection attempts.");
          setError("Connection lost after multiple attempts. Please refresh the page.");
          reconnectDisabledRef.current = true;
          return; // Don't retry again
        }
        
        // Exponential backoff with jitter
        const baseDelay = reconnectDelayRef.current;
        const jitter = Math.random() * 0.2 * baseDelay; // 20% jitter
        reconnectDelayRef.current = Math.min((baseDelay * 2) + jitter, 10000);
        
        // Retry only if we haven't exceeded max attempts
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          handleAutoReconnect();
        }
      }
    }, delay);
  };

  const create = () => {
    const container = jessibucaContainerRef.current;
    if (!container || !(container instanceof HTMLElement)) {
      console.error("Invalid container reference");
      return;
    }

    // Destroy existing instance if it exists (prevent memory leaks)
    if (jessibucaRef.current) {
      try {
        if (ptzHandlerRef.current && jessibucaRef.current.off) {
          jessibucaRef.current.off("ptz", ptzHandlerRef.current);
        }
        jessibucaRef.current.destroy();
      } catch (e) {
        console.error("Error destroying existing player:", e);
      }
      jessibucaRef.current = null;
    }

    jessibucaRef.current = new window.JessibucaPro({
      container,
      decoder: "/js/decoder-pro.js",
      useMSE: true,
      videoBuffer: 0.2, // Buffer length
      isResize: false,
      text: "ArcisAI",
      loadingText: "Loading",
      background: device.lastImage ? device.lastImage : "/images/icon2.png",
      backgroundLoadingShow: true,
      debug: false,
      debugLevel: "debug",

      // zooming: true,
      // showBandwidth: showControls, // Show bandwidth
      operateBtns: {
        //   ptz: showControls,
        //   fullscreen: showControls,
        //   screenshot: showControls,
        //   play: showControls,
        //   audio: showControls,
        //   record: showControls,
        // zoom:true,
      },
      forceNoOffscreen: forceNoOffscreen,
      isNotMute: isNotMute,
    });

    if (jessibucaRef.current.on) {
      // Store handler reference for cleanup
      ptzHandlerRef.current = (arrow) => {
        // console.log(device.deviceid)
        const ptzParams = {
          "-step": 0,
          "-act": arrow,
          "-speed": 3,
          "-presetNUM": 1,
          deviceId: `${device.deviceId}.torqueverse.dev`, // Replace with actual deviceId
        };
        const authHeader = "Basic " + btoa(`admin:`);
        axios.post(
          "https://adiance-portal-backend-7d9tj.ondigitalocean.app/p2p/ptz",
          ptzParams,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: authHeader,
            },
          }
        ).catch((err) => console.error("PTZ error:", err));
        //   console.log('PTZ Status:', response.data);
        // console.log('ptz', arrow);
      };
      jessibucaRef.current.on("ptz", ptzHandlerRef.current);

      // Listen for successful connection/playback start
      jessibucaRef.current.on("load", () => {
        // .lconsoleog("Jessibuca player loaded");
        isConnectedRef.current = true;
      });

      jessibucaRef.current.on("play", () => {
      //  console.log("Jessibuca player started playing");
        isConnectedRef.current = true;
        setIsPlaying(true);
      });

      // Listen for error events and auto-reconnect
      jessibucaRef.current.on("error", (errorData) => {
        console.error("Jessibuca player error:", errorData);
        isConnectedRef.current = false;
        setIsPlaying(false);
        // Auto-reconnect on error
        handleAutoReconnect();
      });

      // Listen for stream end events
      jessibucaRef.current.on("streamEnd", () => {
      //  console.log("Stream ended, auto-reconnecting...");
        isConnectedRef.current = false;
        setIsPlaying(false);
        handleAutoReconnect();
      });

      // Listen for showTipMessage (error message display) - auto-reconnect on critical errors only
      // Filter out non-critical messages to prevent unnecessary reconnections
      jessibucaRef.current.on("showTipMessage", (message) => {
        console.warn("Jessibuca showTipMessage:", message);
        
        // Extract message string (handle different formats across browsers)
        let messageStr = '';
        if (typeof message === 'string') {
          messageStr = message.toLowerCase();
        } else if (message && typeof message === 'object') {
          messageStr = (message.message || message.text || message.toString() || '').toLowerCase();
        }

        // Filter out non-critical messages that shouldn't trigger reconnect
        const nonCriticalMessages = [
          'loading',
          'buffering',
          'connecting',
          'initializing',
          'preparing',
          'ready'
        ];
        
        const isNonCritical = nonCriticalMessages.some(nonCritical => 
          messageStr.includes(nonCritical)
        );

        // Only reconnect on actual errors, not status messages
        if (!isNonCritical && messageStr.length > 0) {
          // Check for actual error keywords
          const errorKeywords = ['error', 'failed', 'disconnect', 'timeout', 'network', 'connection lost'];
          const isError = errorKeywords.some(keyword => messageStr.includes(keyword));
          
          if (isError) {
            console.warn("Critical error detected, triggering reconnect");
            isConnectedRef.current = false;
            setIsPlaying(false);
            handleAutoReconnect();
          }
        }
      });

      // Listen for playFailedAndPaused event (when play fails and pauses)
      jessibucaRef.current.on("playFailedAndPaused", () => {
        console.warn("Jessibuca playFailedAndPaused - auto-reconnecting...");
        isConnectedRef.current = false;
        setIsPlaying(false);
        handleAutoReconnect();
      });

      // Listen for websocket errors
      jessibucaRef.current.on("websocketError", (errorData) => {
        console.error("Jessibuca websocketError:", errorData);
        isConnectedRef.current = false;
        setIsPlaying(false);
        handleAutoReconnect();
      });

      // Listen for websocket close (improved cross-browser handling)
      jessibucaRef.current.on("websocketClose", (closeData) => {
        console.warn("Jessibuca websocketClose:", closeData);
        
        // Handle different close code formats across browsers (Firefox/Edge may differ)
        let closeCode = null;
        if (closeData) {
          if (typeof closeData === 'number') {
            closeCode = closeData;
          } else if (closeData.code !== undefined) {
            closeCode = closeData.code;
          } else if (closeData.closeCode !== undefined) {
            closeCode = closeData.closeCode;
          }
        }

        // WebSocket close codes:
        // 1000 = Normal Closure (don't reconnect)
        // 1001 = Going Away (reconnect)
        // 1002 = Protocol Error (reconnect)
        // 1003 = Unsupported Data (reconnect)
        // 1006 = Abnormal Closure (reconnect) - common in Firefox/Edge
        // 1011 = Internal Error (reconnect)
        // 1012 = Service Restart (reconnect)
        // 1015 = TLS Handshake (reconnect)
        const shouldReconnect = closeCode === null || 
                               (closeCode !== 1000 && closeCode >= 1001);

        if (shouldReconnect) {
          isConnectedRef.current = false;
          setIsPlaying(false);
          handleAutoReconnect();
        }
      });
    } else {
      console.warn(
        "JessibucaPro does not support event listeners in this way."
      );
    }
  };

  const play = () => {
    try {
      if (jessibucaRef.current && playUrl) {
        // Play the new video URL
        jessibucaRef.current.play(playUrl);
        setIsPlaying(true);
        // Mark as attempting connection (will be confirmed by play event)
        isConnectedRef.current = false;
      } else if (containerRef.current) {
        const playPromise = containerRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
              isConnectedRef.current = true;
            })
            .catch((error) => {
              console.error("Video play error:", error);
              setIsPlaying(false);
              isConnectedRef.current = false;
            });
        } else {
          // Fallback for older browsers
          setIsPlaying(true);
          isConnectedRef.current = true;
        }
      }
    } catch (error) {
      console.error("Play function error:", error);
      setIsPlaying(false);
      isConnectedRef.current = false;
    }
  };

  const pause = () => {
    if (jessibucaRef.current) {
      jessibucaRef.current.pause();
      setIsPlaying(false);
    } else {
      containerRef.current.pause();
      setIsPlaying(false);
    }
  };

  const destroy = async () => {
    // Clear any pending reconnection attempts
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (reconnectDebounceTimeoutRef.current) {
      clearTimeout(reconnectDebounceTimeoutRef.current);
      reconnectDebounceTimeoutRef.current = null;
    }
    if (connectionCheckTimeoutRef.current) {
      clearTimeout(connectionCheckTimeoutRef.current);
      connectionCheckTimeoutRef.current = null;
    }

    // Mark as disconnected
    isConnectedRef.current = false;

    if (jessibucaRef.current) {
      try {
        // Remove event listeners before destroying
        if (ptzHandlerRef.current && jessibucaRef.current.off) {
          jessibucaRef.current.off("ptz", ptzHandlerRef.current);
        }
        if (jessibucaRef.current.off) {
          jessibucaRef.current.off("load");
          jessibucaRef.current.off("play");
          jessibucaRef.current.off("error");
          jessibucaRef.current.off("streamEnd");
          jessibucaRef.current.off("showTipMessage");
          jessibucaRef.current.off("playFailedAndPaused");
          jessibucaRef.current.off("websocketError");
          jessibucaRef.current.off("websocketClose");
        }
        await jessibucaRef.current.destroy(); // Properly destroy the instance
      } catch (error) {
        console.error("Error destroying player:", error);
      } finally {
        jessibucaRef.current = null; // Clear the reference
        ptzHandlerRef.current = null;
        setIsPlaying(false);
      }
    }

    // Cleanup video element
    // if (containerRef.current instanceof HTMLVideoElement) {
    //   containerRef.current.pause();
    //   containerRef.current.src = "";
    //   containerRef.current.load();
    // }
  };

  const handleFullscreen = async () => {
    try {
      if (jessibucaRef.current) {
        // Assuming setFullscreen does not return a promise
        jessibucaRef.current.setFullscreen(true);
      } else if (containerRef.current && playUrl.includes("record")) {
        // Ensure controls are hidden in fullscreen mode

        // containerRef.current.controls = false;
        // containerRef.current.style.pointerEvents = "auto"; // Prevents unwanted interactions
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen(); // full screen for record || <video tag>
        }
      } else {
        containerRef.current.setFullscreen(true); //handle fullscreen for Jessibuca
      }
    } catch (error) {
      setError("Fullscreen failed: " + error.message);
    }
  };

  const stopRecordingAndGetBlob = async () => {
    if (
      containerRef.current &&
      containerRef.current.player &&
      containerRef.current.player.recorder
    ) {
      const internalRecorder = containerRef.current.player.recorder.recorder;

      if (internalRecorder) {
        internalRecorder.stopRecording(async () => {
          const originalBlob = internalRecorder.getBlob();

          // Force the Blob to lose its original MIME by reading the raw buffer
          const buffer = await originalBlob.arrayBuffer();

          // Rewrap the raw data with the new MIME type
          const forcedBlob = new Blob([buffer], {
            type: "application/octet-stream",
          });

          // console.log("Forced Blob:", forcedBlob);

          handleRecordingSave(forcedBlob, "recording");

          containerRef.current.player.recording = false;
          setIsRecording(false);
        });
      }
    }
  };

  const handleRecording = async () => {
    try {
      if (jessibucaRef.current) {
        if (isRecording) {
          const fileBlob = await jessibucaRef.current.stopRecordAndSave("blob");
          // console.log("File Blob:", fileBlob);
          setIsRecording(false);
          await handleRecordingSave(fileBlob, "recording");
        } else {
          await jessibucaRef.current.startRecord();
          setIsRecording(true);
        }
      } else {
        if (isRecording) {
          // const fileBlob = await containerRef.current.stopRecordAndSave();
          stopRecordingAndGetBlob();
          // console.log("File Blob:", fileBlob);
          // setIsRecording(false);
          // await handleRecordingSave(fileBlob, "recording");
        } else {
          const fileName = `${new Date().toISOString().replace(/[:.-]/g, "")}`;
          setIsRecording(true);
          await containerRef.current.startRecord(fileName, "mp4");
        }
      }
    } catch (error) {
      console.error("Recording failed:", error.message);
      setError("Recording failed: " + error.message);
    }
  };

  const handleRecordingSave = async (blob, prefix = "recording") => {
    const fileName = `${prefix}_${Date.now()}.mp4`;

    if (Capacitor.isNativePlatform()) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result.split(",")[1];
        try {
          await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Documents, // You can change to Directory.External or others if needed
          });
          // console.log("✅ Video saved to device storage");
          alert("Recording saved successfully.");
        } catch (err) {
          console.error("❌ Error saving recording:", err);
          alert("Failed to save recording.");
        }
      };
      reader.readAsDataURL(blob);
    } else {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  // // Zoom In
  // const zoomIn = () => {
  //   if (jessibucaRef.current) {
  //   //  console.log("Zooming In...");
  //     try {
  //       // Check if the zoom method exists
  //       if (jessibucaRef.current.expandZoom) {
  //         jessibucaRef.current.player.zooming = true;

  //         jessibucaRef.current.expandZoom();
  //         setZoomIndex(zoomIndex + 1);
  //       } else {
  //         console.error("expandZoom method not found.");
  //       }
  //     } catch (error) {
  //       console.error("Zoom In failed:", error);
  //     }
  //   } else {
  //     console.warn("Player is not initialized");
  //   }
  // };

  // // Zoom Out
  // const zoomOut = () => {
  //   if (jessibucaRef.current) {
  //   //  console.log("Zooming Out...");
  //     try {
  //       // Check if the zoom method exists
  //       if (jessibucaRef.current.narrowZoom) {
  //         setZoomIndex(zoomIndex - 1);
  //         jessibucaRef.current.narrowZoom();
  //       } else {
  //         console.error("narrowZoom method not found.");
  //       }
  //     } catch (error) {
  //       console.error("Zoom Out failed:", error);
  //     }
  //   } else {
  //     console.warn("Player is not initialized");
  //   }
  // };

  // useEffect(() => {
  //   if (zoomIndex === 1) {
  //     jessibucaRef.current.player.zooming = false;
  //   }
  // }, [zoomIndex]);

  // const handleScreenshot = async () => {
  //   try {
  //     if (jessibucaRef.current) {
  //       const file = await jessibucaRef.current.screenshot("test", "blob");
  //       const url = URL.createObjectURL(file);
  //       const link = document.createElement("a");
  //       link.href = url;
  //       link.download = "screenshot.png"; // Set desired filename
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);
  //       URL.revokeObjectURL(url);
  //     } else if (containerRef.current && playUrl.includes("record")) {
  //       const video = containerRef.current;
  //       if (!video) return;

  //       // Create a temporary canvas
  //       const canvas = document.createElement("canvas");
  //       canvas.width = video.videoWidth;
  //       canvas.height = video.videoHeight;
  //       const ctx = canvas.getContext("2d");

  //       // Draw the video frame on the canvas
  //       ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  //       // Convert canvas to image and trigger download
  //       const imageUrl = canvas.toDataURL("image/png");
  //       const link = document.createElement("a");
  //       link.href = imageUrl;
  //       link.download = "snapshot.png";
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);
  //     } else {
  //       const file = await containerRef.current.screenshot("test", "blob"); // screenShot for Jessibuca
  //       const url = URL.createObjectURL(file);
  //       const link = document.createElement("a");
  //       link.href = url;
  //       link.download = "screenshot.png"; // Set desired filename
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);
  //       URL.revokeObjectURL(url);
  //     }
  //   } catch (error) {
  //     console.error("Screenshot failed:", error.message);
  //     setError("Screenshot failed: " + error.message);
  //   }
  // };

  const handleScreenshot = async () => {
    try {
      let blob = null;

      if (jessibucaRef.current) {
        blob = await jessibucaRef.current.screenshot("test", "blob");
      } else if (containerRef.current && playUrl.includes("record")) {
        const video = containerRef.current;
        if (!video) return;

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/png");

        if (Capacitor.isNativePlatform()) {
          const base64Data = dataUrl.split(",")[1];
          const fileName = `snapshot_${Date.now()}.png`;
          await saveToFilesystem(fileName, base64Data);
          return;
        } else {
          const link = document.createElement("a");
          link.href = dataUrl;
          link.download = "snapshot.png";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          return;
        }
      } else if (containerRef.current?.screenshot) {
        blob = await containerRef.current.screenshot("test", "blob");
      }

      if (blob) {
        const fileName = `screenshot_${Date.now()}.png`;

        if (Capacitor.isNativePlatform()) {
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64Data = reader.result.split(",")[1];
            await saveToFilesystem(fileName, base64Data);
          };
          reader.readAsDataURL(blob);
        } else {
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }
    } catch (error) {
      console.error("Screenshot failed:", error.message);
      setError("Screenshot failed: " + error.message);
    }
  };

  const saveToFilesystem = async (fileName, base64Data) => {
    try {
      await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Documents, // Use Directory.Downloads on Android 13+ if targeting scoped storage
      });

      // console.log("✅ File saved successfully!");
      alert("Image downloaded successfully.");
    } catch (err) {
      console.error("❌ Error saving file:", err);
      alert("Failed to save image.");
    }
  };

  // const handleSegmentation = () => {
  //   try {
  //     if (jessibucaRef.current) {
  //       const file = jessibucaRef.current.screenshot('test', 'blob');
  //       const url = URL.createObjectURL(file);
  //       const link = document.createElement('a');
  //       link.href = url;
  //       link.download = 'screenshot.png'; // Set desired filename
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);
  //       URL.revokeObjectURL(url);
  //     } else {
  //       console.warn('Player is not initialized');
  //     }
  //   } catch (error) {
  //     console.error('Screenshot failed:', error.message);
  //     setError('Screenshot failed: ' + error.message);
  //   }
  // }

  const handleSegmentation = () => {
    try {
      if (jessibucaRef.current) {
        const file = jessibucaRef.current.screenshot("test", "blob"); // Capture the screenshot as a Blob
        const url = URL.createObjectURL(file); // Create a URL for the Blob
        // console.log(" screenshot url :: ", url);
        setScreenshotUrl(url); // Set the screenshot URL in state
        setIsModalOpen(true); // Open the modal
        onOpen();
      } else {
        console.warn("Player is not initialized");
      }
    } catch (error) {
      console.error("Screenshot failed:", error.message);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false); // Close the modal
    if (screenshotUrl) {
      URL.revokeObjectURL(screenshotUrl); // Cleanup the object URL
      setScreenshotUrl(null); // Clear the screenshot URL from state
    }
  };

  const handleSend = () => {
    // Your send logic here
    // console.log("Image sent:", screenshotUrl);
    closeModal(); // Optionally close the modal after sending
  };

  const handleUrlChange = (newUrl) => {
    setShowCameraPTZ(false);
    setIsPlayBack(true);
    setPlayUrl(newUrl); // Update the playUrl dynamically
  };

  const toggleCameraPTZ = () => {
    setShowCameraPTZ((prevState) => !prevState);
  };

  const handleVolumeChange = (val) => {
    setVolume(val); // Update state for UI slider
    if (jessibucaRef.current) {
      // (for jessibucaPro)
      const normalizedVolume = val / 100; // Jessibuca expects volume in range 0-1
      jessibucaRef.current.player.volume = normalizedVolume; // Set volume directly on the player
      if (normalizedVolume === 0) setIsMuted(true);
      else setIsMuted(false);
    } else if (containerRef.current instanceof HTMLVideoElement) {
      //(for <video> tag)
      const normalizedVolume = val / 100; // Jessibuca expects volume in range 0-1
      containerRef.current.volume = normalizedVolume; // Set volume directly on the player
      if (normalizedVolume === 0) setIsMuted(true);
      else setIsMuted(false);
    } else {
      // (for jessibuca)
      const normalizedVolume = val / 100; // Jessibuca expects volume in range 0-1
      containerRef.current.player.volume = normalizedVolume; // Set volume directly on the player
      if (normalizedVolume === 0) setIsMuted(true);
      else setIsMuted(false);
    }
  };

  const toggleMute = () => {
    if (jessibucaRef.current) {
      // (for jessibucaPro)
      if (isMuted) {
        jessibucaRef.current.player.volume = volume / 100; // Restore previous volume
      } else {
        jessibucaRef.current.player.volume = 0; // Mute the player
      }
      setIsMuted(!isMuted); // Toggle mute state
    } else if (containerRef.current instanceof HTMLVideoElement) {
      //(for <video> tag)
      if (isMuted) {
        containerRef.current.volume = volume / 100; // Restore previous volume
      } else {
        containerRef.current.volume = 0; // Mute the player
      }
      setIsMuted(!isMuted); // Toggle mute state
    } else {
      // for Jessibuca
      if (isMuted) {
        containerRef.current.player.volume = volume / 100; // Restore previous volume
      } else {
        containerRef.current.player.volume = 0; // Mute the player
      }
      setIsMuted(!isMuted); // Toggle mute state
    }
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      pause(); // Pause the player
    } else {
      await destroy(); // Destroy the current player instance
      create(); // Recreate the player container
      play(); // Start playing the video
    }
  };
  const handleGoLive = async () => {
    if (isPlayBack) {
      containerRef.current = null;
    //  console.log("Switching to Go Live...");
      setIsPlayBack(false);
      await destroy(); // Cleanup previous player
      await create(); // Setup new player
      setPlayUrl(goliveUrl);
      play(); // Start playback safely
      // Call the onGoLive callback if provided
      if (onGoLive) {
        onGoLive();
      }
    }
  };

  // all the functions for zoom Start
  // Function to get event position (mouse or touch)
  const getEventPosition = (e) => {
    if (e.touches) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
  };

  // Helper function to calculate distance between two touch points
  const getDistance = (touch1, touch2) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Helper function to get center point between two touches
  const getCenter = (touch1, touch2) => {
    return {
      x: (touch1.clientX + touch2.clientX) / 2,
      y: (touch1.clientY + touch2.clientY) / 2,
    };
  };

  const handleDragStart = (e) => {
    e.preventDefault();
    if (e.touches && e.touches.length === 2) {
      // two finger-start pinch gesture
      setIsPinching(true);
      setIsDragging(false);
      const distance = getDistance(e.touches[0], e.touches[1]);
      setInitialDistance(distance);
      setInitialZoom(zoom);
    } else if (e.touches && e.touches.length === 1) {
      if (zoom > 1) {
        e.preventDefault(); // Prevent unintended scrolling on mobile
        setIsDragging(true);
        const { x, y } = getEventPosition(e);
        setStartPos({ x: x - position.x, y: y - position.y });
      }
    }
  };

  const handleDragEnd = (e) => {
    if (e.touches && e.touches.length === 1 && isPinching) {
      // One finger remaining after pinch - switch to drag mode
      setIsPinching(false);
      if (zoom > 1) {
        setIsDragging(true);
        const { x, y } = getEventPosition(e);
        setStartPos({ x: x - position.x, y: y - position.y });
      }
    } else if (e.touches && e.touches.length === 0) {
      // No fingers - end all gestures
      setIsDragging(false);
      setIsPinching(false);
    }
  };

  const handleDragMove = (e) => {
    if (!e.touches) return;
    if (e.touches.length === 2 && isPinching) {
      // Two fingers - handle pinch gesture
      e.preventDefault();
      const currentDistance = getDistance(e.touches[0], e.touches[1]);
      const scale = currentDistance / initialDistance;
      const newZoom = Math.min(Math.max(initialZoom * scale, 1), 5);
      setZoom(newZoom);

      // Reset position when zoom reaches 1
      if (newZoom === 1) {
        setPosition({ x: 0, y: 0 });
      }
    } else if (e.touches.length === 1 && isDragging && zoom > 1) {
      // single finger - handle drag gesture
      const { x, y } = getEventPosition(e);
      setPosition({
        x: x - startPos.x,
        y: y - startPos.y,
      });
    }
  };
  const handleMouseDown = (e) => {
    if (zoom > 1) {
      setIsDragging(true);
      setStartPos({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e) => {
    if (!isDragging || zoom === 1) return;

    setPosition({
      x: e.clientX - startPos.x,
      y: e.clientY - startPos.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const zoomIn = () => {
    setZoom((prevZoom) => {
      const newZoom = Math.min(prevZoom + 0.3, 5);
      return newZoom;
    });
  };

  const zoomOut = () => {
    setZoom((prevZoom) => {
      const newZoom = Math.max(prevZoom - 0.5, 1);
      if (newZoom === 1) {
        setPosition({ x: 0, y: 0 }); // Reset position when zoom is 1
      }
      return newZoom;
    });
  };

  // function for zoom end
  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false); // Simulate data is fetched
    }, 2000); // Adjust timing as needed
  }, []);

  const lastTap = useRef(0);

  const handleFullScreenToggle = () => {
    // console.log("Double tap detected");

    // Check if the current element is in fullscreen mode
    if (document.fullscreenElement) {
      document.exitFullscreen().catch((err) => {
        console.error("Error exiting fullscreen:", err);
      });
    }
  };

  const handleTouchEnd = () => {
    const currentTime = new Date().getTime();
    const tapLength = currentTime - lastTap.current;

    if (tapLength < 300 && tapLength > 0) {
      handleFullScreenToggle();
    }

    lastTap.current = currentTime;
  };

  const playerControlsRef = useRef();
  const handleVideoEnd = () => {
    if (playerControlsRef.current?.onVideoEnd) {
      playerControlsRef.current.onVideoEnd();
    }
  };

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  return (
    <>
      {zoom > 1 && (
        <Box
          position="absolute"
          top="10px"
          left="10px"
          zIndex="10"
          bg="rgba(0, 0, 0, 0.6)"
          color="white"
          px={2}
          py={1}
          borderRadius="full"
          fontSize="sm"
        >
          {zoom.toFixed(1)}x
        </Box>
      )}

      {/* {isPinching && (
        <Box
          position="absolute"
          top="10px"
          right="10px"
          zIndex="10"
          bg="rgba(0, 0, 0, 0.6)"
          color="white"
          px={2}
          py={1}
          borderRadius="full"
          fontSize="sm"
        >
          Pinch to Zoom
        </Box>
      )} */}
      {/* live play */}
      {showCameraPTZ && <CameraPTZ deviceId={device.deviceId} overlay={true} />}
      {playUrl && (playUrl.includes("smedia") || playUrl.includes("hdl") || playUrl.includes("jessica")) ? (
        // Render JessibucaPro
        // <Box display="flex" justifyContent="center" className="container-shell">

        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          className="container-shell"
          overflow="hidden"
          position="relative"
          width="100%"
          height="100%"
        >
          <Box
            id="container"
            ref={jessibucaContainerRef}
            className={className}
            style={{
              ...style,
              transform: `scale(${zoom}) translate(${position.x}px, ${position.y}px)`,
              transformOrigin: "center",
              clipPath: "inset(0 0 0 0)", // Ensures content is clipped within the box
              cursor: zoom > 1 ? "grab" : "default", // Ensures content is clipped within the box
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp} // Prevents dragging when cursor leaves
            onDoubleClick={handleFullScreenToggle} // Detect double-click for desktop
            // Touch events (for mobile)
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
            onPointerUp={handleTouchEnd} // Merged double-tap detection with existing logic
          ></Box>
        </Box>
      ) : playUrl && playUrl.includes("record") ? (
        // Cloud Recording
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          className="container-shell"
          overflow="hidden"
          position="relative"
          width="100%"
          height="100%"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp} // Prevents dragging when cursor leaves
          // onDoubleClick={handleFullScreenToggle} // Detect double-click for desktop
          // Touch events (for mobile)
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
        // onPointerUp={handleTouchEnd} // Merged double-tap detection with existing logic
        >
          {isPlayBack && status === "online" && (
            <Box
              position="absolute"
              top="2"
              right="2"
              zIndex="10"
              display="flex"
              gap="2"
            >
              <Tooltip label="Go Live" aria-label="Go Live Tooltip">
                <Button
                  variant="solid"
                  size="xs" // smaller size
                  colorScheme="green"
                  px={2} // reduced horizontal padding
                  py={1} // reduced vertical padding
                  onClick={handleGoLive}
                  display="flex"
                  alignItems="center"
                >
                  <FaCircle size="8px" style={{ marginRight: 4 }} />
                  <Text fontSize="xs" lineHeight="short">
                    Go Live
                  </Text>
                </Button>
              </Tooltip>
            </Box>
          )}

          <video
            style={{
              ...style,
              transform: `scale(${zoom}) translate(${position.x}px, ${position.y}px)`,
              transformOrigin: "center",
              clipPath: "inset(0 0 0 0)", // Ensures content is clipped within the box
              cursor: zoom > 1 ? "grab" : "default", // Ensures content is clipped within the box
              pointerEvents: "auto",
              userSelect: "auto",
              WebkitMediaControls: "display: none !important", // Won't work inline
            }}
            className="video-player"
            autoPlay
            // muted
            crossOrigin="anonymous"
            src={playUrl}
            onEnded={handleVideoEnd}
            onDoubleClick={handleFullScreenToggle}
            onPointerUp={handleTouchEnd}
            ref={containerRef}
          />
        </Box>
      ) : (
        // Render JessibucaPlayer as a fallback for other URLs
        // SD Card Recording
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          className="container-shell"
          overflow="hidden"
          position="relative"
          width="100%"
          height="100%"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp} // Prevents dragging when cursor leaves
          onDoubleClick={handleFullScreenToggle} // Detect double-click for desktop
          // Touch events (for mobile)
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
          onPointerUp={handleTouchEnd}
        >
          {isPlayBack && status === "online" && (
            <Box
              position="absolute"
              top="2"
              right="2"
              zIndex="10"
              display="flex"
              gap="2"
            >
              <Tooltip label="Go Live" aria-label="Go Live Tooltip">
                <Button
                  variant="solid"
                  size="xs" // smaller size
                  colorScheme="green"
                  px={2} // reduced horizontal padding
                  py={1} // reduced vertical padding
                  onClick={handleGoLive}
                  display="flex"
                  alignItems="center"
                >
                  <FaCircle size="8px" style={{ marginRight: 4 }} />
                  <Text fontSize="xs" lineHeight="short">
                    Go Live
                  </Text>
                </Button>
              </Tooltip>
            </Box>
          )}

          <JessibucaPlayer
            ref={containerRef}
            decodeMode="useMSE"
            style={{
              ...style,
              transform: `scale(${zoom}) translate(${position.x}px, ${position.y}px)`,
              transformOrigin: "center",
              clipPath: "inset(0 0 0 0)", // Ensures content is clipped within the box
              cursor: zoom > 1 ? "grab" : "default", // Ensures content is clipped within the box

              backgroundImage: `url(${device.lastImage ? device.lastImage : "/images/icon2.png"
                })`,
              backgroundSize: "cover", // optional, depending on your use case
              backgroundPosition: "center", // optional
            }}
            // className={styles.deviceImage}
            // controls={true}
            muted={isNotMute}
            loadingText="loading"
            src={playUrl}
            decoder="/decoder.js"
          />
        </Box>
      )}

      {/* {showControls && (
        <Controls
          device={device}
          onFullscreen={handleFullscreen}
          onScreenshot={handleScreenshot}
          onRecording={handleRecording}
          isRecording={isRecording}
          onSegment={handleSegmentation}
        />
      )} */}

      {showControls &&
        (isLoading ? (
          <Skeleton height="50px" width="100%" borderRadius="md" mt={1} />
        ) : (
          <PlayerControls
            ref={playerControlsRef}
            device={device}
            onFullscreen={handleFullscreen}
            onScreenshot={handleScreenshot}
            onRecording={handleRecording}
            isRecording={isRecording}
            onSegment={handleSegmentation}
            handlePlayPause={handlePlayPause}
            isPlaying={isPlaying}
            handleSegmentation={handleSegmentation}
            onUrlChange={handleUrlChange}
            status={status}
            toggleCameraPTZ={toggleCameraPTZ}
            zoomIn={zoomIn}
            zoomOut={zoomOut}
            handleVolumeChange={handleVolumeChange}
            toggleMute={toggleMute}
            volume={volume}
            isMuted={isMuted}
            isPTZ={isPTZ}
            isPlayBack={isPlayBack}
            cameraStatus={cameraStatus}
            pageType={pageType}
            sdData={sdData}
          />
        ))}

      <Modal isOpen={isOpen} onClose={onClose} size="6xl" isCentered>
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent boxShadow={modalBoxShadow}>
          <ModalHeader>Screenshot with Segmentation</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {/* Render the ImageMask component inside the modal */}
            <Box position="relative" width="100%">
              <ImageMask screenshotUrl={screenshotUrl} device={device} />
            </Box>

            {/* Button after ImageMask */}
            <Flex justifyContent="flex-end" mt="20px"></Flex>
            <Flex justifyContent="flex-end" mt="20px"></Flex>
            <Flex justifyContent="flex-end" mt="20px"></Flex>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default React.memo(Player);
