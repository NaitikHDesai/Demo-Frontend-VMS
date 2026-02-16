import axios from "axios";
import CryptoJS from "crypto-js";
const baseURL = `${process.env.REACT_APP_BASE_URL}/api/auth`;

const instance = axios.create({
  baseURL: baseURL,
  withCredentials: true,
});

export const googleLogin = async (credentialResponse) => {
  try {

    if (!credentialResponse?.credential) {
      return { success: false, data: "Google token not received" };
    }

    const tokenId = credentialResponse.credential;
    const platform = credentialResponse.platform;
    const response = await instance.post("/google-login", {
      tokenId: tokenId,
      platform, // send platform to backend
    });

    if (response.data.success) {
      // Save user info locally if needed
      localStorage.setItem("name", response.data.name);
      localStorage.setItem("email", response.data.email);
      localStorage.setItem("role", response.data.role);
    }

    return response.data;
  } catch (error) {
    console.error("Google login error:", error?.response?.data || error.message);
    return { success: false, data: error?.response?.data?.data || error.message };
  }
}
export const login = async (email, password, isRememberMe) => {
  try {
    const key = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_SECRET_KEY);
    const iv = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_IV);

    // Encrypt password
    const encrypted = CryptoJS.AES.encrypt(password, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }).toString(); // Important: convert to string

    // Send encrypted password
    const response = await instance.post("/login", {
      email: email,
      password: encrypted,
      rememberMe: !!isRememberMe,
    });

    // console.log("LOGIN", response.data);
    return response.data;
  } catch (error) {
    console.error("Error:", error?.response?.data || error.message);
    return { success: false, data: error?.response?.data?.data };
  }
};

export const signup = async (name, mobile, email, password, termsAccepted) => {
  try {
    const key = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_SECRET_KEY);
    const iv = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_IV);

    // Encrypt password
    const encrypted = CryptoJS.AES.encrypt(password, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }).toString(); // Important: convert to string
    const response = await instance.post("/register", {
      name: name,
      mobile: mobile,
      email: email,
      password: encrypted,
      acceptedTerms: termsAccepted,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    console.error("Error:", error.response.data);
    return { success: false, message: error.response.data };
  }
};

export const forgotPassword = async (email) => {
  try {
    const response = await instance.post("/forgotPassword", {
      email: email,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response.data.message };
  }
};

export const resetPassword = async (token, password, confirmPassword) => {
  try {
    const key = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_SECRET_KEY);
    const iv = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_IV);

    // Encrypt password
    const encrypted = CryptoJS.AES.encrypt(password, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }).toString();
    const encryptedConfirmPassword = CryptoJS.AES.encrypt(
      confirmPassword,
      key,
      {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    ).toString();

    const response = await instance.post("/resetPassword", {
      token: token,
      password: encrypted,
      confirmPassword: encryptedConfirmPassword,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response.data.data };
  }
};

export const updatePassword = async (
  oldPassword,
  newPassword,
  confirmPassword
) => {
  try {
    const key = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_SECRET_KEY);
    const iv = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_IV);

    // Encrypt passwords
    const encryptedOldPassword = CryptoJS.AES.encrypt(oldPassword, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }).toString();

    const encryptedNewPassword = CryptoJS.AES.encrypt(newPassword, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }).toString();

    const encryptedConfirmPassword = CryptoJS.AES.encrypt(
      confirmPassword,
      key,
      {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    ).toString();

    const response = await instance.post("/updatePassword", {
      oldPassword: encryptedOldPassword,
      newPassword: encryptedNewPassword,
      confirmPassword: encryptedConfirmPassword,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response?.data?.data };
  }
};

// export const verify = async (token) => {
//     try {
//         const response = await instance.get(`/verify/${token}`);
//         return response.data;
//     } catch (error) {
//         // Handle errors, and include an error message in the response
//         return { success: false, message: error.response };
//     }
// }

export const verify = async (email, otp) => {
  // console.log(email, otp);
  try {
    const response = await instance.post(`/verify`, {
      email: email,
      otp: otp,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response.data.data };
  }
};

export const resendOtp = async (email, otp) => {
  try {
    const response = await instance.post(`/resendOtp`, {
      email: email,
      otp: otp,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response };
  }
};

export const sendVerificationForUpdateMobile = async (email, otp) => {
  try {
    const response = await instance.post("/sendVerificationMobile", {
      email: email,
    });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response };
  }
};

export const verifyMobileOtpForChangeMobile = async (email, otp) => {
  try {
    const response = await instance.post("/updateMobile", {
      email: email,
      otp: otp,
    });

    return response.data;
  } catch (error) {
    console.log("Error", error)
    throw error;
    // return { success: false, data: error.er };
  }
};

export const logout = async () => {
  try {
    // 🔥 trigger custom event to disconnect socket
    window.dispatchEvent(new Event("disconnectSocket"));
    const response = await instance.get("/logout", {});
    // console.log("LOGOUT", response);
    localStorage.clear();
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response.data.message };
  }
};

export const logoutFromAllDevices = async () => {
  try {
    // 🔥 trigger custom event to disconnect socket
    window.dispatchEvent(new Event("disconnectSocket"));
    localStorage.clear();
    const response = await instance.get("/logout-all", {});
    return response.data;
  } catch (error) {
    return { success: false, message: error.response.data.message };
  }
};

export const userProfile = async () => {
  try {
    const response = await instance.get("/profile");
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response.data.message };
  }
};

export const sendOtp = async (email) => {
  try {
    const response = await instance.post("/sendOtp", {
      email: email,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const verifyOtp = async (email, otp) => {
  try {
    // console.log(email, otp);
    const response = await instance.post("/verifyOtp", {
      email: email,
      otp: otp,
    });
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    // Handle errors, and include an error message in the response
    return {
      success: false,
      message: error.message || "An error occurred during login.",
    };
  }
};

export const verifytok = async () => {
  try {
    const response = await instance.get("/verifytok");
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 401) {
      return null; // Return null on 401 error
    }
    // console.error('Error verifying token:', error);
    throw error;
  }
};

export const UpdateName = async (name) => {
  try {
    const response = await instance.post("/updateName", {
      name: name,
    });
    return response;
  } catch (error) {
    return error;
  }
};

export const UpdateMobile = async (mobile) => {
  try {
    const response = await instance.post("/updateMobile", {
      email: mobile,
    });
    return response;
  } catch (error) {
    return error;
  }
};
export const deleteAccount = async (inputEmail, password) => {
  try {
    const key = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_SECRET_KEY);
    const iv = CryptoJS.enc.Utf8.parse(process.env.REACT_APP_IV);

    // Encrypt password
    const encrypted = CryptoJS.AES.encrypt(password, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }).toString(); // Important: convert to string

    const response = await instance.post("/deleteUser", {
      email: inputEmail,
      password: encrypted,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateFirmwareReaction = async (value) => {
  try {
    const response = await instance.post("/updateFirmwareUpdateReaction", {
      firmwareUpdateReaction: value,
    });
    return response.data;
  } catch (error) {
    return error;
  }
};

export const sendLoginVeirfyEmail = async (email) => {
  // console.log("email: ", email);
  try {
    const response = await instance.post("/sendLoginOtpEmail", {
      email: email,
    });
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error:", error?.response?.data || error.message);
    return {
      success: false,
      data: error?.response?.data?.data || error?.response?.data?.message,
    };
  }
};

export const verifyLoginUserWithOtp = async (email, otp, isRememberMe) => {
  try {
    // console.log("email: ", email, " otp: ", otp);
    const response = await instance.post("/verifyLoginUserWithOtp", {
      email: email,
      otp: otp,
      rememberMe: !!isRememberMe,
    });
    return response.data;
  } catch (error) {
    console.error("Error:", error?.response?.data || error.message);
    return { success: false, data: error?.response?.data?.data };
  }
};

export const resendLoginOtpEmail = async (email, otp) => {
  try {
    const response = await instance.post(`/resendLoginOtpEmail`, {
      email: email,
    });
    return response.data;
  } catch (error) {
    // Handle errors, and include an error message in the response
    return { success: false, message: error.response };
  }
};
