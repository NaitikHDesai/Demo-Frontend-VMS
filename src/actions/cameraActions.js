import axios from "axios";
import { Base64 } from "js-base64";
import CryptoJS from "crypto-js";
const baseURL = `${process.env.REACT_APP_BASE_URL}/api/camera`;
const flushURL = `${process.env.REACT_APP_BASE_URL}/api/admin`;

const instance = axios.create({
  baseURL: baseURL,
  withCredentials: true,
});

const adminInstance = axios.create({
  baseURL: flushURL,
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

adminInstance.interceptors.response.use(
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

const g_usr = "admin";
const g_pwd = "";
const imgAuth = Base64.encode(`${g_usr}:${g_pwd}`);
const getCurrentTimestamp = () => Math.floor(Date.now() / 1000);

const callFlushAll = async () => {
  try {
    await adminInstance.get("/flush");
  } catch (err) {
    console.error("Failed to call /admin/fluhsall:", err.message);
  }
};

export const addDevice = async (name, deviceId, cameraUserName, cameraPassword, credentialOption) => {
  console.log("changeCameraCredentials", cameraUserName, cameraPassword);
  const key = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_SECRET_KEY);
  const iv = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_IV);

  // Encrypt password
  const encrypted = CryptoJS.AES.encrypt(cameraPassword, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString(); // Important: convert to string
  try {
    const response = await instance.post("/addDevice", {
      name,
      deviceId,
      cameraUserName,
      cameraPassword: encrypted,
      defaultCred: credentialOption
    });
    await callFlushAll();
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getSingleCamera = async (deviceId) => {
  const params = {
    deviceId: deviceId,
  };
  try {
    const response = await instance.get(`/getSingleCamera`, {
      params: params,
    });

    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAllCameras = async (page, itemsPerPage, search, status) => {
  // console.log(
  //   "getAllCameras called with params:",
  //   page,
  //   itemsPerPage,
  //   search,
  //   status
  // );
  const params = {
    page: page,
    limit: itemsPerPage,
    search: search,
    status: status,
  };
  try {
    const response = await instance.get(`/getAllCameras`, {
      params: params,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response };
  }
};

export const getStreamDetails = async (deviceId) => {
  try {
    const response = await instance.get("/getStreamDetails", {
      params: { deviceId },
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response };
  }
};

export const updateCamera = async (cameraId, name) => {
  try {
    const response = await instance.put(`/updateCamera/${cameraId}`, { name });
    await callFlushAll();
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const removeUserCamera = async (deviceId) => {
  try {
    const response = await instance.post(`/removeUserCamera`, {
      deviceId: deviceId,
    });
    await callFlushAll();
    return response.data;
  } catch (error) {
    throw error;
  }
};

//  Share Camera API's

export const getSharedEmails = async (deviceId) => {
  try {
    const response = await instance.get(`/getSharedEmails`, {
      params: {
        deviceId: deviceId,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const shareCamera = async (deviceId, shareEmail, deviceName, sharedBy) => {
  try {
    const response = await instance.post(`/shareCamera`, {
      email: shareEmail,
      deviceId: deviceId,
      deviceName: deviceName,
      sharedBy: sharedBy
    });
    await callFlushAll();
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getSharedCamera = async () => {
  try {
    const response = await instance.get(`/getSharedCamera`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const removeSharedCamera = async (email, deviceId) => {
  try {
    const response = await instance.post(`/removeSharedCamera`, {
      email: email,
      deviceId: deviceId,
    });
    await callFlushAll();
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getMultipleCameras = async (page, limit) => {
  try {
    const response = await instance.get("/getMultiplePageCamera", {
      params: {
        page: page,
        limit: limit,
      },
    });
    // console.log("getMultipleCameras",response);
    return response;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const dashboardData = async () => {
  try {
    const response = await instance.get("/dashboardData");
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const getOnlineCameras = async () => {
  try {
    const response = await instance.get("/getOnlineCamera");
    // console.log("getOnlineCameras",response);
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const setImageUrl = (deviceid) => {
  const localStorageKey = `deviceImage_${deviceid}`;
  const storedImage = JSON.parse(localStorage.getItem(localStorageKey));

  const fallbackImage = "https://view.arcisai.io/images/icon2.png";

  if (storedImage && getCurrentTimestamp() - storedImage.timestamp < 600) {
    return storedImage.imageUrl || fallbackImage;
  } else {
    const imageUrl = `https://${deviceid}.torqueverse.dev/snapshot?r=${Math.random()}&auth=${imgAuth}`;

    // Perform a quick image availability check
    const img = new Image();
    img.src = imageUrl;
    img.onerror = () => {
      localStorage.setItem(
        localStorageKey,
        JSON.stringify({
          imageUrl: fallbackImage,
          timestamp: getCurrentTimestamp(),
        })
      );
    };
    img.onload = () => {
      localStorage.setItem(
        localStorageKey,
        JSON.stringify({
          imageUrl,
          timestamp: getCurrentTimestamp(),
        })
      );
    };

    return imageUrl;
  }
};

export const updateMutenotification = async (cameraId, enable) => {
  try {
    const response = await instance.put("/updateMuteNotification", {
      id: cameraId,
      muteNotification: enable,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getMuteNotication = async (deviceId) => {
  try {
    const response = await instance.get("/getMuteNotification", {
      params: {
        id: deviceId,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const setImageUrll = async (deviceId) => {
  const fallbackImage = "https://view.arcisai.io/images/icon2.png";
  const imageUrl = `https://media.arcisai.io/snap/DVR/RTSP-${deviceId}`;
  // console.log("imageUrl:", imageUrl);
  const saveImageToDB = async (imageUrl) => {
    try {
      await instance.post("/saveDeviceImage", {
        deviceId,
        imageUrl,
        timestamp: getCurrentTimestamp(),
      });
    } catch (error) {
      console.error("Failed to save image to the database", error);
    }
  };

  // Check image availability
  const img = new Image();
  img.src = imageUrl;
  img.onerror = async () => {
    await saveImageToDB(fallbackImage);
  };
  img.onload = async () => {
    await saveImageToDB(imageUrl);
  };

  return imageUrl;
};

export const getPlanByDevieId = async (deviceId) => {
  try {
    const response = await instance.get("/getPlanByDeviceId", {
      params: {
        deviceId,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};




export const changeCameraCredentials = async (deviceId, cameraUserName, cameraOldPassword, cameraPassword) => {

  const key = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_SECRET_KEY);
  const iv = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_IV);

  // Encrypt password
  const encrypted = CryptoJS.AES.encrypt(cameraPassword, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();


  const encryptedOldPass = CryptoJS.AES.encrypt(cameraOldPassword, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();

  try {
    const response = await instance.post("/changeCameraCredentials", {
      deviceId,
      cameraUserName,
      cameraOldPassword: encryptedOldPass,
      cameraNewPassword: encrypted
    })
    return response.data
  }
  catch (error) {
    throw error.response?.data || { message: "Network error" };
  }
}

export const getTokenByDeviceId = async (deviceId) => {
  try {
    const response = await instance.get("/getTokenByDeviceId", {
      params: { deviceId },
    });
    return response?.data;
  } catch (error) {
    console.error("Error fetching token by deviceId:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Failed to fetch token",
    };
  }
};
