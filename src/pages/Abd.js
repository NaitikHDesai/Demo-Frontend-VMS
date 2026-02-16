import React, { useEffect, useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  FormControl,
  FormLabel,
  Input,
  Button,
  Box,
  useColorModeValue,
  Text,
  IconButton,
  InputGroup,
  InputLeftElement,
  Flex,
  useDisclosure,
  Divider,
  Grid,
  useToast,
  Skeleton,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  InputRightElement,
} from "@chakra-ui/react";
import { RiArrowGoBackLine } from "react-icons/ri";
import MobileHeader from "../components/MobileHeader";
import { IoIosArrowBack } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";
import theme from "../theme";
import CustomCard from "../components/CustomCard";
import { BsCurrencyDollar } from "react-icons/bs";
import GroupingCard from "../components/GroupingCard";
import { getAllCameras } from "../actions/cameraActions";
import Select from "react-select";
import { addGroup } from "../actions/groupingActions";
import NoGroupsFound from "../components/NoGroupsFound";
import { ChevronRightIcon } from "@chakra-ui/icons";
import { Link } from "react-router-dom";
import { getAbd } from "../actions/abdAction";
import AbdCard from "../components/AbdCard";

const Abd = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [activeModal, setActiveModal] = useState(null);
  const [didDropdown, setDidDropdown] = useState([]);
  const [selectedDids, setSelectedDids] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [location, setLocation] = useState("");
  const [abdData,setAbdData]=useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const MAX_CHARACTERS = 15;
  const toast = useToast();

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const openModal = async (modal) => {
    const getAllCamera = await getAllCameras(1, 100);
    // setDidDropdown(getAllCamera.cameras.map(camera => camera.deviceId));
    const cameraDropdownOptions = getAllCamera.cameras.map((camera) => ({
      value: camera.deviceId, // Key (device ID)
      label: `${camera.name} `, // Value (Name + ID for display)
    }));
    setDidDropdown(cameraDropdownOptions);
    // console.log("getAllCameras", didDropdown);
    setActiveModal(modal);
    onOpen();
  };

  const handleAddGroup = async () => {
    if (!groupName.trim() || !location.trim() || !selectedDids.length) {
      toast({
        title: "Please enter a group name,location and select cameras.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }
    const regex = /^[a-zA-Z0-9 _-]+$/;

    if (!regex.test(groupName) || !regex.test(location)) {
      toast({
        description:
          "Only letters, numbers, spaces, underscores, and hyphens are allowed.",
        status: "error",
        duration: 1500,
        isClosable: true,
      });
      return;
    }
    try {
      const response = await addGroup(groupName, location, selectedDids);
      toast({
        title: "Group Added Successfully.",
        // description: "Check the server for the converted file.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
      fetchData();
      closeModal();
    } catch (error) {
      toast({
        title: "Error Adding Group.",
        // description: "Check the server for the converted file.",
        status: "Error",
        duration: 5000,
        isClosable: true,
      });
      console.log(error);
    }
  };

  const transformedOptions = didDropdown.map((did) => {
    return {
      value: did.value, // Device ID
      label: did.label, // Camera Name
    };
  });

  // Fetch API data
  const fetchData = async () => {
    setIsLoading(true);
    const response = await getAbd();
    setAbdData(response.data || []);
    console.log("responsee", response);
    setIsLoading(false);
  };

  const handleGroupView = (deviceIds) => {
    // console.log("group", deviceIds);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectChange = (selected) => {
    // console.log("Selected:", selected);
    setSelectedDids(selected);
  };

  const closeModal = () => {
    setActiveModal(null);

    setGroupName("");
    setLocation("");
    setSelectedDids([]);
    onClose();
  };

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const searchGroup = async () => {
    setIsLoading(true);
    const response = await getAbd(search);
    console.log("response", response);
    setAbdData(response.data || []);
    setIsLoading(false);
  };
  return (
    <Box p={3} maxW="1440px" mx="auto" mb={{ base: "20", md: "5" }}>
      <MobileHeader title="Abd Device" />
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="left"
        flexDirection={{ base: "column", md: "row" }}
        gap={{ base: 4, md: 6 }}
        mt={{ base: "12", md: "0" }}
      // pb={{ base: 2, md: 0 }}
      >
        {/* <Text
          display={{ base: "none", md: "block" }}
          fontSize={{ base: "lg", md: "2xl" }}
          fontWeight="bold"
          textAlign={{ base: "center", md: "left" }}
        >
          Grouping
        </Text> */}

        <Breadcrumb
          // pl={{ base: 2, md: 3 }}
          fontSize="lg"
          spacing="8px"
          separator={<ChevronRightIcon color="gray.500" />}
        >
          <BreadcrumbItem>
            <BreadcrumbLink as={Link} to="/cameras">
              Cameras
            </BreadcrumbLink>
          </BreadcrumbItem>

          <BreadcrumbItem>
            <BreadcrumbLink
              as={Link}
              to="/abd"
              isCurrentPage
              fontWeight="bold"
            >
              Abd
            </BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>
        <Box
          display={{ base: "none", md: "none", lg: "flex" }}
          _hover={{ fontWeight: "bold" }}
          onClick={() => window.history.back()}
        >
          <IconButton
            icon={<RiArrowGoBackLine />}
            aria-label="Go Back"
            variant="plain"
            mr={-1}
          />
          <Text
            fontSize={{ base: "sm", md: "sm" }}
            fontWeight={"700"}
            cursor="pointer"
            display="flex"
            alignItems="center"
          >
            Back
          </Text>
        </Box>
      </Box>
      <Flex gap={4} mt={{ base: 4, md: 0 }}>
        {/* <Button
          variant="outline"
          // colorScheme="purple"
          //   backgroundColor={"#BF83FC"}
          fontSize={{ base: "sm", md: "md" }}
          size="md"
          px={6}
          borderRadius="md"
          _hover={{ bg: theme.colors.custom.primary }}
          transition="all 0.2s"
          fontWeight="normal"
          // color={"black"}
          color={useColorModeValue(
            theme.colors.custom.lightModeText,
            theme.colors.custom.darkModeText
          )}
          onClick={() => {
            openModal("addnewgroup");
          }}
          borderColor={textColor}
        >
          Add new group
        </Button> */}
        <InputGroup maxW="300px">
          {/* Hides search input on mobile */}
          <Input
            placeholder="Search ABD "
            _placeholder={{ color: textColor, fontSize: "15px" }}
            _focus={{
              borderColor: focusColor,
              boxShadow: ` 0 0 0 0.35px ${focusColor}`,
            }}
            _hover={{
              boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
              borderColor: focusColor, // keep border unchanged
            }}
            borderColor={secondaryTextColor}
            color={textColor}
            borderRadius={"10px"}
            value={search}
            onChange={(e) => {
              let input = e.target.value;
              if (input.startsWith(" ")) {
                input = input.trimStart();
              }
              const allowedInput = input
                .replace(/[^a-zA-Z0-9\s\-&_]/g, "") // added & inside the character class
                .slice(0, 15);
              setSearch(allowedInput);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                searchGroup(); // Trigger search when pressing Enter
              }
            }}
          />
          <InputLeftElement>
            <IconButton
              icon={<IoSearchOutline size="20px" />}
              // onClick={(e) => fetchAllCameras(page, 6, search)}
              variant="ghost"
              aria-label="Search"
              _hover={{ bg: "transparent" }} // Remove background on hover
              _focus={{ boxShadow: "none" }} // Remove focus outline
              _active={{ bg: "transparent" }} // Remove background on active state
            />
          </InputLeftElement>
        </InputGroup>
      </Flex>
      <Flex gap={4} mt={4} mb={4} alignItems={"center"}>
        ABD <Divider borderColor={secondaryTextColor} />
      </Flex>

      {isLoading ? (
        <Grid
          width="100%"
          templateColumns={{
            base: "repeat(1, 1fr)",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            lg: "repeat(4, 1fr)",
            xl: "repeat(4, 1fr)",
          }}
          gap={6}
          margin="0% 0% 2%"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} height="100px" borderRadius="md" />
          ))}
        </Grid>
      ) : abdData.length === 0 ? (
        <NoGroupsFound />
      ) : (
        <Grid
          width="100%"
          templateColumns={{
            base: "repeat(1, 1fr)",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            lg: "repeat(4, 1fr)",
            xl: "repeat(4, 1fr)",
          }}
          rowGap={6} // smaller vertical gap
          columnGap={14} // keep large horizontal gap
          margin="0% 0% 2%"
        >
          {abdData.map((abd) => (
            <AbdCard
              key={abd._id} // Use a unique key for each card
              title={abd.name || `Abd-${abd.id}`}
              location={abd.location || "Unknown Location"}
              channel={abd.channel || "0"}
              deviceId={abd.deviceId}
              assignDevice={abd.assignDevice || "0"}
              color="black"
              bcolor="white"
              IconComponent={BsCurrencyDollar} // Replace with appropriate icon if needed
            //   deviceIds={group.deviceIds || []}
              abdId={abd._id}
              refreshGroups={fetchData}
            />
          ))}
        </Grid>
      )}

      {/* Modals */}
      {/* Add Device Id Modal */}
      <Modal
        onClose={closeModal}
        isOpen={isOpen && activeModal === "addnewgroup"}
        isCentered
        size={"lg"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          w={{ base: "90%", md: "100%", lg: "100%" }}
          bg={useColorModeValue("white", theme.colors.custom.darkModeBg)}
          color={"black"}
          width={{ base: "90%", md: "100%" }}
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
            Add New Group
          </ModalHeader>
          <ModalBody textAlign="center">
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              width="100%"
              //   padding="10px"
              p={1}
            >
              <FormControl width={{ base: "95%", md: "350px" }} mt={1}>
                <FormLabel
                  htmlFor="device-name"
                  textAlign="start"
                  color={useColorModeValue(
                    theme.colors.custom.lightModeText,
                    theme.colors.custom.darkModeText
                  )}
                  fontWeight={"700"}
                >
                  Group Name:
                </FormLabel>
                <InputGroup>
                  <Input
                    id="device-name"
                    placeholder="Group Name"
                    _placeholder={{
                      color: secondaryTextColor,
                      fontSize: "15px",
                    }}
                    borderColor={secondaryTextColor}
                    borderRadius="10px"
                    color={textColor}
                    px={4}
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    _focus={{
                      borderColor: focusColor,
                      boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                    }}
                    _hover={{
                      boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                      borderColor: focusColor, // keep border unchanged
                    }}
                    maxLength={MAX_CHARACTERS}
                  />
                  <InputRightElement width={"4em"}>
                    <Box color={secondaryTextColor} fontSize="sm">
                      {groupName?.length} / {MAX_CHARACTERS}
                    </Box>
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl width={{ base: "95%", md: "350px" }} mt={4}>
                <FormLabel
                  htmlFor="device-id"
                  textAlign="start"
                  color={useColorModeValue(
                    theme.colors.custom.lightModeText,
                    theme.colors.custom.darkModeText
                  )}
                  fontWeight={"700"}
                >
                  Location:
                </FormLabel>
                <InputGroup>
                  {" "}
                  <Input
                    id="device-id"
                    placeholder="Location"
                    _placeholder={{
                      color: secondaryTextColor,
                      fontSize: "15px",
                    }}
                    borderColor={secondaryTextColor}
                    borderRadius="10px"
                    color={textColor}
                    px={4}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    _focus={{
                      borderColor: focusColor,
                      boxShadow: ` 0 0 0 0.35px ${focusColor}`,
                    }}
                    _hover={{
                      boxShadow: `0 0 0 0.3px ${focusColor}`, // show shadow on hover
                      borderColor: focusColor, // keep border unchanged
                    }}
                    maxLength={MAX_CHARACTERS}
                  />
                  <InputRightElement width={"4em"}>
                    <Box color={secondaryTextColor} fontSize="sm">
                      {location?.length} / {MAX_CHARACTERS}
                    </Box>
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl width={{ base: "95%", md: "350px" }} mt={4}>
                <FormLabel
                  htmlFor="device-id"
                  textAlign="start"
                  color={useColorModeValue(
                    theme.colors.custom.lightModeText,
                    theme.colors.custom.darkModeText
                  )}
                  fontWeight={"700"}
                >
                  Select Devices: (Max 6)
                </FormLabel>

                <Select
                  placeholder="Select Devices"
                  _placeholder={{
                    color: secondaryTextColor,
                    fontSize: "15px",
                  }}
                  isMulti
                  value={selectedDids}
                  options={transformedOptions}
                  onChange={(selectedOptions) => {
                    if (selectedOptions.length <= 6) {
                      handleSelectChange(selectedOptions);
                    }
                  }}
                  isOptionDisabled={(option) =>
                    selectedDids.length >= 6 &&
                    !selectedDids.some(
                      (selected) => selected.value === option.value
                    )
                  }
                  color={textColor}
                  size={{ base: "sm", md: "md" }}
                  styles={{
                    control: (provided) => ({
                      ...provided,
                      borderRadius: "10px", // Ensures borderRadius is applied
                      borderColor: secondaryTextColor,
                      padding: "4px",
                    }),
                    placeholder: (provided) => ({
                      ...provided,
                      color: secondaryTextColor,
                      textAlign: "left", // Aligns the placeholder text to the left
                    }),
                    menu: (provided) => ({
                      ...provided,
                      borderRadius: "10px", // Applies borderRadius to the dropdown menu
                      textAlign: "left",
                    }),
                    option: (provided) => ({
                      ...provided,
                      textAlign: "left", // Aligns options text to the left
                    }),
                  }}
                />
              </FormControl>

              {/* <Text
                                fontSize="sm"
                                mt={2}
                                textAlign="start"
                                color="gray.500"
                                width="350px"
                            >
                                Find this ID in your mail
                            </Text> */}
            </Box>
          </ModalBody>
          {/* <Divider mt={2} /> */}
          <Box
            mt={8}
            borderBottomWidth="2px"
            borderBottomStyle="solid"
            borderColor={borderColor}
          />
          <ModalFooter
            flexDirection="column"
            alignItems="center"
            p={0}
            mt={3}
            mb={3}
          >
            <Flex
              direction={"row"}
              alignItems="center"
              justifyContent="center"
              w="100%"
              gap={4}
            >
              <Button
                onClick={closeModal}
                w="144px"
                h={"34px"}
                border="1px"
                background="0"
                color={closeColor}
                borderColor={closeColor}
                borderRadius={"8px"}
                _hover={{ background: "none" }}
              >
                Cancel
              </Button>

              <Button
                onClick={handleAddGroup}
                w="144px"
                h={"34px"}
                background={useColorModeValue(
                  theme.colors.custom.primary,
                  theme.colors.custom.darkModePrimary
                )}
                color={useColorModeValue(
                  theme.colors.custom.lightModeText,
                  theme.colors.custom.darkModeText
                )}
                // isDisabled={!cameraName.trim() || !deviceId.trim()} // Disable if fields are empty
                fontWeight={"normal"}
                _hover={{
                  backgroundColor: useColorModeValue(
                    theme.colors.custom.darkModePrimary,
                    theme.colors.custom.primary
                  ),
                  color: useColorModeValue(
                    theme.colors.custom.darkModeText,
                    theme.colors.custom.lightModeText
                  ),
                }}
                borderRadius={"8px"}
                isDisabled={
                  !groupName.trim() || !location.trim() || selectedDids.length === 0
                }
              >
                Add Group
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default Abd;
