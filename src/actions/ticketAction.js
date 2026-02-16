import axios from "axios";
import { Base64 } from "js-base64";
const baseURL = `${process.env.REACT_APP_BASE_URL}/api/ticket`;
// const baseURL=`http://192.168.5.124:5000/api/ticket`;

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

export const createTicket = async (finalData) => {
    try {
        const response = await instance.post("/", finalData);
        return response.data;
    } catch (error) {
        console.error("Error creating ticket:", error);
        throw error;
    }
};


export const getAllTicket = async () => {
    try {
        const response = await instance.get("/");
        return response.data;
    } catch (error) {
        console.error("Error fetching tickets:", error);
        throw error;
    }
}


// export const getSupportResponse = async (query, customerId, conversationId) => {
//     console.log("call is here");
//     try {
//         const response = await instance.post("/chat",
//             {
//                 query_prompt: query,
//                 customer_id: customerId,
//                 conversation_id: conversationId,
//             }
//             // {
//             //     headers: { "Content-Type": "application/json" },
//             //     body: JSON.stringify({
//             //         query_prompt: query,
//             //         customer_id: customerId,
//             //         conversation_id: conversationId,
//             //     }),
//             // }
//         );
//         console.log("returning: ", response.data);
//         return response.data;
//     } catch (error) {
//         console.error("Error fetching tickets:", error);
//         throw error;
//     }
// }

// keep your existing function


export const checkSoftware = async (deviceId, sessionId) => {
    try {
        const response = await instance.post("/software_check", {
            deviceId,
            conversation_id: sessionId,
        });
        return response.data;
    } catch (error) {
        console.error("Error checking software:", error);
        throw error;
    }
}




export const gptCreateSupportTicket = async (finalData) => {
    try {
        const response = await instance.post("/create_ticket", finalData);
        return response.data;
    } catch (error) {
        console.error("Error creating ticket:", error);
        throw error;
    }
};