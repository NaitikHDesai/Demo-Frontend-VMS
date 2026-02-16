// src/components/GoogleButton.js
import { useEffect, useState, useRef } from "react";
import { SocialLogin } from "@capgo/capacitor-social-login";
import { Capacitor } from "@capacitor/core";
import { Button, useToast } from "@chakra-ui/react";
import { googleLogin } from "../actions/userActions";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";

const GoogleButton = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const platform = Capacitor.getPlatform();

  const webClickTriggerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);

  const showToast = (msg, status) => {
    toast({
      description: msg,
      status,
      duration: 2000,
      position: "bottom-left",
      isClosable: true,
    });
  };

  useEffect(() => {
      

    
    let googleLoginWrapper = null;
    const webClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

    const initializeGoogleLogin = async () => {
      if (platform === "android" || platform === "ios") {
        return null;
        try {
          await SocialLogin.initialize({
            google: { webClientId, scopes: ["profile", "email"] },
          });
          console.log("Mobile SocialLogin initialized.");
        } catch (err) {
          console.error("Failed to initialize SocialLogin:", err);
          showToast("Mobile login setup failed.", "error");
        } finally {
          setIsLoading(false);
        }
      } else {
        // Web flow
        if (window.google) {
          window.google.accounts.id.initialize({
            client_id: webClientId,
            callback: async (credentialResponse) => {
              await handleGoogleLogin(credentialResponse.credential, "web");
            },
          });

          googleLoginWrapper = document.createElement("div");
          googleLoginWrapper.style.position = "absolute";
          googleLoginWrapper.style.top = "-9999px";
          googleLoginWrapper.style.left = "-9999px";
          document.body.appendChild(googleLoginWrapper);

          window.google.accounts.id.renderButton(googleLoginWrapper, {
            type: "icon",
            size: "medium",
          });

          const googleLoginWrapperButton =
            googleLoginWrapper.querySelector("div[role=button]");
          if (googleLoginWrapperButton) {
            webClickTriggerRef.current = () => googleLoginWrapperButton.click();
            // console.log("Web: Hidden GIS button established.");
          }
        } else {
          console.warn("Google Identity Services not yet loaded.");
        }
        setIsLoading(false);
      }
    };

    initializeGoogleLogin();

    return () => {
      if (googleLoginWrapper && platform === "web") {
        googleLoginWrapper.remove();
      }
    };
  }, []);

  const handleGoogleLogin = async (tokenId, platformType) => {
    try {
      const response = await googleLogin({
        credential: tokenId,
        platform: platformType,
      });

      if (response.success) {
        showToast("Logged in successfully!", "success");
        navigate("/dashboard");
      } else {
        showToast(response.data || "Login failed", "error");
      }
    } catch (err) {
      console.error("Google login error:", err);
      showToast("An authentication error occurred.", "error");
    }
  };

  const handleButtonClick = async () => {
    if (isLoading) {
      showToast("Login is still initializing, please wait.", "warning");
      return;
    }

    if (platform === "android" || platform === "ios") {
      try {
        const user = await SocialLogin.login({ provider: "google" });
        const tokenId = user?.result?.idToken;
        if (tokenId) {
          await handleGoogleLogin(tokenId, platform);
        } else {
          showToast("Login failed: Missing token.", "error");
        }
      } catch (err) {
        console.error(err);
        showToast("Mobile login failed.", "error");
      }
    } else {
      if (webClickTriggerRef.current) {
        webClickTriggerRef.current();
      } else {
        showToast("Web sign-in failed to initialize.", "error");
      }
    }
  };
  return (
    <Button
      onClick={handleButtonClick}
      isDisabled={isLoading}
      variant="outline"
      borderRadius="md"
      _hover={{ bg: "transparent" }}
      _focus={{ boxShadow: "none" }}
      width="full"
      leftIcon={<FcGoogle size="24px" />}
      display={{base:'none',md:'none',lg:'Flex'}}
    >
      Continue with Google
    </Button>
  );
};

export default GoogleButton;
