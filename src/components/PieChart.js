import React, { useState } from "react";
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
const PieChart = ({ data }) => {
  const validData = data && typeof data === "object" ? data : {};

  const eventLabels = Object.keys(validData);
  const eventCounts = Object.values(validData);

  const eventColors = eventLabels.map((label) => {
    const event = events.find((event) => event.label === label);
    return event ? event.color : "#CCCCCC";
  });

  const [chartOptions] = useState({
    chart: {
      type: "pie",
      toolbar: { show: true },
      background: "transparent",
    },
    labels: eventLabels,
    colors: eventColors,
    legend: { position: "bottom", fontSize: "12px" },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: "12px",
        fontWeight: "bold",
      },
    },
    responsive: [
      {
        breakpoint: 1000,
        options: {
          chart: { width: "100%" },
        },
      },
    ],
    plotOptions: {
      pie: {
        expandOnClick: false,
      },
    },
    tooltip: {
      enabled: true,
      style: { fontSize: "12px" },
    },
  });

  if (!Object.keys(validData).length) {
    console.error("Invalid or empty data for PieChart:", data);
    return <Text>No data available</Text>;
  }

  return (
    <Box maxWidth="800px" margin="0 auto" >
      <Chart options={chartOptions} series={eventCounts} type="pie"  />
    </Box>
  );
};

export default PieChart;
