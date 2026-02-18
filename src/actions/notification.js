import { PushNotifications } from "@capacitor/push-notifications";
import { userProfile } from "./userActions";

export const registerPushNotifications = async () => {
  // console.log("Initializing push notification registration");

  // Request permission for push notifications
  const permissionStatus = await PushNotifications.requestPermissions();
  // console.log("Permission status:", permissionStatus);

  if (permissionStatus.receive === "granted") {
    await PushNotifications.register();

    // Handle successful registration and get the FCM token
    PushNotifications.addListener("registration", async (token) => {
      // console.log('Push registration success, token:', token.value);
      // const email = localStorage.getItem("email");
      // Get email from userProfile API instead of localStorage
      let email = null;
      try {
        const profileResponse = await userProfile();
        // console.log("Profile response:", profileResponse);
        if (profileResponse && profileResponse.data && profileResponse.data.email) {
          email = profileResponse.data.email;
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
      }

      // Send the token to your backend for sending notifications
      if (email) {
        // console.log('Retrieved email from userProfile API:', email);

        // Send the token and email to your backend
        try {
          const response = await fetch(
             `${process.env.REACT_APP_SOCKET_URL}/save-token`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: token.value, email }),
            }
          );

          if (response.ok) {
            // console.log('Token and email saved successfully');
          } else {
            console.error(
              "Failed to save token and email:",
              response.statusText
            );
          }
        } catch (err) {
          console.error("Error saving token and email:", err);
        }
      } else {
        console.warn("No email found from userProfile API");
      }
    });
  } else {
    console.warn("Push notifications permission not granted");
  }

  // Handle incoming notifications
  PushNotifications.addListener("pushNotificationReceived", (notification) => {
    // console.log('Push notification received:', notification);
  });

  // Handle notifications tapped by the user
  PushNotifications.addListener(
    "pushNotificationActionPerformed",
    (notification) => {
      // console.log('Push notification action performed', notification);
    }
  );
};
