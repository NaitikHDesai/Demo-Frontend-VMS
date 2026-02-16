import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  Button,
  Box,
  Text,
  Flex,
  FormControl,
  FormLabel,
  Select,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";
import { Base64 } from "js-base64";

const AreaCanvas = ({
  isOpen,
  onClose,
  onCanvasData,
  existingCoordinates,
  existingDirection,
  existingAction,
  deviceId,
}) => {
  // console.log(existingCoordinates, existingDirection, existingAction, deviceId);
  const [canvasElement, setCanvasElement] = useState(null);
  const imgRef = useRef(null);
  const imgLoadedRef = useRef(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [points, setPoints] = useState([]);
  const [drawPointNum, setDrawPointNum] = useState(0);

  const g_usr = "admin";
  const g_pwd = "";
  const imgAuth = Base64.encode(`${g_usr}:${g_pwd}`);

  const setCanvasRef = useCallback((element) => {
    setCanvasElement(element);
  }, []);

  const isCentered = useBreakpointValue({
    base: true, // center on mobile
    md: true, // center on tablets
    lg: false, // disable center on desktop and larger
  });

  // Function to map API values to Select options
  const mapAction = (action) => {
    const actionMap = {
      Inside: "Inside",
      EnterOrExit: "EnterOrExit",
    };
    return actionMap[action] || "Inside"; // Default to 'Inside'
  };

  const mapDirection = (direction) => {
    const directionMap = {
      Enter: "Enter",
      Exit: "Exit",
      EnterOrExit: "EnterOrExit",
    };
    return directionMap[direction] || "Enter"; // Default to 'Enter'
  };

  const [direction, setDirection] = useState(mapDirection(existingDirection));
  const [action, setAction] = useState(mapAction(existingAction));

  useEffect(() => {
    setDirection(mapDirection(existingDirection));
    setAction(mapAction(existingAction));
  }, [existingDirection, existingAction]);

  useEffect(() => {
    if (canvasElement && !imgLoadedRef.current) {
      const ctx = canvasElement.getContext("2d");
      const img = new Image();
      imgRef.current = img;
      const imgUrl = `https://${deviceId}.torqueverse.dev/snapshot?r=${Math.random()}&auth=${imgAuth}`;

      img.src = imgUrl;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvasElement.width, canvasElement.height);
        setImgLoaded(true);
        imgLoadedRef.current = true; // Mark image as loaded

        if (existingCoordinates && existingCoordinates.length === 4) {
          const canvasWidth = canvasElement.width;
          const canvasHeight = canvasElement.height;
          const actualWidth = 10000; // Replace with the actual image width
          const actualHeight = 10000; // Replace with the actual image height

          const scaledPoints = existingCoordinates.map(([x, y]) => ({
            x: (x / actualWidth) * canvasWidth,
            y: (y / actualHeight) * canvasHeight,
          }));

          setPoints(scaledPoints);
          setDrawPointNum(4);

          drawPolygon(ctx, scaledPoints);
        }
      };
    } else if (canvasElement && imgLoadedRef.current) {
      const ctx = canvasElement.getContext("2d");
      ctx.drawImage(
        imgRef.current,
        0,
        0,
        canvasElement.width,
        canvasElement.height
      );
      if (existingCoordinates && existingCoordinates.length === 4) {
        const canvasWidth = canvasElement.width;
        const canvasHeight = canvasElement.height;
        const actualWidth = 10000; // Replace with the actual image width
        const actualHeight = 10000; // Replace with the actual image height

        const scaledPoints = existingCoordinates.map(([x, y]) => ({
          x: (x / actualWidth) * canvasWidth,
          y: (y / actualHeight) * canvasHeight,
        }));

        setPoints(scaledPoints);
        setDrawPointNum(4);

        drawPolygon(ctx, scaledPoints);
      }
    }
  }, [canvasElement, imgAuth, existingCoordinates]);

  const drawPolygon = (ctx, points) => {
    if (points.length > 1) {
      ctx.beginPath();
      points.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.closePath();
      ctx.strokeStyle = "yellow";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };

  const redraw = () => {
    const ctx = canvasElement.getContext("2d");
    ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    if (imgRef.current) {
      ctx.drawImage(
        imgRef.current,
        0,
        0,
        canvasElement.width,
        canvasElement.height
      );
    }
    if (points.length === 4) {
      drawPolygon(ctx, points);
    }
  };

  const handleMouseDown = (e) => {
    const rect = canvasElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setPoints((prevPoints) => [...prevPoints, { x, y }]);
    setDrawPointNum((prev) => prev + 1);

    if (drawPointNum === 3) {
      const canvasWidth = canvasElement.width;
      const canvasHeight = canvasElement.height;
      const actualWidth = 10000; // Replace with the actual image width
      const actualHeight = 10000; // Replace with the actual image height

      const detectLine = [...points, { x, y }].map((point) => [
        (point.x / canvasWidth) * actualWidth,
        (point.y / canvasHeight) * actualHeight,
      ]);

      setPoints((prevPoints) => [...prevPoints, { x, y }]);
      setDrawPointNum(4);
      onCanvasData(detectLine, direction, action);
    }
  };

  const handleMouseMove = (e) => {
    if (drawPointNum < 4) {
      const rect = canvasElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const currentPoints = [...points, { x, y }];
      redraw();
      const ctx = canvasElement.getContext("2d");
      drawPolygon(ctx, currentPoints);
    }
  };

  const handleClearPaint = () => {
    setDrawPointNum(0);
    setPoints([]);
    redraw();
  };

  const handleDirectionChange = (event) => {
    setDirection(event.target.value);
  };

  const handleActionChange = (event) => {
    setAction(event.target.value);
  };

  const [canvasSize, setCanvasSize] = useState({ width: 1280, height: 720 });
  const [modalSize, setModalSize] = useState("full");

  useEffect(() => {
    const updateCanvasSize = () => {
      const isMobile = window.innerWidth < 992;
      if (isMobile) {
        const newWidth = window.innerWidth * 0.8;
        const aspectRatio = 16 / 9;
        setCanvasSize({
          width: newWidth,
          height: newWidth / aspectRatio,
        });
        setModalSize("xxl");
      } else {
        setCanvasSize({ width: 1280, height: 720 });
        setModalSize("full");
      }
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);
    return () => window.removeEventListener("resize", updateCanvasSize);
  }, []);

  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);

  const handleClose = () => {
    const canvasWidth = canvasElement.width;
    const canvasHeight = canvasElement.height;
    const actualWidth = 10000;
    const actualHeight = 10000;

    const detectLine = points.map((point) => [
      (point.x / canvasWidth) * actualWidth,
      (point.y / canvasHeight) * actualHeight,
    ]);

    onCanvasData(detectLine, direction, action);
    onClose(); // Assuming this is your function to close the modal
  };

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size={modalSize}
      isCentered={isCentered}
    >
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent boxShadow={modalBoxShadow} w={{ base: "90%", md: "100%" }}>
        <ModalHeader fontSize={{ base: "md", md: "xl", lg: "2xl" }}>
          Draw Properly Area Detection
        </ModalHeader>
        <ModalCloseButton onClick={handleClose} />
        <ModalBody>
          <Flex direction="row" align="center" gap={4}>
            <FormControl display="flex" alignItems="center">
              <FormLabel marginBottom="0">Action</FormLabel>
              <Select
                width="auto"
                onChange={handleActionChange}
                value={action}
                pt={2}
              >
                <option value="Inside">Inside</option>
                <option value="EnterOrExit">Enter Or Exit</option>
              </Select>
            </FormControl>
          </Flex>
          <Flex direction="row" align="center" gap={4}>
            <FormControl display="flex" alignItems="center">
              <FormLabel marginBottom="0">Direction</FormLabel>
              <Select
                width="auto"
                onChange={handleDirectionChange}
                value={direction}
                pt={2}
              >
                <option value="Enter">Enter</option>
                <option value="Exit">Exit</option>
                <option value="EnterOrExit">Enter Or Exit</option>
              </Select>
            </FormControl>
          </Flex>
          <canvas
            id="Lcd_image"
            ref={setCanvasRef}
            width={canvasSize.width}
            height={canvasSize.height}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            style={{
              width: `${canvasSize.width}px`,
              height: `${canvasSize.height}px`,
              position: "relative",
              // top: topPadding,
              border: "1px solid black",
            }}
          />
          {!imgLoaded && (
            <Box mt={4}>
              <Text>Loading image...</Text>
            </Box>
          )}
          <Box mt={4}>
            <Button colorScheme="red" onClick={handleClearPaint}>
              Clear Paint Area
            </Button>
          </Box>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default AreaCanvas;
