import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifytok } from "../actions/userActions";

const ProtectedRoute = ({ children }) => {
  const navigate = useNavigate();
  const [isVerified, setIsVerified] = useState(null); // null: loading, true: verified, false: not verified

  useEffect(() => {
    const checkLoginStatus = async () => {
      const verifyToken = await verifytok();
      // console.log("verifyTok", verifyToken);

      if (verifyToken === null) {
        setIsVerified(false);
        localStorage.clear();
        navigate("/login");
      } else {
        setIsVerified(true);
      }
    };

    checkLoginStatus();
  }, [navigate]);

  if (isVerified === null) {
    // Optional: Show a loader while verifying
    return <div>Loading...</div>;
  }

  return isVerified ? children : null; // Render children if verified, otherwise null
};

export default ProtectedRoute;
