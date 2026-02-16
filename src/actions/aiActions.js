import axios from "axios";

const baseURL = `${process.env.REACT_APP_BASE_URL}/api/ai`;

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

export const getDataByDate = async (
  pageNumber,
  limit,
  date,
  deviceId,
  modelname,
  fromTime,
  toTime
) => {
  try {
    const response = await instance.post("/getDataByDate", {
      pageNumber,
      limit,
      date,
      deviceId,
      modelname,
      from: fromTime,
      to: toTime,
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const getAiCameras = async () => {
  try {
    const response = await instance.get("/getAiCameras");
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const summarizeVideo = async (
  query_prompt,
  sessionId,
  uploadedFileUrls
) => {
  // console.log("summarizeVideo called with:", { query_prompt, sessionId, uploadedFileUrls });
  try {
    const response = await instance.post("/summarizeVideo", {
      query_prompt,
      sessionId,
      uploadedFileUrls,
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const getModelNames = async (date) => {
  try {
    console.log("selected Data");
    const response = await instance.get("/getModelNames", { params: { date } });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const getFutureEvents = async () => {
  try {
    const response = await instance.get("/getFutureEvents");
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

// get all sessions

export const createSession = async () => {
  try {
    const response = await instance.get("/createSession");
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const getAllSession = async () => {
  try {
    const response = await instance.get("/getAllSession");
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const getAllChatBySessionId = async (sessionId) => {
  try {
    const response = await instance.get("/getAllChatBySessionId", {
      params: { sessionId },
    });
    return response.data.chat;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const deleteSession = async (sessionId) => {
  try {
    const response = await instance.get("/deleteSession", {
      params: { sessionId },
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const renameSessionHeader = async (sessionId, newName) => {
  try {
    const response = await instance.post("/renameSession", {
      sessionId: sessionId,
      sessionHeader: newName,
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

// GPT Actions
export const getGptActivatedCameras = async () => {
  try {
    // console.log("getGptActivatedCameras");
    const response = await instance.post("/getGptActivatedCameras");
    // console.log("getGptActivatedCameras", response.data);
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const deactivateGpt = async (camera_ids) => {
  try {
    const response = await instance.post("/deactivateGpt", {
      camera_ids: [camera_ids],
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

// Cloud AI Api's

export const getScheduledAlert = async () => {
  try {
    const response = await instance.get("/getScheduledAlert");
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const deactivateScheduledAlert = async (alert_id) => {
  try {
    const response = await instance.post("/deactivateScheduledAlert", {
      alert_id: alert_id,
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const getCloudPlans = async () => {
  try {
    const response = await instance.get("/getCloudPlans");
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const removeAiNameFromCloudPlan = async (deviceId, ai_name) => {
  try {
    const response = await instance.post("/removeAiNameFromCloudPlan", {
      deviceId: deviceId,
      aiName: ai_name,
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const vmsAgent = async (query_prompt, sessionId) => {
  try {
    const response = await instance.post("/vmsAgent", {
      query_prompt,
      sessionId,
    });
    return response.data;
  } catch (error) {
    // console.log("jefhe",error.response.data.message);
    // return { success: false, message: error.response.data.message };
    throw error;
  }
};

export const getUploadUrl = async (file) => {
  try {
    console.log("Uploading file:", file);
    const formData = new FormData();
    formData.append("file", file); // Attach file

    const response = await instance.post("/uploadUrl", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data; // This contains success, message, and data
  } catch (error) {
    console.error("Cannot get Url:", error?.response?.data);

    return (
      error.response?.data || {
        success: false,
        message: "Something went wrong",
        data: null,
      }
    );
  }
};

export const enrollFaced = async (enrollFace, name, deviceId) => {
  try {
    const response = await instance.post("/enrollFace", {
      enrollFace,
      name,
      deviceId,
    });
    // console.log(response)
    return response;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const gptChatReaction = async (chatId, reaction) => {
  console.log("gptChatReaction called with:", { chatId, reaction });
  try {
    const response = await instance.post("/gptChatReaction", {
      chatId: chatId,

      reaction,
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const getSupportResponse = async (trimmedInput, sessionId) => {
  try {
    const response = await instance.post("/chat", {
      query_prompt: trimmedInput,
      conversation_id: sessionId,
    });
    // console.log("returning: ", response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching tickets:", error);
    throw error;
  }
};

// new: fetch saved history for a customerId
export const getSupportHistory = async (customerId, limit = 200) => {
  try {
    const res = await instance.get("/getSupportHistory", {
      params: { limit },
    });
    // expecting res.data = array of saved supportBot docs
    return res.data;
  } catch (err) {
    console.error("Error fetching support history:", err);
    throw err;
  }
};

export const deleteFace = async (name) => {

  try {
    const response = await instance.delete("/deleteUserFrFace", {
     data:{ name},
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};
