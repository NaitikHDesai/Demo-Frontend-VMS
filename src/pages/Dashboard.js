import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Grid,
  Image,
  Skeleton,
  SkeletonText,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useBreakpointValue,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import CustomCard from "../components/CustomCard";
import { BsCurrencyDollar } from "react-icons/bs";
import CameraStatusChart from "../components/CameraStatusChart";
import { SiOpenai } from "react-icons/si";
import { dashboardData } from "../actions/cameraActions";
import MobileHeader from "../components/MobileHeader";
import {
  getFutureEvents,
  getGptActivatedCameras,
  deactivateGpt,
  getScheduledAlert,
  deactivateScheduledAlert,
} from "../actions/aiActions";
import { useNavigate } from "react-router-dom";
import FirmwareUpdateNotificationModal from "../components/Modals/FirmwareUpdateNotificationModal";
import EnterMobileNumberModal from "../components/Modals/EnterMobileNumberModel";
import theme from "../theme"
import DeactivateGptModal from "../components/Modals/DeactivateGptModal";

const Dashboard = () => {
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const {
    isOpen: isMobileModalOpen,
    onOpen: onMobileModalOpen,
    onClose: onMobileModalClose,
  } = useDisclosure();

  const bannerSrc = useBreakpointValue({
    base: "./images/mobileBanners.webp", // for mobile
    md: "./images/DashboardBanner.webp", // for medium
    lg: "./images/DashboardBanner.webp", // for large
  });

  const [totalCameras, setTotalCameras] = useState(0);
  const [onlineCamera, setOnlineCamera] = useState(0);
  const [offlineCamera, setOfflineCamera] = useState(0);
  const [sharedCamera, setSharedCamera] = useState(0);
  const [sharedDetails, setSharedDetails] = useState()
  const [aiCamera, setAiCamera] = useState(0);
  const [futureEvents, setFutureEvents] = useState([]);
  const [scheduledAlert, setScheduledAlert] = useState([]);
  const [aiGptActivatedCameras, setAiGptActivatedCameras] = useState([]);
  const [firmwareUpdateStatus, setFirmwareUpdateStatus] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const {
    isOpen: isDeactivateGptOpen,
    onOpen: onDeactivateGptOpen,
    onClose: onDeactivateGptClose,
  } = useDisclosure();

  const [selectedGptCamera, setSelectedGptCamera] = useState(null);

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const textReverseColor = useColorModeValue(
    "custom.darkModeText",
    "custom.lightModeText"
  );

  const tableBorderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const tableHeaderColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const redColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const response = await dashboardData();
      // console.log("dashboardData", response);
      setTotalCameras(response.data.totalCamera);
      setOnlineCamera(response.data.totalOnlineCameras);
      setOfflineCamera(response.data.totalOfflineCameras);
      setSharedCamera(response.data.totalSharedCameras);
      setMobileNumber(response.data.mobile);
      setSharedDetails(response.data.sharedCameras)
      // setAiCamera(response.data.totalAiCamera || 0);
      if (!response.data.mobile) {
        onMobileModalOpen();
      }
      if (response.data.firmwareUpdateReaction === null) {
        setFirmwareUpdateStatus(response.data.firmwareUpdateReaction);
        onOpen();
      }
      // console.log("dashboardData", response);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsLoading(false);
    }
  };

  // fetch ai future alerts

  const handleFetchFuture = async () => {
    try {
      const response = await getFutureEvents();
      setFutureEvents(response.data);
    } catch (error) {
      console.log("error", error);
    }
  };

  const handleScheduledAlert = async () => {
    try {
      const response = await getScheduledAlert();
      setScheduledAlert(response.data.response);
      // console.log("handleScheduledAlert", response);
    } catch (error) {
      console.log("error", error);
    }
  };

  const handleDeactivateScheduledAlert = async (alertId) => {
    try {
      const response = await deactivateScheduledAlert(alertId);
      toast({
        description: "Successfully Deactivated",
        duration: 1500,
        isClosable: true,
      });
      handleScheduledAlert();
    } catch (error) {
      toast({
        title: "Failed to deactivate",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      console.log("error", error);
    }
  };

  const [isAiLoading, setIsAiLoading] = useState(false);
  const handleAiGptActivatedCameras = async () => {
    setIsAiLoading(true);
    try {
      const response = await getGptActivatedCameras();
      setAiCamera(response.count || 0);
      setAiGptActivatedCameras(response.running_cameras);
      setIsAiLoading(false);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleDeactivateGpt = async (deviceId) => {
    try {
      const response = await deactivateGpt(deviceId);
      toast({
        description: "Successfully Deactivated",
        status: "success",
        duration: 1500,
        isClosable: true,
      });
      handleAiGptActivatedCameras();
    } catch (error) {
      toast({
        title: "Failed to deactivate",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      console.log("error", error);
    }
  };

  // UseEffect
  useEffect(() => {
    fetchDashboardData();
    handleFetchFuture();
    handleScheduledAlert();
    handleAiGptActivatedCameras();
  }, []);

  const data = [
    {
      cameraName: "Basement gate no. 4",
      deviceId: "41515-5151-515",
      date: "24/10/2024",
    },
  ];

  const bgColor = useColorModeValue("custom.lightModeBg", "custom.darkModeBg");

  const navigate = useNavigate();

  const handleSubscription = () => {
    navigate("/subscription");
  };

  return (
    <Box p={3} maxW="1440px" mx="auto"
    //  mb={{ base: "20", md: "5" }}
    >
      {/* Mobile Header */}
      <MobileHeader title="Dashboard" />
      {isLoading ? (
        <Box
          height="23vh"   // or 70vh, 60vh whatever fits UI
          display={{ base: "block", md: "none" }}
          mt={10}
        >
          <SkeletonText
            mb="2"
            noOfLines={3}
            spacing="2"
            skeletonHeight="2"
          />
          <Skeleton height="75%" borderRadius="md" />
        </Box>

      ) : (
        <Box
          display={{ base: "block", md: "none" }}
          mt={{ base: "12", md: "7", lg: "0" }}
        >
          <Text fontSize={"16px"} fontWeight={"700"} color={textColor}>
            {" "}
            All Camera Status{" "}
          </Text>
          <CameraStatusChart
            onlineCamera={onlineCamera}
            offlineCamera={offlineCamera}
          />
          <Text fontSize={"14px"} mt={-7}>
            {" "}
            Total Number of Cameras{" "}
          </Text>
        </Box>
      )}

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexDirection={{ base: "column", md: "row" }}
        gap={{ base: 4, md: 6 }}
        mt={{ base: "12", md: "24", lg: "0" }}
        mb={{ base: "-6", md: "-6", lg: "2" }}
      >
        <Text
          display={{ base: "none", md: "none", lg: "block" }}
          fontSize={{ base: "lg", md: "lg", lg: "2xl" }}
          fontWeight="bold"
          textAlign={{ base: "center", md: "left" }}
        >
          Dashboard
        </Text>

        {/* <Flex justifyContent={"space-between"} gap={4}>
          <Select
            value={selectedEventType}
            onChange={handleEventTypeChange}
            placeholder="Select Event Type"
          >
            {reports.eventTypeCounts &&
              Object.keys(reports.eventTypeCounts).map((eventType) => (
                <option key={eventType} value={eventType}>
                  {eventType}
                </option>
              ))}
          </Select>

          <Select
            placeholder="Select Device"
            value={selectedDevice}
            onChange={handleDeviceChange}
          // width={{ base: "full", md: "225px" }}
          >
            {cameras.map((camera) => (
              <option key={camera.deviceId} value={camera.deviceId}>
                {camera.deviceId}
              </option>
            ))}
          </Select>

          <Popover>
            <PopoverTrigger>
              <IconButton
                aria-label="Select Date"
                icon={<CalendarIcon />}
                variant="outline"
                colorScheme="teal"
              />
            </PopoverTrigger>
            <PopoverContent>
              <PopoverArrow />
              <PopoverBody>
                <DatePicker
                  selected={selectedDate}
                  onChange={handleDateChange}
                  inline
                />
              </PopoverBody>
            </PopoverContent>
          </Popover>
        </Flex> */}
      </Box>

      <Grid
        width="100%"
        templateColumns={{
          base: "repeat(2, 1fr)",
          sm: "repeat(2, 1fr)",
          md: "repeat(2, 1fr)",
          lg: "repeat(4, 1fr)",
          xl: "repeat(4, 1fr)",
        }}
        gap={6}
        margin="0% 0% 2%"
      >
        <CustomCard
          title="Total Cameras"
          value={totalCameras}
          sanand="55539"
          color={{ light: "#1A1A1A", dark: "#FFFFFF" }}
          bcolor="white"
          IconComponent={BsCurrencyDollar}
          isLoading={isLoading}
        />
        <CustomCard
          title="Online Cameras"
          value={onlineCamera}
          sanand="55539"
          color={{ light: "#7BC111", dark: "#95DA25" }}
          bcolor="white"
          IconComponent={BsCurrencyDollar}
          isLoading={isLoading}
        />
        <CustomCard
          title="Offline Cameras"
          value={offlineCamera}
          sanand="55539"
          color={{ light: "#AF0303", dark: "#FF8888" }}
          bcolor="white"
          IconComponent={BsCurrencyDollar}
          isLoading={isLoading}
        />
        <CustomCard
          title="Shared Cameras"
          button="true"
          value={sharedCamera}
          sanand="55539"
          color="purple.500"
          bcolor="white"
          IconComponent={BsCurrencyDollar}
          isLoading={isLoading}
          sharedDetails={sharedDetails}
          onRefresh={fetchDashboardData}
        />
      </Grid>

      <Grid
        width="100%"
        templateColumns={{
          base: "repeat(1, 1fr)",
          sm: "repeat(1, 1fr)",
          md: "repeat(2, 1fr)",
          lg: "repeat(2, 1fr)",
          xl: "repeat(2, 1fr)",
        }}
        gap={{ base: 0, md: 6, lg: 6 }}
      // padding="0% 2%"
      // height="500px"
      >
        <Box
          height="100%"
          display="flex"
          flexDirection="column"
          mt={{ base: 4, md: 0 }}
        >
          <Box flex="1">
            {/* <BarChartComponent
              options={barChartOptions}
              series={barChartSeries}
              title={barChartTitle}
            /> */}
            <CustomCard
              title="GPT Activated Cameras"
              value={aiCamera}
              sanand="55539"
              color={{ light: "#07B4D3", dark: "#088EAF" }}
              bcolor="white"
              IconComponent={BsCurrencyDollar}
              height={{ base: "120px", md: "210px" }}
              isLoading={isAiLoading}
            />
          </Box>
        </Box>
        <Box height="100%" display="flex" flexDirection="column">
          <Box flex="1">
            {isLoading ? (
              <Box height="100%" display={{ base: "none", md: "block" }}>
                <SkeletonText
                  mb="2"
                  noOfLines={3}
                  spacing="2"
                  skeletonHeight="2"
                />
                <Skeleton height="75%" borderRadius="md" />
              </Box>
            ) : (
              <Box
                height="100%"
                display={{ base: "none", md: "flex" }}
                flexDirection="column"
              >
                <Text fontSize={"16px"} fontWeight={"700"} color={textColor}>
                  {" "}
                  All Camera Status{" "}
                </Text>
                <CameraStatusChart
                  onlineCamera={onlineCamera}
                  offlineCamera={offlineCamera}
                />
                <Text fontSize={"14px"} mt={-7} w={"60%"}>
                  {" "}
                  Total Number of Cameras{" "}
                </Text>
              </Box>
            )}
          </Box>
        </Box>
      </Grid>

      {/* Future Alerts */}
      <Box height="100%" width="100%" display="flex" flexDirection="column">
        {futureEvents?.length !== 0 && (
          <Box
            fontWeight={700}
            margin={"20px 0"}
            display={"flex"}
            alignItems={"center"}
          >
            <SiOpenai size={22} />
            &nbsp;
            <Text>AI Future Alerts</Text>
          </Box>
        )}

        <Box
          // border="1px solid"
          // borderColor="gray.200"
          // borderRadius="lg"
          overflow="hidden"
        >
          <TableContainer
            // border="1px solid"
            borderColor={secondaryTextColor}
            borderRadius="8px"
            overflow="hidden"
            p={0}
          >
            <Table
              variant="unstyled"
              color={textColor}
              showColumnBorder={true}
              sx={{
                borderSpacing: 0,
                th: {
                  border: "1px solid",
                  borderColor: secondaryTextColor,
                  "&:first-of-type": { borderLeft: "none" },
                  "&:last-of-type": { borderRight: "none" },
                },
                td: {
                  border: "1px solid",
                  borderColor: secondaryTextColor,
                  "&:first-of-type": { borderLeft: "none" },
                  "&:last-of-type": { borderRight: "none" },
                },
                "thead tr:first-of-type th": {
                  borderTop: "none",
                },
                "tbody tr:last-of-type td": {
                  borderBottom: "none",
                },
                "tbody td[rowspan]": {
                  borderBottom: "none",
                },
              }}
            >
              <Thead bg={tableHeaderColor} color={textColor}>
                {futureEvents?.length !== 0 && (
                  <Tr>
                    <Th>Sr.No.</Th>
                    <Th>Device ID</Th>
                    <Th>Condition</Th>
                    <Th>Active</Th>
                  </Tr>
                )}
              </Thead>
              <Tbody>
                {(futureEvents?.length ? futureEvents : []).map(
                  (item, index) => (
                    <Tr key={index}>
                      <Td>{index + 1}</Td>
                      <Td>{item.deviceId}</Td>
                      <Td>{item.rule_json?.condition ?? "N/A"}</Td>
                      <Td>
                        <div
                          style={{
                            width: "15px",
                            height: "15px",
                            borderRadius: "50%",
                            backgroundColor:
                              item.is_active === 1 ? "#7BC111" : "#FF6262",
                          }}
                        ></div>
                      </Td>
                    </Tr>
                  )
                )}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>

        {/* {(!futureEvents?.length || futureEvents?.length === 0) && (
          <Box textAlign="center" mt="4">
            <Text>No future alerts available.</Text>
          </Box>
        )} */}
      </Box>

      <Grid
        width="100%"
        templateColumns={{
          base: "repeat(1, 1fr)",
          sm: "repeat(1, 1fr)",
          md: "repeat(2, 1fr)",
          lg: "repeat(2, 1fr)",
          xl: "repeat(2, 1fr)",
        }}
        gap={{
          base: 0,
          sm: 0,
          md: 6,
          lg: 6,
          xl: 6,
        }}
      // padding="0% 2%"
      // height="500px"
      >
        <Box height="100%" width="100%" display="flex" flexDirection="column">
          {/* {aiGptActivatedCameras?.length !== 0 && ( */}
          <Box
            fontWeight={700}
            mt={"20px"}
            mb={"10px"}
            display={"flex"}
            alignItems={"center"}
          >
            <Image
              src="/images/ArcisGPTWithoutBg.svg"
              boxSize="35px"
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
              loading="lazy"
            />
            &nbsp;
            <Text color={textColor} fontSize={"md"}>
              GPT Activated Cameras
            </Text>
          </Box>
          {/* )} */}
          <Box
            // border="1px solid"
            // borderColor={textColor}
            // borderTopRadius="md"
            overflowX="auto"
            maxWidth={{ base: "94vw", md: "47vw", lg: "100%" }}
            maxHeight={{ base: "25vh", md: "25vh", lg: "20vh" }}

          >
            <TableContainer
              border="1px solid"
              borderColor={secondaryTextColor}
              borderRadius="8px"
              // overflow="hidden"
              p={0}
            >
              <Table
                variant="unstyled"
                color={textColor}
                showColumnBorder={true}
                sx={{
                  borderSpacing: 0,
                  th: {
                    position: "sticky",   // 🔥 sticky works now
                    top: 0,
                    zIndex: 5,            // ensure it stays above rows
                    background: tableHeaderColor,  // required for sticky
                    border: "1px solid",
                    borderColor: secondaryTextColor,
                    "&:first-of-type": { borderLeft: "none" },
                    "&:last-of-type": { borderRight: "none" },
                  },
                  td: {
                    border: "1px solid",
                    borderColor: secondaryTextColor,
                    "&:first-of-type": { borderLeft: "none" },
                    "&:last-of-type": { borderRight: "none" },
                  },
                  "thead tr:first-of-type th": {
                    borderTop: "none",
                  },
                  "tbody tr:last-of-type td": {
                    borderBottom: "none",
                  },
                  "tbody td[rowspan]": {
                    borderBottom: "none",
                  },
                }}
              >
                <Thead bg={tableHeaderColor} color={textColor}>
                  {/* {aiGptActivatedCameras?.length !== 0 && ( */}
                  <Tr>
                    <Th position="sticky" top="0" zIndex="1">
                      Sr.No.
                    </Th>
                    <Th position="sticky" top="0" zIndex="1">
                      Device Name
                    </Th>
                    <Th position="sticky" top="0" zIndex="1">
                      Deactivate
                    </Th>
                  </Tr>
                  {/* )} */}
                </Thead>
                <Tbody>
                  {isAiLoading ? (
                    Array(1)
                      .fill("")
                      .map((_, i) => (
                        <Tr key={i}>
                          <Td>
                            <Skeleton height="20px" />
                          </Td>
                          <Td>
                            <Skeleton height="20px" />
                          </Td>
                          <Td>
                            <Skeleton height="20px" />
                          </Td>
                        </Tr>
                      ))
                  ) : aiGptActivatedCameras?.length > 0 ? (
                    aiGptActivatedCameras.map((item, index) => (
                      <Tr key={index}>
                        <Td>{index + 1}</Td>
                        <Td>{item.camera_name}</Td>
                        <Td>
                          <Button
                            size="sm"
                            variant="outline"
                            borderColor={redColor}
                            color={redColor}
                            _hover={{
                              bg: redColor,
                              color: textReverseColor, // invert on hover
                            }}
                            onClick={() => {
                              setSelectedGptCamera(item);
                              onDeactivateGptOpen();
                            }}

                          >
                            Deactivate
                          </Button>
                        </Td>
                      </Tr>
                    ))
                  ) : (
                    <Tr>
                      <Td colSpan={3} textAlign="center">
                        No GPT activated cameras found.
                      </Td>
                    </Tr>
                  )}
                </Tbody>
              </Table>
            </TableContainer>
          </Box>
        </Box>

        {/*  */}
        {/*  */}
        {/* Scheduled ALert */}
        {/*  */}
        {/*  */}

        <Box height="100%" width="100%" display="flex" flexDirection="column">
          {/* {scheduledAlert?.length !== 0 && ( */}
          <Box
            fontWeight={700}
            mt={"20px"}
            mb={"10px"}
            display={"flex"}
            alignItems={"center"}
          >
            <Image
              src="/images/ArcisGPTWithoutBg.svg"
              boxSize="35px"
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
              loading="lazy"
            />
            &nbsp;
            <Text color={textColor} fontSize={"md"}>
              Scheduled Alerts
            </Text>
          </Box>
          {/* )} */}

          <Box
            // border="1px solid"
            // borderColor="gray.200"
            // borderRadius="lg"
            overflowX="auto"
            maxWidth={{ base: "94vw", md: "48vw", lg: "100%" }}
            maxHeight={{ base: "25vh", md: "25vh", lg: "20vh" }}
          >
            <TableContainer
              border="1px solid"
              borderColor={secondaryTextColor}
              borderRadius="8px"
              // overflow="hidden"
              p={0}
            >
              <Table
                variant="unstyled"
                color={textColor}
                showColumnBorder={true}
                sx={{
                  borderSpacing: 0,
                  th: {
                    border: "1px solid",
                    borderColor: secondaryTextColor,
                    "&:first-of-type": { borderLeft: "none" },
                    "&:last-of-type": { borderRight: "none" },
                  },
                  td: {
                    border: "1px solid",
                    borderColor: secondaryTextColor,
                    "&:first-of-type": { borderLeft: "none" },
                    "&:last-of-type": { borderRight: "none" },
                  },
                  "thead tr:first-of-type th": {
                    borderTop: "none",
                  },
                  "tbody tr:last-of-type td": {
                    borderBottom: "none",
                  },
                  "tbody td[rowspan]": {
                    borderBottom: "none",
                  },
                }}
              >
                <Thead bg={tableHeaderColor} color={textColor}>
                  {/* {scheduledAlert?.length !== 0 && ( */}
                  <Tr>
                    <Th position="sticky" top="0" zIndex="1">
                      Sr.No.
                    </Th>
                    <Th position="sticky" top="0" zIndex="1">
                      Device Name
                    </Th>
                    <Th position="sticky" top="0" zIndex="1">
                      Condition
                    </Th>
                    <Th position="sticky" top="0" zIndex="1">
                      Deactivate
                    </Th>
                  </Tr>
                  {/* )} */}
                </Thead>
                <Tbody>
                  {isLoading ? (
                    Array(1)
                      .fill("")
                      .map((_, i) => (
                        <Tr key={i}>
                          <Td>
                            <Skeleton height="20px" />
                          </Td>
                          <Td>
                            <Skeleton height="20px" />
                          </Td>
                          <Td>
                            <Skeleton height="20px" />
                          </Td>
                          <Td>
                            <Skeleton height="20px" />
                          </Td>
                        </Tr>
                      ))
                  ) : scheduledAlert?.length > 0 ? (
                    scheduledAlert.map((item, index) => (
                      <Tr key={index}>
                        <Td>{index + 1}</Td>
                        <Td>{item.camera_name}</Td>
                        <Td>{item.condition}</Td>
                        <Td>
                          <Button
                            size="sm"
                            variant="outline"
                            borderColor={redColor}
                            color={redColor}
                            _hover={{
                              bg: redColor,
                              color: textReverseColor, // invert on hover
                            }}
                            onClick={() =>
                              handleDeactivateScheduledAlert(item.alert_id)
                            }
                          >
                            Deactivate
                          </Button>
                        </Td>
                      </Tr>
                    ))
                  ) : (
                    <Tr>
                      <Td colSpan={4} textAlign="center">
                        No scheduled alerts available.
                      </Td>
                    </Tr>
                  )}
                </Tbody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      </Grid>

      <Box
        mt={{ base: 8, md: 8 }}
        height="100%"
        width="100%"
        display="flex"
        flexDirection="column"
        position={"relative"}
      >
        {/* <Box
          fontWeight={700}
          padding={"20px 0"}
          display={"flex"}
          alignItems={"center"}
        >
          <SiOpenai />
          &nbsp;
          <Text>AI Cameras Updates</Text>
        </Box> */}
        <Image
          src={bannerSrc}
          alt="Dashboard"
          draggable="false"
          onContextMenu={(e) => e.preventDefault()}
          loading="lazy"
        />
        {/* <Button
          position="absolute"
          bottom={{ base: "10px", md: "12px", lg: "30px" }} // Adjusts position based on screen size
          left={{ base: "5%", md: "2.5%", lg: "3%" }} // Centers on smaller screens
          width={{ base: "150px", md: "180px", lg: "200px" }} // Button size adapts
          fontSize={{ base: "sm", md: "md" }} // Text adapts for smaller screens
          padding={{ base: "8px", md: "10px" }} // Adjust padding for better UX
          background={bgColor}
          borderRadius="8px"
          display={{ base: "none", md: "block" }}
          onClick={handleSubscription}
          _hover={"none"}
        >
          Subscribe Now
        </Button> */}
      </Box>

      {/* <Box position="relative" margin="2% 0%" height="auto" width="100%">
        <Image
          src={"./images/DashboardBanner.png"}
          alt="Dashboard"
          width="100%"
        />
      </Box> */}

      {firmwareUpdateStatus === null && (
        <FirmwareUpdateNotificationModal isOpen={isOpen} onClose={onClose} />
      )}

      <EnterMobileNumberModal
        isOpen={isMobileModalOpen}
        onClose={onMobileModalClose}
      // setMobileNumber={setMobileNumber}
      />

      <DeactivateGptModal
        isOpen={isDeactivateGptOpen}
        onClose={onDeactivateGptClose}
        camera={selectedGptCamera}
        onConfirm={async (camera_id) => {
          await handleDeactivateGpt(camera_id);
          onDeactivateGptClose();
        }}
      />


    </Box>


  );
};

export default Dashboard;
