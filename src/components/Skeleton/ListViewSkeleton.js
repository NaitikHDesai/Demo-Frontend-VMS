import {
  Box,
  Flex,
  SimpleGrid,
  Skeleton,
  SkeletonText,
} from "@chakra-ui/react";
import React from "react";

function ListViewSkeleton() {
  return (
    <SimpleGrid
      columns={{ base: 1, sm: 2, md: 3, lg: 4 }}
      spacingX={{ base: 6, sm: 8, md: 12, lg: 16 }}
      spacingY={{ base: 3, sm: 4, md: 6, lg: 6 }}
      mt={{ base: 4, md: 4, lg: 6 }}
    >
      {[...Array(20)].map((_, index) => (
        <Flex
          key={index}
          borderRadius="8px"
          overflow="hidden"
          bg="custom.primary"
        >
          <Skeleton width="80px" height="87px" borderRadius="8px" mr={4} />
          <Box flex="1">
            <SkeletonText noOfLines={2} spacing="4" />
          </Box>
        </Flex>
      ))}
    </SimpleGrid>
  );
}

export default ListViewSkeleton;
