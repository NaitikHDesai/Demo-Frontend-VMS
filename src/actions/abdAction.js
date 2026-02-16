import axios from "axios";
import { Base64 } from "js-base64";
import CryptoJS from "crypto-js";
const baseURL = `${process.env.REACT_APP_BASE_URL}/api/abd`;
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

const callFlushAll = async () => {
  try {
    await adminInstance.get("/flush");
  } catch (err) {
    console.error("Failed to call /admin/fluhsall:", err.message);
  }
};

export const addAbdDevice = async (name, deviceId) => {
  try {
    console.log("Adding ABD Device:", { name, deviceId });
    const response = await instance.post("/addAbd", {
      name,
      deviceId,
    });
    await callFlushAll();
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAbd = async (search) => {
  try {
    const response = await instance.post("/getAbd", {
      search: search,
    });
    return response.data;
  } catch (error) {
    return { success: false, data: error.response.data.data };
  }
};

export const updateABD = async (abdId, name) => {
  try {
    const response = await instance.put(`/updateAbd/${abdId}`, {
      name,
    });
    return response.data;
  } catch (error) {
    return { success: false, data: error.response.data.data };
  }
};

export const deleteABD = async (abdId) => {
  try {
    const response = await instance.delete(`/deleteAbd/${abdId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to delete device");
  }
};

export const searchDevice = async (abdId) => {
  try {
    const response = await instance.post("/searchDevice", {
      deviceId: abdId,
    });
    return response.data.data;
    // return response.data;
  } catch (error) {
    return { success: false, data: error.response.data.data };
  }
};

export const generateConfig = async (abdDeviceId, payload) => {
  try {
    console.log("Payload in Action", payload);
    // Prepare encryption key & initialization vector
    const secretKey = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_SECRET_KEY);
    const initializationVector = CryptoJS.enc.Utf8.parse(
      process.env.REACT_APP_IV
    );

    // Encrypt each password before sending to API
    const encryptedIpCredentials = payload.map((credential) => {
      const encryptedPassword = CryptoJS.AES.encrypt(
        credential.password,
        secretKey,
        {
          iv: initializationVector,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7,
        }
      ).toString(); // Convert to Base64 string

      return {
        ip: credential.ip,
        username: credential.username,
        password: encryptedPassword,
        onvif_port: credential.onvifPort,
        macAddress: credential.macAddress,
      };
    });

    // Send encrypted data to backend
    const response = await instance.post("/generateConfig", {
      abdDeviceId,
      ips: encryptedIpCredentials,
    });

    return response.data;
  } catch (error) {
    console.error("Error generating config:", error);
    return { success: false, data: error?.response?.data?.data };
  }
};

export const getABDImageSettings = async (id) => {
  try {
    const response = await instance.get(`/getAbdImageSettings`, {
      params: { id }   // → ?id=123
    });
    // console.log("ABD Imag:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching ABD image settings:", error);
    return { success: false, data: error?.response?.data?.data };
  }
};

export const setABDImageSettings = async (
  id,
  brightness,
  contrast,
  saturation,
  sharpness
) => {
  try {
    console.log("Settings to be sent:", {
      id,
      brightness,
      contrast,
      saturation,
      sharpness,
    });

    const response = await instance.post(
      `/setAbdImageSettings`,
      {
        id,
        brightness,
        contrast,
        colorSaturation: saturation, // backend expects "saturatio" or "colorSaturation"? Check consistency
        sharpness,
      }
    );

    console.log("Set ABD Image Settings Response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error setting ABD image settings:", error);
    return {
      success: false,
      data: error?.response?.data?.data || error.message,
    };
  }
};

