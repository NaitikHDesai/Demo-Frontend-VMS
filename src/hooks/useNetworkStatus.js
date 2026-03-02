// src/hooks/useNetworkStatus.js

import { useEffect, useState } from "react";
import { Network } from "@capacitor/network";

export default function useNetworkStatus() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let removeListener;

    const init = async () => {
      try {
        const status = await Network.getStatus();
        setIsOffline(!status.connected);

        const listener = await Network.addListener(
          "networkStatusChange",
          (status) => {
            setIsOffline(!status.connected);
          }
        );

        removeListener = listener.remove;
      } catch (error) {
        console.error("Network listener error:", error);
      }
    };

    init();

    return () => {
      if (removeListener) removeListener();
    };
  }, []);

  return isOffline;
}