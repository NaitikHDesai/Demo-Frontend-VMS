import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Flex,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Text,
  Tabs,
  TabList,
  Tab,
  useColorModeValue,
  Popover,
  PopoverTrigger,
  IconButton,
  PopoverContent,
  PopoverArrow,
  PopoverBody,
  Select,
  Spinner,
} from "@chakra-ui/react";
import ReactApexChart from "react-apexcharts";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FiCalendar } from "react-icons/fi";
import theme from "../../theme";
import { trafficStats } from "../../actions/settingsActions";
import { Global } from "@emotion/react";

const TrafficStatsModal = ({
  isOpen,
  onClose,
  deviceId,
  today = new Date(),
  // data: externalData,
  // fetchTrafficStats,
}) => {
  const [trafficStatsData, setTrafficStatsData] = useState(null);
  const [viewMode, setViewMode] = useState("monthly");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const [showScanner, setShowScanner] = useState(false);
  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const modalBg = useColorModeValue(
    theme.colors.custom.lightModeBg,
    theme.colors.custom.darkModeBg
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const selectBgColor = useColorModeValue("#FCFCFC", "#231F1F");
  const toYYYYMM = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  const toYYYYMMDD = (d) => d.toISOString().split("T")[0];

  useEffect(() => {
    if (!trafficStatsData) return;
    setTrafficStatsData(trafficStatsData);
    if (trafficStatsData.SearchMon) {
      const [yearStr, monthStr] = trafficStatsData.SearchMon.split("-");
      const year = Number(yearStr);
      const month = Number(monthStr);
      if (!Number.isNaN(year) && !Number.isNaN(month)) {
        setSelectedDate(new Date(year, month - 1, 1));
      }
    }
    setSelectedDay(0);
  }, [trafficStatsData]);

  useEffect(() => {
    const daysCount = (trafficStatsData?.datas || []).length;
    if (selectedDay >= daysCount) {
      setSelectedDay(0);
    }
  }, [trafficStatsData, selectedDay]);

  useEffect(() => {
    if (!isOpen) return;
    if (!deviceId || !selectedDate) return;

    let cancelled = false;
    const fetchData = async () => {
      // if (!deviceId || !selectedDate) return;
      const monthKey = toYYYYMM(selectedDate);
      if (trafficStatsData && trafficStatsData.SearchMon === monthKey) return;

      setLoading(true);
      setError(null);
      try {
        const formatted = toYYYYMM(selectedDate);
        // const resp = fetchTrafficStats
        //   ? await fetchTrafficStats(formatted, deviceId)
        //   : await trafficStats(formatted, deviceId);
        const resp = await trafficStats(formatted, deviceId);
        const newData = resp?.data ?? resp;
        if (!cancelled) {
          setTrafficStatsData(newData);

          // Only reset selectedDay if current day is out of bounds
          const maxDayIndex = (newData?.datas?.length || 1) - 1;
          setSelectedDay((prev) => (prev > maxDayIndex ? 0 : prev));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || "Failed to fetch traffic stats");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [deviceId, selectedDate, trafficStatsData, isOpen]);

  const getDaysInMonth = () => {
    let year, month;
    if (trafficStatsData?.SearchMon) {
      [year, month] = trafficStatsData.SearchMon.split("-").map(Number);
    } else {
      year = selectedDate.getFullYear();
      month = selectedDate.getMonth() + 1;
    }
    return new Date(year, month, 0).getDate();
  };

  const datas = Array.isArray(trafficStatsData?.datas)
    ? trafficStatsData.datas
    : [];
  let chartSeries = [{ name: "Customer Traffic", data: [] }];
  let totalTraffic = 0;
  if (viewMode === "monthly") {
    const dailySums = datas.map((hours) =>
      Array.isArray(hours) ? hours.reduce((a, b) => a + b, 0) : 0
    );
    chartSeries = [{ name: "Daily Traffic", data: dailySums }];
    totalTraffic = dailySums.reduce((a, b) => a + b, 0);
  } else {
    const hours = Array.isArray(datas[selectedDay])
      ? datas[selectedDay]
      : Array(24).fill(0);
    chartSeries = [{ name: "Hourly Traffic", data: hours }];
    totalTraffic = hours.reduce((a, b) => a + b, 0);
  }

  const chartOptions = {
    chart: {
      type: "line",
      toolbar: {
        // show: true,
        tools: {
          download: false, // ❌ hide download
          zoom: false, // ❌ hide zoom selection
          pan: false, // ❌ hide pan
          reset: true,
          zoomin: true, // ✅ keep zoom in
          zoomout: true, // ✅ keep zoom out
        },
      },
      zoom: {
        enabled: true,
        type: "x", // zoom horizontally (x-axis)
        autoScaleYaxis: true,
      },
    },
    stroke: { curve: "smooth", width: 2 },
    xaxis: {
      categories:
        viewMode === "monthly"
          ? Array.from(
              {
                length: Math.max(getDaysInMonth(), chartSeries[0].data.length),
              },
              (_, i) => `Day ${i + 1}`
            )
          : Array.from({ length: 24 }, (_, i) => `${i}:00`),
    },
    yaxis: { min: 0, title: { text: "count" } },
    xaxis: { title: { text: viewMode === "monthly" ? "Month" : "Hour" } },
    markers: { size: 4 },
    tooltip: { y: { formatter: (val) => `${val} person` } },
  };

  const chartKey = `${viewMode}-${selectedDay}-${
    trafficStatsData?.SearchMon ?? toYYYYMM(selectedDate)
  }`;

  useEffect(() => {
    // Reset when deviceId changes to avoid stale data
    setTrafficStatsData(null);
    setViewMode("monthly");
    setSelectedDay(0);
  }, [deviceId]);

  const handleCloseModel = () => {
    setTrafficStatsData(null);
    setViewMode("monthly");
    setSelectedDate(new Date());
    setSelectedDay(0);
    setLoading(false);
    setError(null);
    onClose();
  };
  return (
    <>
      <Global
        styles={`
          /* Remove default selected and keyboard focus styles */
          .react-datepicker__day--selected,
          .react-datepicker__day--keyboard-selected {
            background-color: transparent !important;
            color: inherit !important;
          }

          /* Your custom selected day */
          .custom-selected-date {
            background-color: #3182ce !important; /* Chakra blue.500 */
            color: white !important;
            border-radius: 8% !important;
          }
        `}
      />

      <Modal isOpen={isOpen} onClose={handleCloseModel} isCentered size={"lg"}>
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          bg={modalBg}
          color={textColor}
          w={{ base: "90%", md: "90%", lg: "100%" }}
          maxW="656px"
          boxShadow={modalBoxShadow}
        >
          <ModalHeader
            textAlign={"center"}
            p={1}
            mt={3}
            fontSize={"md"}
            color={textColor}
          >
            Customer Traffic Statistics
          </ModalHeader>
          {/* <ModalCloseButton /> */}

          <ModalBody textAlign="center">
            <Flex direction="column" gap={4}>
              <Flex justify="space-between" align="center" wrap="wrap" gap={2}>
                <Text fontWeight="bold" color={textColor}>
                  {viewMode === "daily"
                    ? `Daily traffic (person): ${totalTraffic}`
                    : `Monthly traffic (person): ${totalTraffic}`}
                </Text>

                <Flex align="center" gap={3}>
                  <Tabs
                    index={viewMode === "monthly" ? 0 : 1}
                    onChange={(idx) => {
                      const newView = idx === 0 ? "monthly" : "daily";
                      setViewMode(newView);

                      if (newView === "daily") {
                        // ✅ Always try to default to today’s date if available
                        const todayDate = new Date();
                        const sameMonth =
                          todayDate.getFullYear() ===
                            selectedDate.getFullYear() &&
                          todayDate.getMonth() === selectedDate.getMonth();

                        let dayIndex;
                        if (sameMonth) {
                          dayIndex = todayDate.getDate() - 1; // today → index
                        } else {
                          // fallback → last available day
                          dayIndex = (datas.length || 1) - 1;
                        }

                        const datasLength = datas.length;
                        const validIndex = Math.min(dayIndex, datasLength - 1);
                        setSelectedDay(validIndex);
                        setSelectedDate(
                          new Date(
                            selectedDate.getFullYear(),
                            selectedDate.getMonth(),
                            validIndex + 1
                          )
                        );
                      }
                    }}
                    variant="unstyled"
                  >
                    <TabList>
                      <Tab
                        _selected={{
                          fontWeight: "bold",
                          borderBottom: "4px solid",
                          borderColor: secondaryTextColor,
                        }}
                        fontSize="md"
                        fontWeight={"400"}
                      >
                        Monthly
                      </Tab>
                      <Tab
                        _selected={{
                          fontWeight: "bold",
                          borderBottom: "4px solid",
                          borderColor: secondaryTextColor,
                        }}
                        fontSize="md"
                        fontWeight={"400"}
                      >
                        Daily
                      </Tab>
                    </TabList>
                  </Tabs>

                  <Popover placement="bottom-start">
                    <PopoverTrigger>
                      <IconButton
                        aria-label="Select Date"
                        icon={<FiCalendar size={18} />}
                        variant="outline"
                        size="sm"
                      />
                    </PopoverTrigger>
                    <PopoverContent w="fit-content" maxW="320px">
                      <PopoverArrow />
                      <PopoverBody bg={selectBgColor}>
                        <DatePicker
                          selected={selectedDate}
                          onChange={(d) => {
                            if (!d) return;
                            setSelectedDate(d);
                            const dayIndex = d.getDate() - 1;
                            const datasLength = datas.length;
                            const validIndex = Math.min(
                              dayIndex,
                              datasLength - 1
                            );
                            setSelectedDay(validIndex);
                            setViewMode("daily");
                          }}
                          inline
                          maxDate={today}
                          dayClassName={(date) => {
                            // Only apply custom class if it's the selected date and in current visible month
                            if (
                              selectedDate &&
                              date.getDate() === selectedDate.getDate() &&
                              date.getMonth() === selectedDate.getMonth() &&
                              date.getFullYear() === selectedDate.getFullYear()
                            ) {
                              return "custom-selected-date";
                            }
                            return "";
                          }}
                        />

                        <Text fontSize="xs" mt={2} color="gray.500">
                          Pick a date to view hourly stats
                        </Text>
                      </PopoverBody>
                    </PopoverContent>
                  </Popover>
                </Flex>
              </Flex>

              {/* {viewMode === "daily" && datas.length > 0 && (
              <Flex gap={3} align="center">
                <Text fontSize="sm">Select day:</Text>
                <Select
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(Number(e.target.value))}
                  maxW="160px"
                  size="sm"
                >
                  {datas.map((_, idx) => (
                    <option key={idx} value={idx}>
                      Day {idx + 1}
                    </option>
                  ))}
                </Select>
              </Flex>
            )} */}

              {loading ? (
                <Flex justify="center" py={6}>
                  <Spinner />
                </Flex>
              ) : error ? (
                <Text color="red.500" textAlign="center">
                  {error}
                </Text>
              ) : (
                <Box>
                  <ReactApexChart
                    key={chartKey}
                    options={chartOptions}
                    series={chartSeries}
                    type="line"
                    height={350}
                  />
                </Box>
              )}

              {/* <Text fontSize="sm" color="gray.500" textAlign="center">
              Showing {trafficStatsData?.SearchMon ?? toYYYYMM(selectedDate)}
            </Text> */}
            </Flex>
          </ModalBody>

          <ModalFooter
            flexDirection="column"
            alignItems="center"
            p={0}
            mt={3}
            mb={3}
          >
            <Button
              onClick={handleCloseModel}
              w="144px"
              h={"34px"}
              border="1px"
              background="transparent"
              color={closeColor}
              borderColor={closeColor}
              _hover={{ background: "none" }}
              borderRadius={"8px"}
            >
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default TrafficStatsModal;
