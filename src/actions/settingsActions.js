import axios from "axios";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Capacitor } from "@capacitor/core";

const baseURL = `${process.env.REACT_APP_BASE_URL}/api/setting`;

const instance = axios.create({
  baseURL: baseURL,
  withCredentials: true,
});

instance.interceptors.response.use(
  (response) => {
    // If the response is successful, just return the response
    return response;
  },
  (error) => {
    // If the response has a status code of 401, redirect to the login page
    if (error.response && error.response.status === 401) {
      window.location.href = "/"; // Replace with your login route
    }
    // Otherwise, reject the promise with the error object
    return Promise.reject(error);
  }
);

export const getVideoSettings = async (deviceId) => {
  try {
    const response = await instance.get("/getVideoSettings", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getImageInfo = async (deviceId) => {
  try {
    const response = await instance.get("/getImageInfo", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAudioInfo = async (deviceId) => {
  // console.log("getAudioInfo called");
  try {
    const response = await instance.get("/getAudioInfo", {
      params: { deviceId },
    });
    // console.log("getAudioInfo", response);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setAudioInfo = async (deviceId, enabled) => {
  try {
    const response = await instance.post(
      "/setAudioInfo",
      {
        enabled: enabled,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getSmartQuality = async (deviceId) => {
  try {
    const response = await instance.get("/getSmartQuality", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const setSmartQuality = async (deviceId, smartQuality, dataPlan) => {
  try {
    const numericDataPlan = Number(dataPlan);
    // console.log(numericDataPlan, smartQuality, dataPlan);

    const response = await instance.post(
      "/setsmartQuality",
      {
        smartQuality: smartQuality,
        dataPlan: numericDataPlan,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setImageInfo = async (deviceId, irCutMode) => {
  try {
    const response = await instance.post(
      "/setImageInfo",
      {
        irCutMode: irCutMode,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setVideoSettings = async (
  deviceId,
  brightness,
  contrast,
  saturation,
  sharpness,
  hue,
  mirror,
  flip
) => {
  try {
    const response = await instance.post(
      "/setVideoSettings",
      {
        brightness,
        contrast,
        saturation,
        sharpness,
        hue,
        mirror,
        flip,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getQuality = async (deviceId) => {
  try {
    const response = await instance.get("/getQuality", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setQualitySettings = async (deviceId, quality, antiFlicker) => {
  try {
    const response = await instance.post(
      "/setQuality",
      {
        quality: quality,
        antiFlicker: antiFlicker,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const rebootCamera = async (deviceId) => {
  try {
    const response = await instance.get("/rebootCamera", {
      params: { deviceId },
    });

    return {
      success: true,
      message: response.data,
    };
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      "Failed to reboot. Please check the camera connection.";
    throw new Error(message);
  }
};

export const getMotionDetection = async (deviceId) => {
  try {
    const response = await instance.get("/getMotionDetection", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getMotionAudioLightAlert = async (deviceId) => {
  try {
    const response = await instance.get("/getMotionAlarmSettings", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setMotionDetection = async (
  deviceId,
  enabled,
  sensitivityLevel
) => {
  try {
    // console.log(
    //   "setMotionDetecssssssssstion",
    //   deviceId,
    //   enabled,
    //   sensitivityLevel
    // );
    const response = await instance.post(
      "/setMotionDetection",
      {
        enabled: enabled,
        sensitivityLevel: sensitivityLevel,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setMotionAlarmSettings = async (
  deviceId,
  Alarmsound,
  AlarmWhiteLight
) => {
  try {
    const response = await instance.post(
      "/setMotionAlarmSettings",
      {
        AlarmSound: Alarmsound,
        AlarmWhiteLight: AlarmWhiteLight,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/// Human Detection ///

export const getHumanoid = async (deviceId) => {
  try {
    const response = await instance.get("/getHumanoid", {
      params: { deviceId },
    });

    // console.log("response ", response);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setHumanoid = async (
  deviceId,
  enabled,
  sensitivityLevel,
  sensitivityStep,
  humanAudioAlert,
  humanLightAlert
) => {
  // console.log(
  //   "sesss",
  //   deviceId,
  //   enabled,
  //   sensitivityLevel,
  //   sensitivityStep,
  //   humanAudioAlert,
  //   humanLightAlert
  // );
  try {
    const response = await instance.post(
      "/setHumanoid",
      {
        Enabled: enabled,
        Sensitivity: sensitivityLevel,
        sensitivityStep: sensitivityStep,
        AudioAlert: humanAudioAlert,
        LightAlert: humanLightAlert,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/// Face Detection ///

export const getFace = async (deviceId) => {
  try {
    const response = await instance.get("/getFace", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setFace = async (
  deviceId,
  enabled,
  sensitivityLevel,
  AudioAlert,
  LightAlert
) => {
  try {
    const response = await instance.post(
      "/setFace",
      {
        Enabled: enabled,
        Sensitivity: sensitivityLevel,
        AudioAlert: AudioAlert,
        LightAlert: LightAlert,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/// Line Crossing ///

export const getLineCross = async (deviceId) => {
  try {
    const response = await instance.get("/getLineCross", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const setLineCross = async (
  deviceId,
  enabled,
  sensitivityLevel,
  AudioAlert,
  LightAlert,
  detectLine,
  direction
) => {
  try {
    const response = await instance.post(
      "/setLineCross",
      {
        Enabled: enabled,
        Sensitivity: sensitivityLevel,
        AudioAlert: AudioAlert,
        LightAlert: LightAlert,
        DetectLine: detectLine,
        Direction: direction,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/// Area Detection ///

export const getAreaDetection = async (deviceId) => {
  try {
    const response = await instance.get("/getAreaDetection", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setAreaDetection = async (
  deviceId,
  enabled,
  sensitivityLevel,
  AudioAlert,
  LightAlert,
  detectArea,
  areaDirection,
  Action,
  areaAlarmTime,
  areaDuration
) => {
  // console.log(
  //   "setAreaDetection",
  //   deviceId,
  //   enabled,
  //   sensitivityLevel,
  //   AudioAlert,
  //   LightAlert,
  //   detectArea,
  //   areaDirection,
  //   Action,
  //    areaAlarmTime,areaDuration
  // );

  try {
    const response = await instance.post(
      "/setAreaDetection",
      {
        Enabled: enabled,
        Sensitivity: sensitivityLevel,
        AudioAlert: AudioAlert,
        LightAlert: LightAlert,
        DetectRegion: detectArea,
        Direction: areaDirection,
        Action: Action,
        MinDuration: areaDuration,
        RepeatAlarmTime: areaAlarmTime,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/// Customer/Traffic Statistics ///

export const getCustomerStats = async (deviceId) => {
  try {
    const response = await instance.get("/getCustomerStats", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setCustomerStats = async (
  deviceId,
  Enabled,
  DetectLine,
  Direction
) => {
  try {
    const response = await instance.post(
      "/setCustomerStats",
      {
        Enabled: Enabled,
        DetectLine: DetectLine,
        Direction: Direction,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/// Missing Detection ///

export const getMissingObjectDetection = async (deviceId) => {
  try {
    const response = await instance.get("/getMissingObjectDetection", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setMissingObjectDetection = async (
  deviceId,
  enabled,
  sensitivityLevel,
  AudioAlert,
  LightAlert,
  DetectRegion,
  direction
) => {
  try {
    const response = await instance.post(
      "/setMissingObjectDetection",
      {
        Enabled: enabled,
        Sensitivity: sensitivityLevel,
        AudioAlert: AudioAlert,
        LightAlert: LightAlert,
        DetectRegion: DetectRegion,
        MinDuration: direction,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/// unattended Object Detection ///

export const getUnattendedObjectDetection = async (deviceId) => {
  try {
    const response = await instance.get("/getUnattendedObjectDetection", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setUnattendedObjectDetection = async (
  deviceId,
  enabled,
  sensitivityLevel,
  AudioAlert,
  LightAlert,
  detectUnattended,
  unattendedDuration
) => {
  try {
    const response = await instance.post(
      "/setUnattendedObjectDetection",
      {
        Enabled: enabled,
        Sensitivity: sensitivityLevel,
        AudioAlert: AudioAlert,
        LightAlert: LightAlert,
        DetectRegion: detectUnattended,
        MinDuration: unattendedDuration,
        // UnattendedDirection: unattendedDirection,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export async function getSDCardData(
  currentPage,
  deviceId,
  selectedDate,
  TypeFlags2,
  p2porigin,
  pageSize
) {
  try {
    const response = await instance.post("/tfdata", {
      deviceId,
      currentPage,
      formattedDate: selectedDate,
      TypeFlags2: TypeFlags2,
      pagesize: pageSize,
      p2porigin: p2porigin,
    });

    const data = await response.data;
    // console.log(data);
    return data;
  } catch (error) {
    throw error;
  }
}

export const edgeEvent = async (
  deviceId,
  currentPage,
  formattedDate,
  p2porigin,
  TypeFlags2,
  pagesize,
  fromTime,
  toTime
) => {
  try {
    // console.log(
    //   "SSSSS",
    //   deviceId,
    //   currentPage,
    //   formattedDate,
    //   TypeFlags2,
    //   p2porigin,
    //   pagesize,
    //   fromTime,
    //   toTime
    // );

    const response = await instance.post(`/getEdgeEvents`, {
      deviceId,
      currentPage,
      formattedDate,
      TypeFlags2,
      p2porigin,
      pagesize,
      fromTime,
      toTime,
    });

    // console.log("hello", response);
    return response.data.data;
  } catch (error) {
    console.error(error);
    return { success: false, message: error.response?.data || error.message };
  }
};

// Get Alert Setting

export const getAlertSettings = async (deviceId) => {
  try {
    const response = await instance.get("/getAlertSettings", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setAlertSettings = async (deviceId, bEnable) => {
  try {
    const response = await instance.post(
      "/setAlertSettings",
      {
        bEnable: bEnable,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Human Tracking API

export const getHumanTracking = async (deviceId) => {
  try {
    const response = await instance.get("/getHumanTracking", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setHumanTrackingSettings = async (
  deviceId,
  motionTracking,
  cruiseMode
) => {
  try {
    // console.log("hituhehe", deviceId, motionTracking, cruiseMode);
    const response = await instance.post(
      "/setHumanTracking",
      {
        motionTracking: motionTracking,
        cruiseMode: cruiseMode,
      },
      {
        params: { deviceId: deviceId },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

// talk to camera

export const talkToCamera = async (formData) => {
  try {
    const response = await instance.post("/talkToCamera", formData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// OTA Functions

export const getOta = async (deviceId) => {
  try {
    const params = {
      deviceId: deviceId,
    };
    const response = await instance.get(`/getOta`, {
      params: params,
    });
    return response;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response.data.message };
  }
};

// export const handleDownloadVideo = async (
//   downloadUrl,
//   deviceId,
//   START_TIME,
//   END_TIME
// ) => {
//   try {
//     console.log("Sending request:", {
//       deviceId: `RTSP-${deviceId}`,
//       Start_Time: START_TIME,
//       End_Time: END_TIME,
//     });

//     const response = await axios.post(
//       `https://${downloadUrl}`, // ✅ Fixed URL
//       {
//         deviceId: `RTSP-${deviceId}`,
//         Start_Time: START_TIME,
//         End_Time: END_TIME,
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//         },
//         responseType: "blob", // ✅ Ensures video is received as binary
//       }
//     );

//     console.log("Response received, preparing download...");

//     // ✅ Correctly handle video blob
//     const videoBlob = new Blob([response.data], { type: "video/mp4" });
//     const videoUrl = window.URL.createObjectURL(videoBlob);

//     const a = document.createElement("a");
//     a.href = videoUrl;
//     a.download = `${deviceId}_${START_TIME}_${END_TIME}.mp4`;
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);

//     window.URL.revokeObjectURL(videoUrl); // ✅ Free memory
//     console.log("Download triggered successfully!");
//   } catch (error) {
//     console.error("Error downloading video:", error);

//     if (error.response && error.response.data) {
//       try {
//         // ✅ Properly read error message from the response
//         const errorText = await error.response.data.text();
//         const errorData = JSON.parse(errorText);
//         alert(`Error: ${errorData.error}`);
//       } catch (err) {
//         alert("Failed to download video: Unexpected error response");
//       }
//     } else {
//       alert("Failed to download video. Please try again.");
//     }
//   }
// };

// Wifi configuration

// export const setWifiConfig = async (wifiName, wifiPassword) => {
//     try {
//         const payload = {
//             wirelessMode: "stationMode",
//             stationMode: {
//                 wirelessStaMode: "802.11bgn mixed",
//                 wirelessApBssId: "123456",
//                 wirelessApEssId: wifiName,
//                 wirelessApPsk: wifiPassword,
//                 wirelessFixedBpsModeEnabled: false
//             }
//         };

//         console.log("Sending payload to IoT device:", payload);

//         const response = await axios.put('http://192.168.1.88/netsdk/Network/Interface/4/Wireless', payload, {
//             headers: {
//                 'Authorization': 'Basic YWRtaW46'
//             },
//             timeout: 5000 // Adjust timeout if needed
//         });

//         console.log("Response from IoT device:", response.data);

//         return response.data;
//     } catch (error) {
//         console.error("Error setting WiFi config:", error.message);
//         if (error.response) {
//             console.error("Response data:", error.response.data);
//         }
//         throw new Error(`Failed to set WiFi config: ${error.message}`);
//     }
// };

// export const handleDownloadVideo = async (
//   downloadUrl,
//   deviceId,
//   START_TIME,
//   END_TIME
// ) => {
//   try {
//     const response = await axios.post(
//       `https://${downloadUrl}`,
//       {
//         deviceId: `RTSP-${deviceId}`,
//         Start_Time: START_TIME,
//         End_Time: END_TIME,
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//         },
//         responseType: "blob",
//       }
//     );

//     const blob = new Blob([response.data], { type: "video/mp4" });
//     const fileName = `${deviceId}_${START_TIME}_${END_TIME}.mp4`;

//     if (Capacitor.isNativePlatform()) {
//       // console.log("Detected native mobile platform");

//       const reader = new FileReader();

//       reader.onloadend = async () => {
//         const base64Data = reader.result.split(",")[1];

//         try {
//           await Filesystem.writeFile({
//             path: fileName,
//             data: base64Data,
//             directory: Directory.Documents,
//           });

//           // console.log("✅ Video saved to Downloads folder!");
//           alert("Video downloaded Successfully.");
//         } catch (err) {
//           console.error("❌ Error saving file:", err);
//           alert("Failed to save video file.");
//         }
//       };

//       reader.readAsDataURL(blob);
//     } else {
//       const videoUrl = window.URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = videoUrl;
//       a.download = fileName;
//       document.body.appendChild(a);
//       a.click();
//       document.body.removeChild(a);
//       window.URL.revokeObjectURL(videoUrl);
//     }
//   } catch (error) {
//     console.error("❌ Error downloading video:", error);

//     if (error.response && error.response.data) {
//       try {
//         const errorText = await error.response.data.text();
//         const errorData = JSON.parse(errorText);
//         alert(`Error: ${errorData.error}`);
//       } catch (err) {
//         alert("Failed to download video: Unexpected error");
//       }
//     } else {
//       alert("Failed to download video. Please try again.");
//     }
//   }
// };

export const handleDownloadVideo = async (
  mediaUrl,
  deviceId,
  START_TIME,
  END_TIME
) => {
  try {
    // console.log("Downlaod URL,",mediaUrl)
    const response = await instance.post(
      "/cloudDownloading",
      {
        mediaUrl,
        deviceId,
        startTime: START_TIME,
        endTime: END_TIME,
      },
      {
        responseType: "blob",
      }
    );

    const blob = new Blob([response.data], { type: "video/mp4" });
    const fileName = `${deviceId}_${START_TIME}_${END_TIME}.mp4`;

    if (Capacitor.isNativePlatform()) {
      // console.log("Detected native mobile platform");

      const reader = new FileReader();

      reader.onloadend = async () => {
        const base64Data = reader.result.split(",")[1];

        try {
          await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Documents,
          });

          // console.log("✅ Video saved to Downloads folder!");
          alert("Video downloaded Successfully.");
        } catch (err) {
          console.error("❌ Error saving file:", err);
          alert("Failed to save video file.");
        }
      };

      reader.readAsDataURL(blob);
    } else {
      const videoUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = videoUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(videoUrl);
    }
  } catch (error) {
    console.error("❌ Error downloading video:", error);
    alert("Failed to download video. Please try again.");
  }
};

// export const downloadSDCardData = async (req, res) => {
//     try {
//       console.log("Download function called"); // Debugging
//       const response = await instance.get("/downloadSdCardData", {
//         responseType: "blob",
//       });

//       const blob = new Blob([response.data], { type: "video/mp4" });
//       const url = window.URL.createObjectURL(blob);

//       const link = document.createElement("a");
//       link.href = url;
//       link.setAttribute("download", "recording.mp4");

//       document.body.appendChild(link);
//       link.click();

//       document.body.removeChild(link);
//       window.URL.revokeObjectURL(url);
//     } catch (error) {
//       console.error("Download failed:", error);
//     }
//   };

const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onloadend = () => {
      const base64Data = reader.result.split(",")[1]; // remove metadata prefix
      resolve(base64Data);
    };
    reader.readAsDataURL(blob);
  });
};

export const downloadSDCardData = async (
  deviceId,
  date,
  startTime,
  endTime
) => {
  try {
    if (!deviceId || !date || !startTime || !endTime) {
      console.error("Missing parameters");
      return;
    }

    const convertToEpoch = (date, time) => {
      const [hour, minute] = time.split(":").map(Number);
      const dt = new Date(
        `${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(
          2,
          "0"
        )}:00Z`
      );
      return Math.floor(dt.getTime() / 1000);
    };

    const roundDownTo10Min = (ts) => Math.floor(ts / 600) * 600;
    const roundUpTo10Min = (ts) => Math.ceil(ts / 600) * 600;

    const originalStart = convertToEpoch(date, startTime);
    const originalEnd = convertToEpoch(date, endTime);

    const roundedStart = roundDownTo10Min(originalStart);
    const roundedEnd = roundUpTo10Min(originalEnd);

    const allBlobs = [];

    for (let t = roundedStart; t < roundedEnd; t += 600) {
      // console.log(`Downloading chunk from ${t} to ${t + 600}`);
      const response = await instance.post(
        "/downloadSdCardData",
        {
          deviceId,
          timestart: t,
          timeend: t + 600,
        },
        {
          responseType: "blob",
          validateStatus: () => true,
        }
      );

      if (response.status === 200 && response.data.size > 0) {
        allBlobs.push(response.data);
        // console.log(`✅ Downloaded chunk ${t} - ${t + 600}`);
      } else {
        console.warn(
          `❌ Failed to download chunk ${t} - ${t + 600} | Status: ${
            response.status
          }`
        );
      }
    }

    if (allBlobs.length === 0) {
      alert("No video downloaded.");
      return;
    }

    const finalBlob = new Blob(allBlobs, { type: "video/mp4" });
    const fileName = `${deviceId}_${startTime.replace(
      ":",
      ""
    )}-${endTime.replace(":", "")}.mp4`;

    // Save the combined video
    if (Capacitor.isNativePlatform()) {
      const base64Data = await blobToBase64(finalBlob);
      await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Documents,
      });
      alert("Video saved successfully.");
    } else {
      const url = URL.createObjectURL(finalBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      // alert("Video downloaded successfully.");
    }
  } catch (err) {
    console.error("Download failed:", err);
    alert("Download failed.");
  }
};

export const getSdCardStatus = async (deviceId) => {
  try {
    if (!deviceId) {
      return;
    }
    const response = await instance.post("/getSdCardStatus", {
      deviceId,
    });
    // console.log(response.data);
    return response.data;
  } catch (error) {
    return error;
  }
};

// Firware update
export const setOta = async (deviceId) => {
  try {
    const params = {
      deviceId: deviceId,
    };
    const response = await instance.get("/setOta", {
      params: params,
    });
    return response;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response.data.message };
  }
};



// ===== PTZ QUEUE (inside same file) =====
let ptzQueue = [];
let isProcessing = false;

const processQueue = async () => {
  if (isProcessing || ptzQueue.length === 0) return;
  isProcessing = true;

  const { deviceId, step } = ptzQueue.shift();

  try {
    await instance.get("/ptzSettings", {
      params: { deviceId, step },
    });
  } catch (error) {
    console.error("PTZ error:", error);
  }

  isProcessing = false;

  // Immediately process next (no artificial delay)
  processQueue();
};
// PTZ Controls
// export const ptzSettings = async (deviceId, step) => {
//   try {
//     const params = {
//       deviceId,
//       step,
//     };
//     const response = await instance.get("/ptzSettings", {
//       params: params,
//     });
//     return response.data;
//   } catch (error) {
//     throw error;
//   }
// };

// ===== UPDATED PTZ ACTION =====
export const ptzSettings = (deviceId, step) => {
  ptzQueue.push({ deviceId, step });
  processQueue();   // fire and forget
};

export const trafficStats = async (date, deviceId) => {
  try {
    // console.log("trafficStats called with:", date, deviceId);
    const response = await instance.post("/trafficStatistics", {
      SearchMon: date,
      deviceId: deviceId,
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching traffic statistics:", error);
    throw error; // or return a fallback, e.g., return null
  }
};

export const downloadEdgeVideo = async (deviceId, startTime, endTime) => {
  try {
    if (!deviceId || !startTime || !endTime) {
      console.error("Missing parameters");
      return false;
    }

    const response = await instance.post(
      "/downloadEdgeVideo",
      { deviceId, timestart: startTime, timeend: endTime },
      { responseType: "blob", validateStatus: () => true }
    );

    if (!(response.status === 200 && response.data && response.data.size > 0)) {
      alert("No video downloaded.");
      return false;
    }

    const blob = response.data;
    const arrayBuffer = await blob.arrayBuffer();
    const fileName = `edge-${deviceId}-${startTime}-${endTime}.mp4`;

    // create worker
    const worker = new Worker(
      new URL("../workers/downloadWorker.js", import.meta.url)
    );

    return new Promise((resolve, reject) => {
      worker.onmessage = async (ev) => {
        try {
          if (ev.data.base64) {
            // native/platform: write file using Filesystem
            await Filesystem.writeFile({
              path: fileName,
              data: ev.data.base64,
              directory: Directory.Documents,
            });
            alert("Video saved successfully.");
            worker.terminate();
            resolve(true);
          } else if (ev.data.arrayBuffer) {
            // web: build blob from returned transferable buffer and trigger download
            const b = new Blob([ev.data.arrayBuffer], { type: "video/mp4" });
            const url = URL.createObjectURL(b);
            const link = document.createElement("a");
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            worker.terminate();
            resolve(true);
          } else {
            worker.terminate();
            reject(new Error("Worker returned unexpected data"));
          }
        } catch (err) {
          worker.terminate();
          reject(err);
        }
      };

      worker.onerror = (err) => {
        worker.terminate();
        reject(err);
      };

      // Send the buffer to worker as transferable (ownership moves)
      const platform = Capacitor?.isNativePlatform?.() ? "capacitor" : "web";
      worker.postMessage({ arrayBuffer, fileName, platform }, [arrayBuffer]);
    });
  } catch (err) {
    console.error("Download failed:", err);
    return false;
  }
};




export const activateCruiseMode = async (type, deviceId) => {
  try {
    // console.log("snkjes",type,deviceId)
    const response = await instance.put("/setCruiseMode", {
      cruiseType: type,
      deviceId,
    });
    // console.log("Preset API response:", response.data);
    return response.data; // return data so caller can use it
  } catch (error) {
    console.error("Error in storePreset:", error.message);
    throw error;
  }
};



export const storePreset = async (num, deviceId) => {
  try {
    const response = await instance.put("/storePreset", {
      number: num,
      deviceId,
    });
    // console.log("Preset API response:", response.data);
    return response.data; // return data so caller can use it
  } catch (error) {
    console.error("Error in storePreset:", error.message);
    throw error;
  }
};


export const gotoPreset = async (num, deviceId) => {
  try {
    const response = await instance.put("/gotoPreset", {
      number: num,
      deviceId,
    });
    // console.log("Preset API response:", response.data);
    return response.data; // return data so caller can use it
  } catch (error) {
    console.error("Error in storePreset:", error.message);
    throw error;
  }
};


export const clearPreset = async (num, deviceId) => {
  try {
    const response = await instance.put("/clearPreset", {
      number: num,
      deviceId,
    });
    // console.log("Preset API response:", response.data);
    return response.data; // return data so caller can use it
  } catch (error) {
    console.error("Error in storePreset:", error.message);
    throw error;
  }
};