import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Flex,
  IconButton,
  SimpleGrid,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import React, { useState } from "react";

const Calendar = ({ onDateChange }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const tabActiveColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const bgRevColor = useColorModeValue(
    "custom.lightModeBg",
    "custom.darkModeBg"
  );

  const getWeekDays = (date) => {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); // Set to Sunday

    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + index);
      return day;
    });
  };

  const weekDays = getWeekDays(currentDate);

  const handlePrevDay = () => {
    setCurrentDate((prevDate) => {
      const newDate = new Date(prevDate);
      newDate.setDate(newDate.getDate() - 1);
      const formattedDate = formatDate(newDate);
      // console.log("Selected date:", formattedDate);
      onDateChange(formattedDate);

      return newDate;
    });
  };

  const handleNextDay = () => {
    setCurrentDate((prevDate) => {
      const newDate = new Date(prevDate);
      newDate.setDate(newDate.getDate() + 1);

      const today = new Date();
      today.setHours(0, 0, 0, 0); // Normalize today's date

      if (newDate <= today) {
        const formattedDate = formatDate(newDate);
        // console.log("Selected date:", formattedDate);
        onDateChange(formattedDate);

        return newDate;
      }

      return prevDate; // Prevent going beyond today
    });
  };

  const handleDateClick = (day) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today's date

    const selectedDay = new Date(day);
    selectedDay.setHours(0, 0, 0, 0); // Normalize selected day

    if (selectedDay <= today) {
      const formattedDate = formatDate(selectedDay);
      // console.log("Selected date:", formattedDate);
      setCurrentDate(selectedDay);
      onDateChange(formattedDate);
    }
  };

  // Function to format the date as "YYYY-MM-DD"
  const formatDate = (newDate) => {
    const year = newDate.getFullYear();
    const month = String(newDate.getMonth() + 1).padStart(2, "0");
    const day = String(newDate.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (date) => {
    const formattedDate = formatDate(date);
    onDateChange(formattedDate); // Call the parent function passed via props
  };

  return (
    <Box align="center">
      <Text
        sx={{
          color: textColor,
          // fontFamily: "Inter",
          fontSize: "14px",
          fontStyle: "normal",
          fontWeight: 700,
          lineHeight: "normal",
          textTransform: "capitalize",
          textAlign: "left",
          paddingLeft: "5px",
        }}
      >
        Select Date
      </Text>

      <Flex width="100%" alignItems="center" mt={2}>
        <Button
          p={0}
          onClick={handlePrevDay}
          colorScheme="gray"
          leftIcon={<ChevronLeftIcon boxSize={6} />}
          sx={{
            border: "none", // Removes the border
            background: "transparent", // Transparent background
            _hover: { background: "transparent" }, // No hover effect
            _focus: { boxShadow: "none" }, // Removes focus outline
          }}
        />

        <SimpleGrid columns={7} spacing={2} flex="1">
          {weekDays.map((day) => (
            <Box
              key={day}
              width="35px"
              height="40px"
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              // borderWidth="1px"
              borderRadius="md"
              bg={
                day.toDateString() === currentDate.toDateString()
                  ? bgColor
                  : bgRevColor
              }
              textAlign="center"
              cursor={day > new Date() ? "not-allowed" : "pointer"} // Disable future dates
              opacity={day > new Date() ? 0.5 : 1} // Grey out future dates
              onClick={() => handleDateClick(day)}
            >
              <Text
                sx={{
                  color: secondaryTextColor,
                  textAlign: "center",
                  fontFamily: "Inter",
                  fontSize: "14px",
                  fontStyle: "normal",
                  fontWeight: "500",
                  lineHeight: "normal",
                }}
              >
                {day.toLocaleString("default", { weekday: "short" })}
              </Text>
              <Text
                sx={{
                  color: textColor,
                  textAlign: "center",
                  fontFamily: "Inter",
                  fontSize: "14px",
                  fontStyle: "normal",
                  fontWeight: "500",
                  lineHeight: "normal",
                }}
              >
                {day.getDate()}
              </Text>
            </Box>
          ))}
        </SimpleGrid>

        <IconButton
          p={0}
          onClick={handleNextDay}
          colorScheme="gray"
          icon={<ChevronRightIcon boxSize={6} />}
          sx={{
            border: "none", // Removes the border
            background: "transparent", // Transparent background
            _hover: { background: "transparent" }, // No hover effect
            _focus: { boxShadow: "none" }, // Removes focus outline
          }}
        />
      </Flex>
    </Box>
  );
};

export default Calendar;
