import { useBreakpointValue } from "@chakra-ui/react";
import React, { useState } from "react";
import QrScanner from "react-qr-scanner";

function QRCodeScanner({ onScanSuccess }) {
  const [scannedData, setScannedData] = useState(null);

  // Detect if current screen is mobile-sized
  const isMobile = useBreakpointValue({
    base: true,
    md: true,
    lg: false,
  });

  const handleScan = (data) => {
    if (data && !scannedData) {
      const onlyUID = data.text?.match(/UID:\s*([^\s]+)/)?.[1] || data.text;
      setScannedData(onlyUID);
      onScanSuccess(onlyUID);
    }
  };

  const handleError = (err) => {
    console.error("QR Scan Error:", err);
  };

  return (
    <div>
      <QrScanner
        delay={300}
        onError={handleError}
        onScan={handleScan}
        style={{ width: "100%" }}
        // constraints={cameraConstraints}
        constraints={{
          video: {
            facingMode: isMobile ? "environment" : "user", // 'environment' for rear, 'user' for front
          },
        }}
      />
    </div>
  );
}

export default QRCodeScanner;
