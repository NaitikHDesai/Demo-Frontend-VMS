// src/hooks/useDeviceAccessControl.js

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../actions/userActions";

export default function useDeviceAccessControl({
  isLoginPage,
  isMobile,
}) {
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const checkDevice = async () => {
      try {
        const role = localStorage.getItem("role");

        if (!role) return;
        if (isLoginPage) return;
        if (isMobile) return;

        const { UAParser } = await import("ua-parser-js");

        if (!isMounted) return;

        const parser = new UAParser();
        const deviceType = parser.getDevice().type || "desktop";

        // If role is "app" and user is on desktop → force logout
        if (role === "app" && deviceType === "desktop") {
          logout();
          navigate("/login", { replace: true });
        }
      } catch (error) {
        console.error("Device access control error:", error);
      }
    };

    checkDevice();

    return () => {
      isMounted = false;
    };
  }, [isLoginPage, isMobile, navigate]);
}