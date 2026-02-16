// src/context/AlertContext.js
import React, { createContext, useContext, useState } from "react";

const AlertContext = createContext();

export const AlertProvider = ({ children }) => {
  const [alertCount, setAlertCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

  const addNotification = (notification) => {
    setNotifications((prev) => [notification, ...prev]);
    setAlertCount((prev) => (prev < 99 ? prev + 1 : 100)); // Use 100 to indicate "99+"
  };
  

  const resetAlertCount = () => setAlertCount(0);

  const clearAlerts = () => {
    setAlertCount(0);
    setNotifications([]);
  };

  return (
    <AlertContext.Provider
      value={{
        alertCount,
        notifications,
        addNotification,
        resetAlertCount,
        clearAlerts, // Expose the new function
      }}
    >
      {children}
    </AlertContext.Provider>
  );
};

export const useAlert = () => useContext(AlertContext);
