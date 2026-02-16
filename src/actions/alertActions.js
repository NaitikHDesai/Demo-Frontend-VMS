import axios from "axios";
import { Base64 } from "js-base64";
const baseURL = `${process.env.REACT_APP_BASE_URL}/api/alert`;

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
export const getHourlyReports = async (deviceId, date) => {
  try {
    const response = await instance.get("/getHourlyReports", {
      params: {
        deviceSN: deviceId,
        date,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getReports = async (deviceId, date) => {
  try {
    const response = await instance.get("/getReports", {
      params: {
        deviceSN: deviceId,
        date,
      },
    });
    // console.log("getReports:", response);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getTabluarReport = async (
  deviceId,
  date,
  page,
  eventType,
  limitPerPage
) => {
  try {
    const response = await instance.get("/getTabularReports", {
      params: {
        deviceSN: deviceId,
        date,
        page,
        eventType,
        limitPerPage,
      },
    });
    // console.log("responseTabluar :", response);
    return response.data;
  } catch (error) {
    throw error;
  }
};
