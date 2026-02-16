import { Box, SimpleGrid, Skeleton, SkeletonText } from "@chakra-ui/react";
import React from "react";

function GridViewSkeleton() {
  return (
    <SimpleGrid
      columns={{ base: 1, sm: 2, md: 2, lg: 3 }}
      spacingX={{ base: 6, sm: 8, md: 12, lg: 16 }}
      spacingY={{ base: 4, sm: 6, md: 8, lg: 8 }}
      mt={{ base: 3, md: 4, lg: 6 }}
      w="100%"
    >
      {[...Array(6)].map((_, index) => (
        <Box key={index} borderRadius="8px" overflow="hidden">
          <Skeleton
            height={{ base: "211px", md: "251.6px" }}
            borderRadius="8px"
          />
          <Box p={2} bg="custom.primary">
            <SkeletonText noOfLines={2} spacing="4" />
          </Box>
        </Box>
      ))}
    </SimpleGrid>
  );
}

export default GridViewSkeleton;
