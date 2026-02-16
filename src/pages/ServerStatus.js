import {
  Box,
  Flex,
  Heading,
  Icon,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  HStack,
} from "@chakra-ui/react";
import { FaInfoCircle } from "react-icons/fa";
import { AiFillCheckCircle } from "react-icons/ai";
import { IoIosCloseCircle, IoMdWarning } from "react-icons/io";
import { MdRemoveCircle } from "react-icons/md";
import MobileHeader from "../components/MobileHeader";

const services = [
  { name: "Arcis Payments", status: "Operational" },
  { name: "Arcis Sites", status: "Operational" },
  { name: "Arcis Mail-POP", response: "59 ms", status: "Operational" },
  { name: "Analytics Plus Cloud", response: "116 ms", status: "Operational" },
  { name: "Bigin Marketplace", response: "198 ms", status: "Operational" },
  { name: "Customer Analytics", response: "247 ms", status: "Operational" },
  { name: "Marketplace MicroAgent", response: "155 ms", status: "Operational" },
  { name: "Qntrl", response: "58 ms", status: "Operational" },
  { name: "Qntrl Marketplace", response: "208 ms", status: "Operational" },
  { name: "Trainer Central", response: "55 ms", status: "Operational" },
  { name: "Vani", response: "151 ms", status: "Operational" },
  { name: "Zepto Mail", response: "54 ms", status: "Operational" },
];

const statusList = [
  { label: "Operational", icon: AiFillCheckCircle, color: "green.500" },
  { label: "Informational", icon: FaInfoCircle, color: "gray.500" },
  { label: "Under Maintenance", icon: IoIosCloseCircle, color: "blue.500" },
  { label: "Degraded Performance", icon: IoMdWarning, color: "yellow.500" },
  { label: "Partial Outage", icon: MdRemoveCircle, color: "orange.500" },
  { label: "Major Outage", icon: IoIosCloseCircle, color: "red.500" },
];

const ServerStatus = () => {
  return (
    <Box maxW="1440px" mx="auto" p={3}>
      {/* Header */}
      <MobileHeader title={"Arcis Health Status"} />
      <Flex
        justify="space-between"
        align="center"
        mb={4}
        borderBottom="1px"
        borderColor="gray.200"
        pb={3}
        display={{ base: "none", md: "none", lg: "flex" }}
      >
        <Heading size="lg" alignItems={"center"}>
          Arcis Health Status
        </Heading>
      </Flex>

      {/* Status Banner */}
      {/* <Box
        bg="green.500"
        color="white"
        p={3}
        textAlign="center"
        borderRadius="md"
      >
        <Text fontWeight="normal">All components are Operational</Text>
      </Box> */}

      {/* Component Summary */}
      <Box mt={{ base: "12", md: "5" }}>
        <Table size="md" borderRadius="8px" overflow="hidden" boxShadow="md">
          <Thead bg="gray.200">
            <Tr>
              <Th fontSize="md" fontWeight="bold" py={3} textAlign="left">
                Component Name
              </Th>
              <Th fontSize="md" fontWeight="bold" py={3} textAlign="center">
                Component Status
              </Th>
            </Tr>
          </Thead>

          <Tbody>
            {services.map((service, index) => (
              <Tr key={index} bg={index % 2 === 0 ? "white" : "gray.100"}>
                <Td py={4}>
                  <Text fontWeight="semibold" fontSize={"sm"}>
                    {service.name}
                  </Text>
                  {service.response && (
                    <Text fontSize="xs" color="gray.500">
                      Response Time: {service.response}
                    </Text>
                  )}
                </Td>
                <Td textAlign="center">
                  <Flex
                    alignItems="center"
                    justifyContent="center"
                    color="green.500"
                  >
                    <Icon as={AiFillCheckCircle} color="green.500" mr={2} />
                    <Text fontSize={"sm"}>{service.status}</Text>
                  </Flex>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>

      <Box mt={5}>
        <HStack
          bg="gray.100"
          p={{ base: 2, md: 3 }}
          boxShadow="md"
          borderRadius="md"
          spacing={{ base: 3, md: 5 }}
          justify="center"
          wrap="wrap"
        >
          {statusList.map(({ label, icon, color }) => (
            <HStack key={label} spacing={2}>
              <Icon as={icon} color={color} boxSize={{ base: 4, md: 5 }} />
              <Text fontSize={{ base: "xs", md: "sm" }}>{label}</Text>
            </HStack>
          ))}
        </HStack>
      </Box>
    </Box>
  );
};

export default ServerStatus;
