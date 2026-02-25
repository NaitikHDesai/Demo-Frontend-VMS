import { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function useAndroidBackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const lastBackPress = useRef(0);

  useEffect(() => {
    let removeListener;

    const setupBackHandler = async () => {
      try {
        const { Capacitor } = await import("@capacitor/core");
        const { App } = await import("@capacitor/app");

        // Only run on Android
        if (Capacitor.getPlatform() !== "android") return;

        const listener = await App.addListener("backButton", () => {
          const path = location.pathname;

          const isRootScreen =
            path === "/dashboard" || path === "/login";

          // If NOT root → go back normally
          if (!isRootScreen) {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate("/dashboard", { replace: true });
            }
            return;
          }

          // If root screen → double press to exit
          const now = Date.now();

          if (now - lastBackPress.current < 2000) {
            App.exitApp();
          } else {
            lastBackPress.current = now;
            console.log("Press back again to exit");

            // Optional: You can replace this with a Toast
            // Example if using Ionic:
            // showToast("Press back again to exit");
          }
        });

        removeListener = listener.remove;
      } catch (error) {
        console.error("Back button setup failed:", error);
      }
    };

    setupBackHandler();

    return () => {
      if (removeListener) removeListener();
    };
  }, [navigate, location]);
}