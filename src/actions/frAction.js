import axios from "axios";

const baseURL = `${process.env.REACT_APP_BASE_URL}/api/fr`;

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

export const enrollFacedUniversal = async (enrollFace, name) => {
  try {
    const response = await instance.post("/enroll", {
      enrollFace,
      name,
    });
    // console.log(response)
    return response;
  } catch (error) {
   throw error;
  }
};

export const getAllFaces = async () => {
  try {
    const response = await instance.get("/");
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};
