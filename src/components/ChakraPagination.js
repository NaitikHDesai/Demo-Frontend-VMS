import React, { useState } from "react";
import {
  Box,
  Button,
  Flex,
  Input,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import theme from "../theme";
const ChakraPagination = ({ activePage, totalPages, onPageChange }) => {
  const [inputPage, setInputPage] = useState("");

  const toast = useToast();

  const bgColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );
  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );
  const activeColor = useColorModeValue(
    "custom.darkModeText",
    "custom.lightModeText"
  );
  const inactiveColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const borderColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const getPageNumbersToDisplay = () => {
    const pages = [];

    if (totalPages <= 5) {
      // show all if few pages
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (activePage <= 3) {
        pages.push(1, 2, 3, "...", totalPages);
      } else if (activePage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", activePage, "...", totalPages);
      }
    }

    return pages;
  };

  // const handleJump = () => {
  //   const page = parseInt(inputPage);
  //   if (!page || page < 1 || page > totalPages) {
  //     if (!toast.isActive("invalid-page-number"))
  //       toast({
  //         id: "invalid-page-number",
  //         // title: "Invalid page number",
  //         description: `Invaid page number`,
  //         status: "warning",
  //         duration: 3000,
  //         isClosable: true,
  //       });
  //     return;
  //   }
  //   onPageChange(page);
  //   setInputPage("");
  // };
  return (
    <>
      <Flex
        spacing={2}
        justify="center"
        border={"1px solid"}
        borderColor={borderColor}
        borderRadius={"10px"}
        h={"40px"}
        align={"center"}
      >
        {/* Previous Button */}
        <Button
          size="sm"
          border={"none"}
          variant="outline"
          isDisabled={activePage === 1}
          onClick={() => onPageChange(activePage - 1)}
          leftIcon={<ChevronLeftIcon />}
          color={textColor}
          fontWeight={"400"}
          // rightIcon={<Text opacity={"0.5"}>|</Text>}
        >
          Previous
        </Button>
        <Text display={"flex"} pl={"0.5"} alignItems={"center"} opacity={"0.3"}>
          |
        </Text>

        {/* Page Numbers */}
        {getPageNumbersToDisplay().map((page, index) =>
          typeof page === "number" ? (
            <Button
              key={index}
              border="none"
              size="sm"
              variant={activePage === page ? "solid" : "outline"}
              backgroundColor={activePage === page ? bgColor : "none"}
              color={activePage === page ? activeColor : inactiveColor}
              fontWeight={"400"}
              onClick={() => onPageChange(page)}
              borderRadius="2px"
              _hover={{ backgroundColor: "none" }}
            >
              {page}
            </Button>
          ) : (
            <Text
              key={index}
              px={2}
              display="flex"
              alignItems="center"
              fontSize="sm"
              opacity={0.6}
            >
              ...
            </Text>
          )
        )}

        {/* Next Button */}
        <Text display={"flex"} alignItems={"center"} pr={"0.5"} opacity={"0.3"}>
          |
        </Text>
        <Button
          size="sm"
          border={"none"}
          variant="outline"
          isDisabled={activePage === totalPages}
          onClick={() => onPageChange(activePage + 1)}
          rightIcon={<ChevronRightIcon />}
          // leftIcon={<Text opacity={"0.5"}>|</Text>}
          color={textColor}
          fontWeight={"400"}
        >
          Next
        </Button>
      </Flex>
      {/* <Flex
        align="center"
        gap={2}
        ml={4}
        flexWrap="nowrap"
        w={{ base: "100%", sm: "auto" }}
        maxW="fit-content"
      >
        <Text fontSize="sm">Go to:</Text>
        <Input
          size="sm"
          width="60px"
          type="number"
          placeholder="Pg"
          borderRadius={"10px"}
          value={inputPage}
          onChange={(e) => setInputPage(e.target.value)}
          _focus={{
            borderColor: theme.colors.custom.primary, // Custom purple border color on focus
            boxShadow: ` 0 0 0 1px ${theme.colors.custom.primary}`, // Custom purple box shadow
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleJump(); // Call the same function as the "Go" button
            }
          }}
        />
        <Button size="sm" onClick={handleJump}>
          Go
        </Button>
      </Flex> */}
    </>
  );
};

export default ChakraPagination;
