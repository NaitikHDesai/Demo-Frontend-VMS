import axios from 'axios';

const baseURL = `${process.env.REACT_APP_BASE_URL}/api/grouping`;

const instance = axios.create({
  baseURL: baseURL,
  withCredentials: true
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
export const getGroup = async (search) => {
  try {
    const response = await instance.post("/getGroup", {
      search: search,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, data: error.response.data.data };
  }
};
export const addGroup = async (name, location, deviceIds) => {
  try {
    const response = await instance.post('/addGroup', {
      name: name,
      location: location,
      deviceIds: deviceIds
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, data: error.response.data.data };
  }
};

export const getGroupStreamDetails = async (groupId) => {
  try {
    const response = await instance.get(`/getGroupStreamDetails`, {
      params: { groupId },
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, data: error.response.data.data };
  }
};

export const getCameraBasedOnGroup = async (groupId) => {
  try {
    const response = await instance.get("/getCameraBasedOnGroup", {
      params: { groupId },
    });
    return response.data;
  } catch (error) {
    return { success: false, data: error.response.data.data };
  }
};

export const deleteGroup = async (groupId) => {
  try {
    const response = await instance.delete(`/deleteGroup/${groupId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to delete group");
  }
};

export const updateGroup = async (groupId, name, location, deviceIds) => {
  try {
    const response = await instance.put(`/updateGroup/${groupId}`, {
      name,
      location,
      deviceIds,
    });
    return response.data;
  } catch (error) {
    return { success: false, data: error.response.data.data };
  }
};

// Share Group API's

export const getSharedEmails = async (groupId) => {
  try {
    const response = await instance.get(`/getSharedEmails`, {
      params: {
        groupId: groupId,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const shareGroup = async (groupId, shareEmail, groupName, sharedBy) => {
  try {
    const response = await instance.post(`/shareGroup`, {
      email: shareEmail,
      groupId: groupId,
      groupName: groupName,
      sharedBy: sharedBy
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getSharedGroup = async () => {
  try {
    const response = await instance.get(`/getSharedGroup`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const removeSharedGroup = async (email, groupId) => {
  try {
    const response = await instance.post(`/removeSharedGroup`, {
      email: email,
      groupId: groupId,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};