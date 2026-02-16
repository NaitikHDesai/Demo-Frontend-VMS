import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { Box, Text } from "@chakra-ui/react"; // Import Chakra UI components
const events = [
  { label: "MOTION", color: "#A689FA" },
  { label: "HD", color: "#E87BF9" },
  { label: "FD", color: "#FDDF49" },
  { label: "LINECROSS", color: "#E7B008" },
  { label: "REGIONENTER", color: "#FF6262" },
  { label: "REGIONEXIT", color: "#FF6262" },
  { label: "UNATTEND", color: "#FDBA72" },
  { label: "OBJREMOVE", color: "#7ED4FC" },
];
const LineChart = ({ data }) => {
  const [timestamps, setTimestamps] = useState([]);
  const [eventCounts, setEventCounts] = useState({});

  useEffect(() => {
    if (!data || Object.keys(data).length === 0) return;

    const formattedTimestamps = Object.keys(data)
      .sort((a, b) => a - b)
      .map((hour) => {
        const hourInt = parseInt(hour, 10);
        return hourInt >= 12
          ? `${hourInt === 12 ? 12 : hourInt - 12}:00 PM`
          : `${hourInt}:00 AM`;
      });

    setTimestamps(formattedTimestamps);
    setEventCounts(data);
  }, [data]);

  if (!eventCounts || Object.keys(eventCounts).length === 0) {
    return <Text>No Data Available</Text>;
  }

  const eventColorMap = events.reduce((acc, event) => {
    acc[event.label] = event.color;
    return acc;
  }, {});

  const allEventTypes = new Set();
  Object.values(eventCounts).forEach((hourlyEvents) =>
    Object.keys(hourlyEvents).forEach((event) => allEventTypes.add(event))
  );

  const chartSeries = Array.from(allEventTypes).map((event) => ({
    name: event,
    data: timestamps.map((_, index) => {
      const hourKey = Object.keys(eventCounts).sort((a, b) => a - b)[index];
      return eventCounts[hourKey]?.[event] || 0;
    }),
    color: eventColorMap[event] || "#000000",
  }));

  const chartOptions = {
    chart: { type: "line", height: '100%', zoom: { enabled: true } },
    xaxis: { categories: timestamps, title: { text: "Time" } },
    yaxis: { title: { text: "Event Count" } },
    stroke: { curve: "smooth", width: 3 },
    markers: { size: 5, hover: { size: 7 } },
    legend: { position: "bottom" },
    tooltip: { shared: true, intersect: false },
    colors: chartSeries.map((series) => series.color),
  };

  return (
    <Box maxWidth="800px" margin="0 auto"  >
      
      <Chart options={chartOptions} series={chartSeries} type="line"  />
    </Box>
  );
};

export default LineChart;
