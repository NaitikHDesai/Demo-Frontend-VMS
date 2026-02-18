import React, { useEffect, useState } from "react";
import {
    Box,
    VStack,
    HStack,
    Text,
    Input,
    Button,
    FormControl,
    FormLabel,
    Flex,
    Spinner,
    Image,
    useColorModeValue,
    useToast,
    Tooltip,
} from "@chakra-ui/react";
import { edgeEvent } from "../actions/settingsActions";
import theme from "../theme";

const SearchAlertsPanel = ({ device, deviceId, onAlertSelect }) => {
    const toast = useToast();

    // Get current IST date
    const getCurrentISTDate = () => {
        const now = new Date();
        const options = {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        };
        const formattedDate = now.toLocaleDateString("en-IN", options);
        return formattedDate.split("/").reverse().join("-");
    };

    // State
    const [alertSearchDate, setAlertSearchDate] = useState(getCurrentISTDate());
    const [alertFromTime, setAlertFromTime] = useState("00:00:00");
    const [alertToTime, setAlertToTime] = useState("23:59:59");
    const [alertEvents, setAlertEvents] = useState([]);
    const [alertLoading, setAlertLoading] = useState(true);
    const [alertCameraToken, setAlertCameraToken] = useState("");

    // Colors
    const textColor = useColorModeValue(
        "custom.lightModeText",
        "custom.darkModeText"
    );
    const secondaryTextColor = useColorModeValue(
        theme.colors.custom.lightSecondaryText,
        theme.colors.custom.darkSecondaryText
    );
    const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
    const borderColor = useColorModeValue(
        "custom.lightModalBorder",
        "custom.darkModalBorder"
    );
    const focusColor = useColorModeValue("#4E5258", "#A3AEBD");
    const spinnerColor = useColorModeValue(
        theme.colors.custom.darkModePrimary,
        theme.colors.custom.primary
    );
    const panelBg = useColorModeValue(
        theme.colors.custom.lightModeBg,
        theme.colors.custom.darkModeBg
    );
    const alertCardBg = useColorModeValue("white", "gray.700");
    const alertCardHoverBg = useColorModeValue("gray.50", "gray.600");
    const tooltipBg = useColorModeValue("gray.800", "gray.200");
    const tooltipColor = useColorModeValue("white", "gray.800");

    // Event type colors
    const alertEventColors = {
        "MOTION": "#A689FA",
        "HD": "#E87BF9",
        "FD": "#FDDF49",
        "LINECROSS": "#E7B008",
        "REGIONENTER": "#FF6262",
        "REGIONEXIT": "#FF6262",
        "INTRUDE": "#4CAF50",
        "UNATTENDED": "#FDBA72",
        "OBJREMOVE": "#7ED4FC",
    };

    // Event type labels for tooltips
    const eventTypeLabels = {
        MOTION: "Motion Detection",
        HD: "Human Detection",
        FD: "Face Detection",
        REGIONENTER: "Region Enter",
        REGIONEXIT: "Region Exit",
        LINECROSS: "Line Cross",
        UNATTENDED: "Unattended",
        OBJREMOVE: "Object Remove",
        INTRUDE: "Intrude",
        ARCIS: "Arcis",
    };

    const showToast = (msg, status) => {
        toast({
            description: msg,
            status: status,
            duration: 1500,
            position: "bottom-center",
            isClosable: true,
        });
    };

    // Fetch alerts
    const fetchAlerts = async () => {
        setAlertLoading(true);
        try {
            const p2porigin = device.p2purl || "torqueverse.dev";
            const response = await edgeEvent(
                deviceId,
                1,
                alertSearchDate,
                p2porigin,
                "0x7e032",
                2000,
                alertFromTime,
                alertToTime
            );

            if (response?.Item && Array.isArray(response.Item)) {
                setAlertEvents(response.Item);
                if (response.token) {
                    setAlertCameraToken(response.token);
                }
            } else {
                setAlertEvents([]);
            }
        } catch (error) {
            console.error("Failed to fetch alerts:", error);
            setAlertEvents([]);
            showToast("Failed to fetch alerts", "error");
        } finally {
            setAlertLoading(false);
        }
    };

    // Handle alert click
    const handleAlertClick = (alert) => {
        const p2porigin = device.p2purl || "torqueverse.dev";
        const url = `https://${device.deviceId}.${p2porigin}/flv/pb?pb_${alert.TimeStart}_${alert.TimeEnd}_ch0_0.flv?verify=${alertCameraToken}`;
        if (onAlertSelect) {
            onAlertSelect(url, alert);
        }
        // showToast("Playing selected alert", "success");
    };

    // Format helpers
    const formatAlertTime = (timestamp) => {
        if (!timestamp) return "N/A";
        const offsetMs = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in ms
        const date = new Date(timestamp * 1000 - offsetMs);
        const options = {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
        };
        return date.toLocaleString("en-IN", options);
    };

    const formatAlertDate = (timestamp) => {
        if (!timestamp) return "N/A";
        const date = new Date(timestamp * 1000);
        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAlerts();
        }, 1500);

        return () => clearTimeout(timer);
    }, []);


    return (
        <Box
            w={{ base: "100%", lg: "240px", xl: "280px", "2xl": "320px" }}
            minW={{ lg: "200px", xl: "240px", "2xl": "280px" }}
            maxW={{ lg: "260px", xl: "300px", "2xl": "350px" }}
            maxH={"78vh"}
            minH={"78vh"}
            boxShadow="1px 2px 20px 1px rgba(0, 0, 0, 0.25)"
            bg={panelBg}
            p={{ lg: 3, xl: 4 }}
            display={{ base: "none", lg: "flex" }}
            flexDirection="column"
            flexShrink={0}
            borderRadius={"8px"}
            overflow="hidden"
        >
            {/* Fixed Header Section */}
            <Box flexShrink={0}>
                <Text fontSize={{ lg: "sm", xl: "md" }} fontWeight="bold" color={textColor} mb={{ lg: 2, xl: 4 }} textAlign={"center"}>
                    Search Events
                </Text>

                <Box
                    p={0}
                    mt={-2}
                    borderBottomWidth="2px"
                    borderBottomStyle="solid"
                    borderColor={borderColor}
                />

                <VStack spacing={{ lg: 2, xl: 4 }} align="stretch" mt={{ lg: 2, xl: 3 }}>
                    {/* Date Picker */}
                    <FormControl>
                        <FormLabel fontSize={{ lg: "xs", xl: "sm" }} fontWeight="bold" color={textColor}>
                            Select Date
                        </FormLabel>
                        <Input
                            type="date"
                            max={new Date().toISOString().split("T")[0]}
                            value={alertSearchDate}
                            onChange={(e) => setAlertSearchDate(e.target.value)}
                            borderRadius="md"
                            border="1px solid"
                            borderColor={secondaryTextColor}
                            color={textColor}
                            size="sm"
                            _focus={{
                                borderColor: focusColor,
                                boxShadow: `0 0 0 0.35px ${focusColor}`,
                            }}
                        />
                    </FormControl>

                    {/* Time Range - Compact inline layout */}
                    <Flex gap={2} flexWrap="wrap">
                        <FormControl flex="1" minW="100px">
                            <FormLabel fontSize={{ lg: "xs", xl: "sm" }} fontWeight="bold" color={textColor} mb={1}>
                                From
                            </FormLabel>
                            <Input
                                type="time"
                                step="1"
                                value={alertFromTime}
                                onChange={(e) => setAlertFromTime(e.target.value)}
                                borderRadius="md"
                                border="1px solid"
                                borderColor={secondaryTextColor}
                                color={textColor}
                                size="xs"
                                fontSize="xs"
                                _focus={{
                                    borderColor: focusColor,
                                    boxShadow: `0 0 0 0.35px ${focusColor}`,
                                }}
                            />
                        </FormControl>
                        <FormControl flex="1" minW="100px">
                            <FormLabel fontSize={{ lg: "xs", xl: "sm" }} fontWeight="bold" color={textColor} mb={1}>
                                To
                            </FormLabel>
                            <Input
                                type="time"
                                step="1"
                                value={alertToTime}
                                onChange={(e) => setAlertToTime(e.target.value)}
                                borderRadius="md"
                                border="1px solid"
                                borderColor={secondaryTextColor}
                                color={textColor}
                                size="xs"
                                fontSize="xs"
                                _focus={{
                                    borderColor: focusColor,
                                    boxShadow: `0 0 0 0.35px ${focusColor}`,
                                }}
                            />
                        </FormControl>
                    </Flex>

                    {/* Search Button */}
                    <Button
                        bg={bgColor}
                        color={textColor}
                        size="sm"
                        onClick={fetchAlerts}
                        isLoading={alertLoading}
                        loadingText="Searching..."
                        _hover={{ opacity: 0.9 }}
                    >
                        Search
                    </Button>

                    <Box
                        mt={2}
                        borderBottomWidth="1px"
                        borderBottomStyle="solid"
                        borderColor={borderColor}
                    />
                </VStack>
            </Box>

            {/* Scrollable Alerts List */}
            <Box
                flex={1}
                overflowY="auto"
                mt={3}
                pr={1}
                css={{
                    "&::-webkit-scrollbar": {
                        width: "4px",
                    },
                    "&::-webkit-scrollbar-track": {
                        background: "transparent",
                    },
                    "&::-webkit-scrollbar-thumb": {
                        backgroundColor: theme.colors.custom.secondaryTextColor || "#888",
                        borderRadius: "8px",
                    },
                    "&::-webkit-scrollbar-thumb:hover": {
                        backgroundColor: "#555",
                    },
                }}
            >
                {alertLoading ? (
                    <Flex justify="center" py={8}>
                        <Spinner size="lg" color={spinnerColor} />
                    </Flex>
                ) : alertEvents.length > 0 ? (
                    <VStack spacing={0} align="stretch">
                        {alertEvents.map((alert, index) => (
                            <Box
                                key={`${alert.TimeStart}_${alert.TimeEnd}_${index}`}
                                p={2}
                                borderRadius="md"
                                // border="1px solid"
                                // borderColor={borderColor}
                                bg={panelBg}
                                cursor="pointer"
                                onClick={() => handleAlertClick(alert)}
                                _hover={{
                                    // bg: alertCardHoverBg,
                                    transform: "scale(1.02)",
                                }}
                                transition="all 0.2s"
                            >
                                <HStack spacing={2} align="center">
                                    {/* Event Type Color Dot */}
                                    <Box
                                        w={2}
                                        h={2}
                                        borderRadius="full"
                                        bg={alertEventColors[alert.Type] || "#FF4E3F"}
                                        flexShrink={0}
                                    />

                                    {/* Thumbnail */}
                                    <Image
                                        src={"/images/icon2.png"}
                                        alt="Alert thumbnail"
                                        boxSize={{ lg: "40px", xl: "50px", "2xl": "60px" }}
                                        objectFit="cover"
                                        borderRadius="md"
                                        fallbackSrc="./images/icon2.png"
                                        flexShrink={0}
                                        loading="lazy"
                                    />

                                    {/* Alert Details */}
                                    <VStack align="start" spacing={0} flex={1} minW={0}>
                                        <Text fontSize="xs" fontWeight="bold" color={textColor} noOfLines={1}>
                                            {device.cameraName || "Camera"}
                                        </Text>
                                        <VStack align="start" spacing={0} w="100%">
                                            <Text fontSize="xs" color={secondaryTextColor} noOfLines={1}>
                                                {formatAlertDate(alert.TimeStart)}
                                            </Text>
                                            <Text fontSize="xs" color={secondaryTextColor} noOfLines={1}>
                                                {formatAlertTime(alert.TimeStart)}
                                            </Text>
                                        </VStack>
                                        <Tooltip
                                            label={eventTypeLabels[alert.Type] || alert.Type || "Event"}
                                            hasArrow
                                            placement="top"
                                            bg={tooltipBg}
                                            color={tooltipColor}
                                            fontSize="xs"
                                            px={3}
                                            py={2}
                                            borderRadius="md"
                                            boxShadow="lg"
                                            openDelay={300}
                                            closeOnClick={false}
                                        >
                                            <Text
                                                fontSize="xs"
                                                color={alertEventColors[alert.Type] || textColor}
                                                fontWeight="medium"
                                                cursor="help"
                                                transition="all 0.2s"
                                                _hover={{
                                                    textDecoration: "underline",
                                                    textDecorationStyle: "dotted",
                                                    textUnderlineOffset: "2px",
                                                }}
                                            >
                                                {alert.Type || "Event"}
                                            </Text>
                                        </Tooltip>
                                    </VStack>
                                </HStack>
                            </Box>
                        ))}
                    </VStack>
                ) : (
                    <Flex
                        direction="column"
                        align="center"
                        justify="center"
                        py={8}
                        color={secondaryTextColor}
                    >
                        <Text fontSize="sm" fontWeight="medium">
                            No events found
                        </Text>
                        <Text fontSize="xs" mt={1}>
                            Try a different date or time range
                        </Text>
                    </Flex>
                )}
            </Box>
        </Box >
    );
};

export default SearchAlertsPanel;
