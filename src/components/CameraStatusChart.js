import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { useColorModeValue } from "@chakra-ui/react";
import { color } from "framer-motion";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const HorizontalBarChart = ({ onlineCamera, offlineCamera }) => {
  const darkModeBackground = useColorModeValue("#fff", "#333"); // Light and dark mode backgrounds
  const darkModeGridLines = useColorModeValue("#D0D0D4", "#5F5F5F"); // Grid lines for light and dark mode
  const onlineBarColor = useColorModeValue("#7BC111", "#95DA25"); // example lighter/darker green
  const offlineBarColor = useColorModeValue("#AF0303", "#FF8888"); // example lighter/darker red
  const textColor = useColorModeValue("#1A1A1A", "#FFFFFF");
  const xAxisLabelColor = useColorModeValue("#4E5258", "#A3AEBD"); // Color for the X-axis label

  const data = {
    labels: ["Online", "Offline"],
    datasets: [
      {
        label: "Online",
        data: [onlineCamera],
        backgroundColor: onlineBarColor,
        borderWidth: 1,
        borderRadius: 8,
        barThickness: 30,
      },
      {
        label: "Offline",
        data: [0, offlineCamera],
        backgroundColor: offlineBarColor,
        borderWidth: 1,
        borderRadius: 8,
        barThickness: 30,
      },
    ],
  };

  const options = {
    indexAxis: "y", // Switches the axes to horizontal
    responsive: true,
    maintainAspectRatio: false,

    // 1️⃣ Only fire tooltips when the pointer actually intersects a visible bar
    interaction: {
      mode: "nearest", // find the closest element
      intersect: true, // must be directly over it
    },

    plugins: {
      legend: {
        display: true,
        position: "bottom", // Keep legend at the bottom
        align: "end", // Align legend to the right
        labels: {
          usePointStyle: true,
          pointStyle: "circle", // Circular legend points
          color: textColor,
        },

        // 2️⃣ Override onClick to clear any lingering tooltip
        onClick: (e, legendItem, legend) => {
          const chart = legend.chart;
          const dsIndex = legendItem.datasetIndex;

          // 2a. Perform the default toggle behavior
          chart.setDatasetVisibility(dsIndex, !chart.isDatasetVisible(dsIndex));

          // 2b. Immediately clear any active tooltip
          chart.tooltip.setActiveElements([]);

          // 2c. Re-draw chart
          chart.update();
        },
      },
    },

    scales: {
      x: {
        min: 0,
        max: Math.ceil(onlineCamera + offlineCamera), // Round up total to nearest whole number
        ticks: {
          stepSize: Math.ceil((onlineCamera + offlineCamera) / 12), // Ensure ticks increment by whole numbers
          precision: 0, // Avoid decimal places
          color: useColorModeValue("#4E5258", "#CBD5E0"),
        },
        grid: {
          color: darkModeGridLines, // Grid lines based on color mode
        },
      },
      y: {
        stacked: false,
        ticks: {
          display: false, // Hide labels on y-axis
        },
        grid: {
          display: false, // Hide y-axis grid lines as in the design
          drawBorder: false, // Hide y-axis border line
          color: darkModeGridLines, // Grid lines based on color mode
        },
        barPercentage: 0.8,
        categoryPercentage: 0.8,
      },
    },

    elements: {
      bar: {
        backgroundColor: darkModeBackground, // Background color of bars based on color mode
      },
    },
  };

  return (
    <div style={{ width: "100%", height: "195px", marginLeft: "-5px" }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default HorizontalBarChart;
