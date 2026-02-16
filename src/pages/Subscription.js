import React, { useEffect, useState } from "react";
import {
  useToast,
  ChakraProvider,
  Box,
  Button,
  Text,
  Flex,
  VStack,
  Switch,
  Stack,
  Heading,
  Spacer,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  FormControl,
  FormLabel,
  Checkbox,
  ModalFooter,
  RadioGroup,
  Radio,
  Grid,
  GridItem,
  Input,
  useColorModeValue,
  Textarea,
  InputGroup,
  InputLeftAddon,
  Icon,
  Table,
  Thead,
  Tr,
  Th,
  Tbody,
  Td,
  Skeleton,
  useDisclosure,
  TableContainer,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionIcon,
  AccordionPanel,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from "@chakra-ui/react";
import { IoIosCheckmarkCircle } from "react-icons/io";
import theme from "../theme";
import {
  activateGpt,
  addOrUpdateCloudPlans,
  createOrder,
  getAIPlans,
  getFinalPrice,
  getMasterPlans,
} from "../actions/planActions";
import { getAllCameras } from "../actions/cameraActions";
import Select from "react-select";
import { FaLock } from "react-icons/fa";
import axios from "axios";
import MobileHeader from "../components/MobileHeader";
import { getCloudPlans, removeAiNameFromCloudPlan } from "../actions/aiActions";
import FrModel from "../components/Modals/FrModel";
import Slider from "react-slick";
import { Global } from "@emotion/react";
import { HiDotsVertical } from "react-icons/hi";

const SubscriptionCard = ({
  name,
  price,
  features,
  color,
  darkColor,
  openModal,
  textColor,
}) => (
  <Flex
    direction="column"
    borderRadius="10px"
    borderWidth="1px"
    // borderColor={useColorModeValue('custom.darkModeText', 'custom.darkModeBg')}
    // p={6}
    bg={useColorModeValue("custom.darkModeText", "custom.darkModeBg")}
    width={{ base: "100%", md: "300px" }}
    textAlign="left"
    boxShadow={{ base: "none", md: "1px 2px 20px 1px rgba(0, 0, 0, 0.25)" }}
    position="relative"
    minHeight={{ base: "515px", md: "480px", lg: "450px" }}
  >
    <Box
      h="14px"
      bg={useColorModeValue(color, darkColor)}
      borderTopRadius="10px"
      mb={-2}
    />
    <Box p={6}>
      <Heading
        as="h3"
        size="lg"
        fontWeight={"400"}
        mb={2}
        color={useColorModeValue("custom.lightModeText", "custom.darkModeText")}
      >
        {name}
      </Heading>
      <Text
        fontSize="4xl"
        fontWeight="bold"
        color={useColorModeValue("custom.lightModeText", "custom.darkModeText")}
      >
        ₹{price}
      </Text>
      <Text
        fontSize="sm"
        color={useColorModeValue(
          "custom.lightSecondaryText",
          "custom.darkSecondaryText"
        )}
        mb={4}
      >
        Everything You Need To Get Started:
      </Text>
      <Stack spacing={3} align="left" mb={4}>
        {features.map((feature, index) => (
          <Flex key={index} color="gray.600">
            <IoIosCheckmarkCircle
              style={{ color: theme.colors.custom.primary, marginRight: "8px" }}
            />
            <Text color={textColor} fontSize="xs">
              {feature}
            </Text>
          </Flex>
        ))}
      </Stack>
    </Box>
    <Spacer />
    <Button
      colorScheme="blue"
      variant="outline"
      m={4}
      onClick={() => openModal({ name, price, features, color })}
      isDisabled={name === "Basic" || name === "ENTERPRISE"}
    >
      {name === "Basic" ? "FREE" : "Subscribe Now"}
    </Button>
  </Flex>
);

const Subscription = () => {
  const toast = useToast();
  useEffect(() => {
    const scriptId = "razorpay-checkout-script";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.id = scriptId; // Add an ID to the script
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const [plans, setPlans] = useState([]);
  const [cloudPlans, setCloudPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [plansLoading, setPlansLoading] = useState(true);

  const redColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const textReverseColor = useColorModeValue(
    "custom.darkModeText",
    "custom.lightModeText"
  );

  const handleDeactivate = async (deviceId, ai_name) => {
    try {
      console.log("bcjgbwcw",deviceId,ai_name)
      const result = await removeAiNameFromCloudPlan(deviceId, ai_name);
      // console.log("removeAiNameFromCloudPlan", result);
      if (result.success) {
        toast({
          description: "Deactivation successful",
          status: "success",
          duration: 1500,
          isClosable: true,
        });
        fetchCloudPlans();
        // Optionally, refresh the UI or state here
      } else {
        console.error(
          "Failed to remove AI name from cloud plan:",
          result.message
        );
      }
    } catch (err) {
      console.error("An error occurred during deactivation:", err);
    }
  };

  const tableHeaderColor = useColorModeValue(
    "custom.dashboardCardLight",
    "custom.dashboardCardDark"
  );

  const tableBorderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const inactiveDot = useColorModeValue("#4E5258", "#A3AEBD");
  const activeDot = useColorModeValue("#1A1A1A", "#FFFFFF");

  const cardBgColor = useColorModeValue("#EAEAEA", "#2B2B2B");
  const cardBorderColor = useColorModeValue("gray.200", "gray.600");

  const accordionBgActive = useColorModeValue(
    theme.colors.custom.primary,
    theme.colors.custom.darkModePrimary
  );

  const fetchData = async () => {
    setPlansLoading(true);
    try {
      const result = await getMasterPlans();
      setPlans(result.data);
    } catch (err) {
      console.error("Error fetching master plans:", err);
    } finally {
      setPlansLoading(false);
    }
  };

  const fetchCloudPlans = async () => {
    setLoading(true);
    try {
      const response = await getCloudPlans();
      // console.log("hejfer",response)
      setCloudPlans(response.plans || []);
    } catch (error) {
      console.error("Error fetching cloud plans:", error);
      toast({
        title: "Failed to load cloud plans.",
        description: error.message || "An unexpected error occurred.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchCloudPlans();
  }, []);

  const [aiSubscriptionPlans, setAiSubscriptionPlans] = useState([]);
  const [storagePlan, setStoragePlan] = useState([]);
  const [didDropdown, setDidDropdown] = useState([]);
  const [selectedDids, setSelectedDids] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAIOptions, setSelectedAIOptions] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [aiPrice, setAiPrice] = useState(0);
  const [isAnnually, setIsAnnually] = useState(false);
  const [selectedPlanOptions, setSelectedPlanOptions] = useState([]);
  // const [isAnnually, setIsAnnual] = useState(true);
  const [includeAI, setIncludeAI] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [didForPlan, setDidForPlan] = useState(null);
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const {
    isOpen: isFRModalOpen,
    onOpen: openFrModal,
    onClose: closeFrModal,
  } = useDisclosure();

  const [selectedFrDetials, setSelectedFrDetials] = useState();

  const options =
    didDropdown && didDropdown.length > 0
      ? didDropdown.map((did) => ({
          value: did, // `did` is the deviceid
          label: did, // Use the deviceid as the label as well
        }))
      : [];

  const transformedOptions = didDropdown.map((did) => {
    return {
      value: did.value, // Device ID
      label: did.label, // Camera Name
    };
  });

  const handleSelectChange = (selected) => {
    // console.log("Selected:", selected);
    setSelectedDids(selected);
  };

  const openModal = async (plan) => {
    const result = await getAIPlans(plan.name);
    // console.log("samjho", result);
    setAiSubscriptionPlans(result.data[0].aiFeatures);
    setStoragePlan(result.data[0].storagePlan);
    const getAllCamera = await getAllCameras(1, 100);
    const cameraDropdownOptions = getAllCamera.cameras.map((camera) => ({
      value: camera.deviceId, // Key (device ID)
      label: `${camera.name} `, // Value (Name + ID for display)
    }));
    setDidDropdown(cameraDropdownOptions);
    setSelectedPlan(plan); // Store the entire plan object here
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedAIOptions([]);
    setSelectedPlanOptions([]);
    setAiPrice(0);
  };

  const calculatePrice = (plan) => {
    if (!plan) return 0;
    // let price = isAnnually ? plan.annually : plan.monthly;
    let price = plan.price;
    if (includeAI) {
      price += aiPrice;
    }
    return price;
  };

  const handleChange = (selected) => {
    setSelectedOptions(selected);
    handleCategoryChange(selected); // Pass the selected options to your handler
  };

  const handleCategoryChange = (selectedOptions) => {
    const values = selectedOptions
      ? selectedOptions.map((option) => option.value)
      : [];
    setDidForPlan(values); // Update the state with the array of selected subdeviceid values
  };

  const handlePlanOptionChange = (selectedValue) => {
    setSelectedPlanOptions(selectedValue); // selectedValue will be the new selected plan
  };

  const handleAIOptionChange = (e) => {
    const value = e.target.value;
    setSelectedAIOptions((prev) =>
      prev.includes(value)
        ? prev.filter((option) => option !== value)
        : [...prev, value]
    );
  };

  useEffect(() => {
    const updateTotalPrice = () => {
      // Calculate AI Options Price
      const totalAiPrice = selectedAIOptions.reduce((acc, option) => {
        const feature = aiSubscriptionPlans.find((f) => f.name === option);
        if (feature) {
          return (
            acc +
            (isAnnually ? feature.aiAnnuallyPrice : feature.aiMonthlyPrice)
          );
        }
        return acc;
      }, 0);

      // Calculate DVR Plan Price
      const selectedDvrPlan = storagePlan.find(
        (plan) => plan.planName === selectedPlanOptions
      );
      const dvrPlanPrice = selectedDvrPlan ? selectedDvrPlan.price : 0;

      // Add both AI options price and DVR plan price
      const totalPrice = totalAiPrice + dvrPlanPrice;

      // Update the AI price
      setAiPrice(totalPrice);
    };

    updateTotalPrice();
  }, [selectedAIOptions, isAnnually, selectedPlanOptions, storagePlan]); // Add selectedPlanOptions to dependency array

  // Toggle handler for the Switch
  const togglePlan = () => {
    setIsAnnually((prevState) => !prevState);
    // console.log("anualllllll", isAnnually);
  };

  // PROCEED TO PAY BUTTON ONWARDS

  const [finalAmt, setFinalAmt] = useState(0);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const borderColor = useColorModeValue("gray.200", "gray.700");
  const bgColor = useColorModeValue("#FCFCFC", "#231F1F");
  const hoverColor = useColorModeValue("#54637A", "#C8D6E5");

  const hoverTextColor = useColorModeValue(
    theme.colors.custom.darkModeText,
    theme.colors.custom.lightModeText
  );

  const boxShadowColor = useColorModeValue("lg", "2xl");

  // const handleProceedToAddress = async () => {
  //   const planType = isAnnually ? "Annually" : "monthly";
  //   // Close the first modal and open the address modal
  //   const result = await getFinalPrice(selectedPlan.name, planType, selectedAIOptions, selectedPlanOptions);
  //   setFinalAmt(result.data);
  //   setIsModalOpen(false);
  //   setIsAddressModalOpen(true);
  // };

  const handleProceedToAddress = async () => {
    // const deviceID = selectedDids.map((item) => item.value);
    // console.log("hello", selectedDids, selectedAIOptions);
    // Close the first modal and open the address modal
    const result = await addOrUpdateCloudPlans(selectedDids, selectedAIOptions);
    setIsModalOpen(false);
    toast({
      title: "Plan Added Successfully",
      // description: "The video failed to load.",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
    fetchCloudPlans();
  };

  const closeAddressModal = () => {
    setIsAddressModalOpen(false);
  };

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    contact: "",
  });

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const isFormComplete = Object.values(formData).every(
    (field) => field.trim() !== ""
  );

  // PAYMENT BUTTON ONWARDS

  const currentTime = new Date();
  const formattedDate = currentTime.toLocaleDateString("en-GB");

  // Parse formattedDate back to a Date object
  const parts = formattedDate.split("/");
  const date = new Date(parts[2], parts[1] - 1, parts[0]);

  // Add 28 days to the date
  date.setDate(date.getDate() + 28);

  // Format the new date back to 'en-GB' format
  const formattedEndDate = date.toLocaleDateString("en-GB");

  const handlePayment = async () => {
    const amount = 10000;
    try {
      if (!amount) {
        console.error("Amount is not provided");
        return;
      }

      // Step 1: Create order in backend
      const orderDetails = {
        amount: 100 * 100, // Amount in the smallest currency unit
        currency: "INR",
        receipt: `order_rcptid_${Date.now()}`,
        notes: {
          key1: "value1",
          key2: "value2",
        },
        shippingInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pinCode: formData.pincode,
          phoneNo: formData.contact,
        },
        orderItems: {
          cameraName: "Camera 1",
          cameraType: "Type A",
          quantity: 2,
          price: 100,
          planName: selectedPlan.name,
          featuresList: selectedAIOptions,
          planDays: 28,
          planStartDate: formattedDate,
          planEndDate: formattedEndDate,
          deviceId: selectedOptions,
          storagePlan: selectedPlanOptions,
        },
      };

      // Use the createOrder function from actions
      const orderResponse = await createOrder(
        orderDetails.amount,
        orderDetails.currency,
        orderDetails.receipt,
        orderDetails.notes,
        orderDetails.shippingInfo,
        orderDetails.orderItems
      );

      // Handle the response from createOrder
      // console.log("Order created successfully:", orderResponse);
      // You can proceed with payment flow using the returned orderResponse

      // console.log("Order Response Hittu:", orderResponse.data);

      // Step 2: Get Razorpay order details from backend response
      const { id: order_id } = orderResponse.data;
      // console.log("Order Response 2:", order_id);

      // Step 3: Open Razorpay checkout
      const options = {
        key: "rzp_test_ioFPZksKePXDlm", // Your Razorpay API key
        amount: 100 * 100, // Convert to the smallest currency unit (paise)
        currency: "INR",
        name: "Your Company Name",
        description: "Description of the order",
        order_id: order_id, // The order ID returned from backend
        handler: async (response) => {
          try {
            // Handle the success response here
            const paymentResponse = await axios.post(
              `${process.env.REACT_APP_BASE_URL}/api/plan/verifyPayment`,
              {
                order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            );

            if (paymentResponse.data.success) {
              // Log payment details to the console
              // console.log("Payment Details:", {
              //   order_id: response.razorpay_order_id,
              //   payment_id: response.razorpay_payment_id,
              //   signature: response.razorpay_signature,
              //   amount: 100 * 100,
              //   currency: "INR",
              //   notes: {
              //     key1: "value1",
              //     key2: "value2",
              //   },
              //   status: "successful",
              // });
              alert("Payment Successful");
            } else {
              // Log failed payment details to the console
              console.log("Failed Payment Details:", {
                order_id: response.razorpay_order_id,
                payment_id: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                amount: 100 * 100,
                currency: "INR",
                notes: {
                  key1: "value1",
                  key2: "value2",
                },
                status: "failed",
              });
              alert("Payment Verification Failed");
            }
          } catch (error) {
            console.error("Error verifying payment:", error);
          }
          // You can send the payment details to your backend for further processing
        },
        prefill: {
          name: "Purvesh",
          email: "rutvikjani22@gmail.com",
          contact: "8401918193",
        },
        theme: {
          color: "#F37254", // Customize the color of the Razorpay modal
        },
      };

      // console.log("Razorpay Options:", options);

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Error during payment process", error);
    }
  };

  const hello = function () {
    console.log("Hello");
  };

  // const handlePayment = async (amount) => {
  //   try {
  //     // if (!amount) {
  //     //   console.error("Amount is not provided");
  //     //   return;
  //     // }

  //     // Step 1: Create order in backend
  //     const orderDetails = {
  //       amount: 0, // Amount in the smallest currency unit
  //       currency: "INR",
  //       receipt: `order_rcptid_${Date.now()}`,
  //       notes: {
  //         key1: "value1",
  //         key2: "value2",
  //       },
  //       shippingInfo: {
  //         firstName: formData.firstName,
  //         lastName: formData.lastName,
  //         email: formData.email,
  //         address: formData.address,
  //         city: formData.city,
  //         state: formData.state,
  //         pinCode: formData.pincode,
  //         phoneNo: formData.contact,
  //       },
  //       orderItems: {
  //         cameraName: "Camera 1",
  //         cameraType: "Type A",
  //         quantity: 2,
  //         price: 100,
  //         planName: selectedPlan.name,
  //         featuresList: selectedAIOptions,
  //         planDays: 28,
  //         planStartDate: formattedDate,
  //         planEndDate: formattedEndDate,
  //         deviceId: selectedOptions,
  //         storagePlan: selectedPlanOptions,
  //       },
  //     };

  //     // Use the createOrder function from actions
  //     const orderResponse = await createOrder(
  //       orderDetails.amount,
  //       orderDetails.currency,
  //       orderDetails.receipt,
  //       orderDetails.notes,
  //       orderDetails.shippingInfo,
  //       orderDetails.orderItems
  //     );

  //     // Handle the response from createOrder
  //     console.log("Order created successfully:", orderResponse);
  //     // You can proceed with payment flow using the returned orderResponse

  //     console.log("Order Response Hittu:", orderResponse.data);

  //     // Step 2: Get Razorpay order details from backend response
  //     const { id: order_id } = orderResponse.data;
  //     console.log("Order Response 2:", order_id);

  //     //step 3(replace it with below for turning razorpay on): Hit api directly
  //     const paymentResponse = await axios.post(
  //       `${process.env.REACT_APP_BASE_URL}/api/plan/verifyPayment`,
  //       {
  //         order_id: order_id,
  //       },
  //       { withCredentials: true }
  //     );
  //     toast({
  //       title: "Plan Added Successfully",
  //       // description: "The video failed to load.",
  //       status: "success",
  //       duration: 3000,
  //       isClosable: true,
  //     });
  //     closeAddressModal();

  //     // Step 3: Open Razorpay checkout
  //     // const options = {
  //     //   key: 'rzp_test_ioFPZksKePXDlm', // Your Razorpay API key
  //     //   amount: amount * 100, // Convert to the smallest currency unit (paise)
  //     //   currency: 'INR',
  //     //   name: "Your Company Name",
  //     //   description: "Description of the order",
  //     //   order_id: order_id, // The order ID returned from backend
  //     //   handler: async (response) => {
  //     //     try {
  //     //       // Handle the success response here
  //     //       const paymentResponse = await axios.post(`${process.env.REACT_APP_BASE_URL}/api/plan/verifyPayment`, {
  //     //         order_id: response.razorpay_order_id,
  //     //         razorpay_payment_id: response.razorpay_payment_id,
  //     //         razorpay_signature: response.razorpay_signature
  //     //       },
  //     //         { withCredentials: true });

  //     //       if (paymentResponse.data.success) {

  //     //         // Log payment details to the console
  //     //         console.log('Payment Details:', {
  //     //           order_id: response.razorpay_order_id,
  //     //           payment_id: response.razorpay_payment_id,
  //     //           signature: response.razorpay_signature,
  //     //           amount: amount * 100,
  //     //           currency: 'INR',
  //     //           notes: {
  //     //             key1: 'value1',
  //     //             key2: 'value2'
  //     //           },
  //     //           status: 'successful'
  //     //         });
  //     //         alert('Payment Successful');
  //     //       } else {

  //     //         // Log failed payment details to the console
  //     //         console.log('Failed Payment Details:', {
  //     //           order_id: response.razorpay_order_id,
  //     //           payment_id: response.razorpay_payment_id,
  //     //           signature: response.razorpay_signature,
  //     //           amount: amount * 100,
  //     //           currency: 'INR',
  //     //           notes: {
  //     //             key1: 'value1',
  //     //             key2: 'value2'
  //     //           },
  //     //           status: 'failed'
  //     //         });
  //     //         alert('Payment Verification Failed');
  //     //       }
  //     //     } catch (error) {
  //     //       console.error('Error verifying payment:', error);
  //     //     }
  //     //     // You can send the payment details to your backend for further processing
  //     //   },
  //     //   prefill: {
  //     //     name: 'Purvesh',
  //     //     email: 'rutvikjani22@gmail.com',
  //     //     contact: '8401918193',
  //     //   },
  //     //   theme: {
  //     //     color: "#F37254", // Customize the color of the Razorpay modal
  //     //   },
  //     // };

  //     // console.log("Razorpay Options:", options);

  //     // const rzp = new window.Razorpay(options);
  //     // rzp.open();
  //   } catch (error) {
  //     console.error("Error during payment process", error);
  //   }
  // };

  const handleFrAction = (fr) => {
    // setSelectedFrDetials(fr);
    openFrModal();
  };

  const hanldleActivateGpt=async()=>{
      const result=await activateGpt(selectedDids)
      setIsModalOpen(false);
      toast({
         title: "Gpt Activated Successfully",
      // description: "The video failed to load.",
      status: "success",
      duration: 3000,
      isClosable: true,
      })
    
  }
  return (
    <Box
      p={3}
      width="100%"
      maxW="1440px"
      mx="auto"
      // mb={{ base: "20", md: "20", lg: "0" }}
    >
      <MobileHeader title="Subscription" />

      <Flex
        alignItems="center"
        justifyContent="space-between"
        width="full"
        maxWidth="100%"
        mt={{ base: "12", md: "16", lg: "0" }}
      >
        {/* Left Side: Subscription Texts */}
        <VStack width="100%" alignItems="center" spacing={1}>
          <Text
            display={{ base: "none", md: "none", lg: "block" }}
            fontSize={{ base: "lg", md: "lg", lg: "2xl" }}
            fontWeight="bold"
            color={useColorModeValue(
              "custom.lightModeText",
              "custom.darkModeText"
            )}
          >
            Subscription
          </Text>

          <Text
            textAlign={{ base: "center" }}
            fontSize={{ base: "sm", md: "md", lg: "md" }}
            color={useColorModeValue(
              "custom.lightSecondaryText",
              "custom.darkSecondaryText"
            )}
            // display={{ base: "none", md: "block" }}
          >
            Select the plan that suits your demand. Hardware and accessibility
            are different in each plan.
          </Text>

          <Flex
            justify="center"
            align="center"
            mt={2}
            mb={2}
            color={useColorModeValue(
              "custom.lightModeText",
              "custom.darkModeText"
            )}
            fontSize="md"
          >
            <Text mr={2} fontWeight={"bold"}>
              Monthly
            </Text>
            <Switch
              colorScheme="blue"
              isChecked={isAnnually}
              onChange={togglePlan}
            />{" "}
            {/* isChecked={isAnnually} onChange={togglePlan} */}
            <Text ml={2} fontWeight={"bold"}>
              Yearly
            </Text>
          </Flex>
          <Text color="blue.400" mb={4} fontSize={"sm"}>
            Save 20% Annually
          </Text>
        </VStack>
      </Flex>

      <Global
        styles={`
          .slick-dots {
            bottom: -25px !important;
          }
          .slick-dots li {
            margin: 0 4px !important;
            width: 10px !important;
            height: 10px !important;
          }
          .slick-dots li button:before {
            font-size: 8px !important;
            color: ${inactiveDot} !important;
            opacity: 0.6;
          }
          .slick-dots li.slick-active button:before {
            color: ${activeDot} !important;
            opacity: 1;
          }
        `}
      />

      {/* MOBILE VIEW */}
      <Box display={{ base: "block", md: "none" }} w="100%" mt={0}>
        {plansLoading ? (
          <Flex justify="center" align="center" py={1}>
            <Flex gap={4} overflowX="auto" px={4}>
              {Array.from({ length: 3 }).map((_, index) => (
                <Box key={index} minW="250px">
                  <Skeleton height="510px" borderRadius="10px" />
                </Box>
              ))}
            </Flex>
          </Flex>
        ) : (
          <Slider
            dots={true}
            infinite={true}
            arrows={false}
            speed={600}
            slidesToShow={1}
            slidesToScroll={1}
            centerMode={true}
            centerPadding="35px"
          >
            {plans.map((plan, index) => (
              <Box key={index} px={2}>
                <Box
                  borderRadius="xl"
                  boxShadow="2px 3px 4px 1px rgba(0, 0, 0, 0.10)"
                  overflow="hidden"
                  bg={cardBgColor} // optional, matches your card background
                  transition="all 0.3s ease"
                >
                  <SubscriptionCard
                    name={plan.name}
                    price={isAnnually ? plan.annually : plan.monthly}
                    features={plan.features}
                    color={plan.color}
                    darkColor={plan.darkColor}
                    openModal={openModal}
                    textColor={textColor}
                  />
                </Box>
              </Box>
            ))}
          </Slider>
        )}
      </Box>

      {/* DESKTOP VIEW */}
      <Flex
        justify="center"
        gap={8}
        flexWrap="wrap"
        display={{ base: "none", md: "flex" }}
      >
        {plansLoading
          ? Array.from({ length: 3 }).map((_, index) => (
              <Skeleton
                key={index}
                height="478px"
                width="300px"
                borderRadius="10px"
              />
            ))
          : plans.map((plan, index) => (
              <SubscriptionCard
                key={index}
                name={plan.name}
                price={isAnnually ? plan.annually : plan.monthly}
                features={plan.features}
                color={plan.color}
                darkColor={plan.darkColor}
                openModal={openModal}
                textColor={textColor}
              />
            ))}
      </Flex>

      {/* Mobile Active Subscriptions */}
      <Flex
        w="100%"
        direction="column"
        p={1}
        display={{ base: "flex", lg: "none" }} // Show only on mobile/tablet (base/md)
        mt={7}
      >
        {/* Header */}
        <Flex w="100%" justifyContent="space-between" align="center" mb={4}>
          <Text color={textColor} fontSize="md" fontWeight="bold">
            Active AI Subscriptions
          </Text>
          <Button
            variant="filled"
            size="sm"
            height={"30px"}
            px={4}
            borderRadius="md"
            fontWeight="normal"
            h={"23px"}
            borderColor={secondaryTextColor}
            onClick={() => handleFrAction()}
            bg={accordionBgActive}
            color={useColorModeValue(
              theme.colors.custom.lightModeText,
              theme.colors.custom.darkModeText
            )}
            _hover={{
              bg: useColorModeValue(
                theme.colors.custom.darkModePrimary,
                theme.colors.custom.primary
              ),
              color: useColorModeValue(
                theme.colors.custom.darkModeText,
                theme.colors.custom.lightModeText
              ),
            }}
          >
            FR Action
          </Button>
        </Flex>

        {/* Accordion List for Devices */}
        <Accordion allowMultiple w="100%" borderColor={cardBorderColor}>
          {loading ? (
            // Simple loading state
            Array.from({ length: 5 }).map((_, index) => (
              <Box
                key={index}
                p={4}
                bg={cardBgColor}
                borderRadius="md"
                shadow="sm"
                mb={2}
                borderBottomWidth="1px"
                borderColor={cardBorderColor}
              >
                <Text color={textColor}>Loading Device...</Text>
              </Box>
            ))
          ) : cloudPlans.length === 0 ? (
            <Text color={secondaryTextColor} textAlign="center" py={6}>
              No active subscriptions found
            </Text>
          ) : (
            cloudPlans.map((plan) => {
               const combinedAI = [
              ...(plan.ai_name || []),
              ...(plan.customAi || []),
            ];
              return(
              <AccordionItem
                key={plan._id}
                bg={cardBgColor}
                overflow="hidden"
                border="none"
                borderBottomWidth="1px"
                borderColor={cardBorderColor}
                borderRadius={"6px"}
                mb={4}
              >
                <h2>
                  <AccordionButton
                    pr={3}
                    py={2}
                    size="md"
                    _expanded={{ bg: accordionBgActive }}
                    _hover={{ bg: accordionBgActive }}
                  >
                    <Flex flex="1" textAlign="left" alignItems="center">
                      {" "}
                      {/* Changed direction to row and added alignItems */}
                      <Text
                        fontSize="sm"
                        color={secondaryTextColor}
                        fontWeight="bold"
                        mr={2}
                      >
                        Device:
                      </Text>
                      <Text
                        fontSize="sm"
                        fontWeight="medium"
                        color={secondaryTextColor}
                        mt={0}
                      >
                        {plan.cameraName}
                      </Text>
                    </Flex>
                    <AccordionIcon
                      fontSize={"30px"}
                      color={secondaryTextColor}
                    />
                  </AccordionButton>
                </h2>
                <AccordionPanel pb={1} px={3} bg={bgColor}>
                  <Flex direction="column" gap={2}>
                    {/* 🔹 Header Row: 50/50 split, both texts left-aligned */}
                    <Flex fontWeight="semibold" color={textColor} fontSize="sm">
                      {/* Left Column (AI Plans): 50% width, Left Aligned */}
                      <Box w="30%">AI Plans:</Box>

                      {/* Right Column (Activate Date): 50% width, Left Aligned (as requested) */}
                      <Box w="70%" textAlign="left">
                        Activate Date:
                      </Box>
                    </Flex>

                    {combinedAI.map((aiPlan, index) => (
                      <Flex
                        key={index}
                        align="center"
                        borderBottom="1px solid"
                        borderColor={cardBorderColor}
                        py={1}
                      >
                        {/* 🔹 Left column (AI Plan Data): 50% width */}
                        <Box w="30%">
                          <Text fontSize="sm" color={textColor}>
                            {aiPlan}
                          </Text>
                        </Box>

                        {/* 🔹 Right column (Date Data + Menu): 50% width. Removed justify="flex-end" */}
                        <Flex w="70%" align="center" gap={6} minW="fit-content">
                          <Text fontSize="sm" color={textColor} flexGrow={1}>
                            {new Date(plan.createdAt).toLocaleString()}
                          </Text>

                          {/* Menu - Now aligned to the right of the date/time text */}
                          <Menu placement="left">
                            <MenuButton
                              as={Button}
                              size="sm"
                              variant="ghost"
                              p={1}
                              minW="auto"
                              _hover={{ bg: "transparent" }}
                            >
                              <HiDotsVertical size="16px" color={textColor} />
                            </MenuButton>
                            <MenuList
                              minW="120px"
                              border="none"
                              boxShadow="0 4px 12px rgba(0,0,0,0.15)"
                              bg={bgColor}
                            >
                              <MenuItem
                                color={redColor}
                                fontWeight="600"
                                onClick={() =>
                                  handleDeactivate(plan.deviceId, aiPlan)
                                }
                                fontSize="sm"
                              >
                                Unsubscribe
                              </MenuItem>
                            </MenuList>
                          </Menu>
                        </Flex>
                      </Flex>
                    ))}
                  </Flex>
                </AccordionPanel>
              </AccordionItem>
            )})
          )}
        </Accordion>
      </Flex>

      <Flex
        w="100%"
        direction="column"
        alignItems="center" // ⬅️ This centers the content horizontally
        display={{ base: "none", md: "none", lg: "flex" }}
      >
        <Flex
          w={{ base: "100%", md: "90%", lg: "80%", xl: "70%" }}
          justifyContent={"space-between"}
          align={"center"}
          mt={6}
        >
          <Text color={textColor} fontSize="md" fontWeight="bold">
            Active AI Subscriptions
          </Text>

          <Button
            // variant="outline"
            size="md"
            height={"30px"}
            px={6}
            borderRadius="md"
            // _hover={{ bg: theme.colors.custom.primary, color: "black" }}
            transition="all 0.2s"
            fontWeight="normal"
            // color={textColor}
            borderColor={secondaryTextColor}
            display={{ base: "none", md: "none", lg: "flex" }}
            onClick={() => handleFrAction()}
            bg={accordionBgActive}
            color={useColorModeValue(
              theme.colors.custom.lightModeText,
              theme.colors.custom.darkModeText
            )}
            _hover={{
              bg: useColorModeValue(
                theme.colors.custom.darkModePrimary,
                theme.colors.custom.primary
              ),
              color: useColorModeValue(
                theme.colors.custom.darkModeText,
                theme.colors.custom.lightModeText
              ),
            }}
          >
            Fr Action
          </Button>
        </Flex>
        <Box w={{ base: "100%", md: "95%", lg: "100%", xl: "70%" }} mt={4}>
          <TableContainer
            border="1px solid"
            borderColor={secondaryTextColor}
            borderRadius="8px"
            overflow="hidden"
            p={0}
          >
            <Table
              display={{ base: "none", md: "none", lg: "table" }}
              showColumnBorder={true}
              variant="unstyled"
              color={textColor}
              minW="700px"
              sx={{
                borderSpacing: 0,
                th: {
                  border: "1px solid",
                  borderColor: secondaryTextColor,
                  "&:first-of-type": { borderLeft: "none" },
                  "&:last-of-type": { borderRight: "none" },
                },
                td: {
                  border: "1px solid",
                  borderColor: secondaryTextColor,
                  "&:first-of-type": { borderLeft: "none" },
                  "&:last-of-type": { borderRight: "none" },
                },
                "thead tr:first-of-type th": {
                  borderTop: "none",
                },
                "tbody tr:last-of-type td": {
                  borderBottom: "none",
                },
                "tbody td[rowspan]": {
                  borderBottom: "none",
                },
              }}
            >
              <Thead bg={tableHeaderColor} color={textColor}>
                <Tr>
                  <Th>SR No</Th>
                  <Th>Device</Th>
                  <Th>Activate Date</Th>
                  <Th>AI Plans</Th>
                  <Th>Action</Th>
                </Tr>
              </Thead>
              <Tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <Tr key={index}>
                      <Td>
                        <Skeleton height="20px" width="30px" />
                      </Td>
                      <Td>
                        <Skeleton height="20px" />
                      </Td>
                      <Td>
                        <Skeleton height="20px" />
                      </Td>
                      <Td>
                        <Skeleton height="20px" />
                      </Td>
                      <Td>
                        <Skeleton height="20px" />
                      </Td>
                    </Tr>
                  ))
                ) : cloudPlans.length > 0 ? (
                  cloudPlans.flatMap((plan, outerIndex) => {
                    const aiPlans = [
                    ...(plan.ai_name || []),
                    ...(plan.customAi || []),
                  ];
                    return aiPlans.map((ai, innerIndex) => (
                      <Tr key={`${plan._id}-${innerIndex}`}>
                        {innerIndex === 0 && (
                          <>
                            <Td rowSpan={aiPlans.length}>{outerIndex + 1}</Td>
                            <Td rowSpan={aiPlans.length}>{plan.cameraName}</Td>
                            <Td rowSpan={aiPlans.length}>
                              {new Date(plan.createdAt).toLocaleString()}
                            </Td>
                          </>
                        )}
                        <Td>
                          {/* {ai === "fr" ? (
                            <Button
                              size="sm"
                              colorScheme="blue"
                              onClick={() => handleFrAction(plan)}
                            >
                              Fr Action
                            </Button>
                          ) : ( */}
                          {ai}
                          {/* )} */}
                        </Td>
                        <Td>
                          <Button
                            size="sm"
                            variant="outline"
                            borderColor={redColor}
                            color={redColor}
                            _hover={{
                              bg: redColor,
                              color: textReverseColor, // invert on hover
                            }}
                            onClick={() => handleDeactivate(plan.deviceId, ai)}
                            isDisabled={ai === "—"}
                          >
                            Unsubscribe
                          </Button>
                        </Td>
                      </Tr>
                    ));
                  })
                ) : (
                  <Tr>
                    <Td colSpan={5} textAlign="center" py={6}>
                      No active subscriptions found
                    </Td>
                  </Tr>
                )}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      </Flex>

      {/* Modal for Plan Options */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        size={{ base: "50%", md: "lg" }}
        zIndex={1000}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Customize Your AI Plan</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text mb={4} fontSize={{ base: "md", md: "lg" }}>
              Select AI options for the {selectedPlan?.name} plan:
            </Text>
            <FormControl mb={4}>
              <FormLabel fontSize={{ base: "sm", md: "md" }}>
                Select DID
              </FormLabel>
              <Select
                placeholder="Select Devices"
                _placeholder={{ fontSize: "15px" }}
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
                size={{ base: "sm", md: "md" }}
                styles={{
                  control: (provided) => ({
                    ...provided,
                    borderRadius: "10px",
                    padding: "4px",
                    color: textColor,
                    backgroundColor: bgColor,
                  }),
                  menu: (provided) => ({
                    ...provided,
                    borderRadius: "10px",
                    backgroundColor: bgColor,
                    textAlign: "left",
                  }),
                  option: (provided) => ({
                    ...provided,
                    color: textColor,
                    textAlign: "left",
                    ":hover": {
                      backgroundColor: hoverColor,
                      color: hoverTextColor,
                    },
                  }),
                  singleValue: (provided) => ({
                    ...provided,
                    color: textColor,
                  }),
                  multiValue: (provided) => ({
                    ...provided,
                    backgroundColor: bgColor,
                    border: "1px solid",
                    borderBlockColor: textColor,
                  }),
                  multiValueLabel: (provided) => ({
                    ...provided,
                    color: textColor,
                  }),
                  multiValueRemove: (provided) => ({
                    ...provided,
                    backgroundColor: bgColor,
                  }),
                  placeholder: (provided) => ({
                    ...provided,
                    color: textColor,
                    textAlign: "left",
                  }),
                }}
              />
              <FormLabel fontSize={{ base: "sm", md: "md" }}>
                AI Options
              </FormLabel>
              {aiSubscriptionPlans.map((feature) => (
                <VStack key={feature.id} spacing={2} align="start" mb={2}>
                  <Checkbox
                    value={feature.name}
                    isChecked={selectedAIOptions.includes(feature.name)}
                    onChange={handleAIOptionChange}
                    size={{ base: "sm", md: "md" }}
                  >
                    {feature.name} (+₹
                    {isAnnually
                      ? feature.aiAnnuallyPrice
                      : feature.aiMonthlyPrice}
                    )
                  </Checkbox>
                </VStack>
              ))}
              <FormLabel fontSize={{ base: "sm", md: "md" }}>
                Storage Plans
              </FormLabel>
              {storagePlan && storagePlan.length > 0 ? (
                <RadioGroup
                  onChange={handlePlanOptionChange}
                  value={selectedPlanOptions}
                >
                  {storagePlan.map((feature) => (
                    <VStack key={feature.id} spacing={2} align="start" mb={2}>
                      <Radio
                        value={feature.planName}
                        size={{ base: "sm", md: "md" }}
                      >
                        {feature.planName}&nbsp;-&nbsp;₹{feature.price}
                      </Radio>
                    </VStack>
                  ))}
                </RadioGroup>
              ) : (
                <p>No storage plans available</p>
              )}
            </FormControl>
            <VStack spacing={4} align="start">
              <Text fontSize={{ base: "md", md: "lg" }} fontWeight="bold">
                Total AI Cost: ₹{aiPrice}
              </Text>
              <Text fontSize={{ base: "md", md: "lg" }} fontWeight="bold">
                Updated Plan Price: ₹
                {selectedPlan
                  ? calculatePrice(selectedPlan) + aiPrice
                  : aiPrice}
              </Text>
            </VStack>
          </ModalBody>
          {/*  <ModalFooter>
            <Stack spacing={4} w="100%">
              <Button
                colorScheme="purple"
                mr={3}
                onClick={handleProceedToAddress}
                size={{ base: "sm", md: "md" }}
              >
                Proceed To Pay
              </Button>
            </Stack>
          </ModalFooter> */}
          <ModalFooter>
            <Flex align="center" justify="center" gap={4} w="100%">
              <Button
                colorScheme="purple"
                size={{ base: "sm", md: "md" }}
                onClick={handleProceedToAddress}
                isDisabled={
                  selectedDids.length === 0 ||
                  selectedAIOptions.length === 0 ||
                  !selectedPlanOptions
                }
              >
                Subscribe
              </Button>

              <Button
                colorScheme="purple"
                size={{ base: "sm", md: "md" }}
                onClick={hanldleActivateGpt}
                isDisabled={
                  selectedDids.length === 0 
                }
              >
                Activate GPT
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Address Modal */}

      <Modal
        isOpen={isAddressModalOpen}
        onClose={closeAddressModal}
        size={{ base: "50%", md: "lg" }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Add Shipping Address</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <GridItem>
              <Box
                border="1px solid"
                borderColor={borderColor}
                borderRadius="lg"
                boxShadow={boxShadowColor}
                p={6} // Increase padding for form container
                bg={bgColor}
              >
                <form>
                  <Grid
                    templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
                    gap={4}
                  >
                    <GridItem colSpan={{ base: 2, md: 1 }}>
                      <FormControl isRequired>
                        <FormLabel htmlFor="firstName">First Name</FormLabel>
                        <Input
                          id="firstName"
                          name="firstName"
                          autoComplete="given-name"
                          variant="outline"
                          focusBorderColor="purple.500"
                          placeholder="Enter your first name"
                          value={formData.firstName}
                          onChange={handleInputChange}
                        />
                      </FormControl>
                    </GridItem>

                    <GridItem colSpan={{ base: 2, md: 1 }}>
                      <FormControl isRequired>
                        <FormLabel htmlFor="lastName">Last Name</FormLabel>
                        <Input
                          id="lastName"
                          name="lastName"
                          autoComplete="family-name"
                          focusBorderColor="purple.500"
                          placeholder="Enter your last name"
                          value={formData.lastName}
                          onChange={handleInputChange}
                        />
                      </FormControl>
                    </GridItem>

                    <GridItem colSpan={2}>
                      <FormControl isRequired>
                        <FormLabel htmlFor="email">Email</FormLabel>
                        <Input
                          id="email"
                          name="email"
                          autoComplete="email"
                          focusBorderColor="purple.500"
                          placeholder="Enter your Email"
                          value={formData.email}
                          onChange={handleInputChange}
                        />
                      </FormControl>
                    </GridItem>

                    <GridItem colSpan={2}>
                      <FormControl isRequired>
                        <FormLabel htmlFor="address">Street Address</FormLabel>
                        <Textarea
                          id="address"
                          name="address"
                          autoComplete="shipping street-address"
                          rows={3}
                          focusBorderColor="purple.500"
                          placeholder="Enter your address"
                          value={formData.address}
                          onChange={handleInputChange}
                        />
                      </FormControl>
                    </GridItem>

                    <GridItem colSpan={{ base: 2, md: 1 }}>
                      <FormControl isRequired>
                        <FormLabel htmlFor="city">City</FormLabel>
                        <Input
                          id="city"
                          name="city"
                          autoComplete="address-level2"
                          focusBorderColor="purple.500"
                          placeholder="Enter your city"
                          value={formData.city}
                          onChange={handleInputChange}
                        />
                      </FormControl>
                    </GridItem>

                    <GridItem colSpan={{ base: 2, md: 1 }}>
                      <FormControl isRequired>
                        <FormLabel htmlFor="state">State</FormLabel>
                        <Input
                          id="state"
                          name="state"
                          autoComplete="address-level1"
                          focusBorderColor="purple.500"
                          placeholder="Enter your state"
                          value={formData.state}
                          onChange={handleInputChange}
                        />
                      </FormControl>
                    </GridItem>

                    <GridItem colSpan={{ base: 2, md: 1 }}>
                      <FormControl isRequired>
                        <FormLabel htmlFor="pincode">Pin/Postal Code</FormLabel>
                        <Input
                          id="pincode"
                          name="pincode"
                          autoComplete="postal-code"
                          focusBorderColor="purple.500"
                          placeholder="Enter your PinCode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                        />
                      </FormControl>
                    </GridItem>

                    <GridItem colSpan={{ base: 2, md: 1 }}>
                      <FormControl isRequired>
                        <FormLabel htmlFor="contact">Contact Number</FormLabel>
                        <InputGroup>
                          <InputLeftAddon children="+91" />
                          <Input
                            type="tel"
                            id="contact"
                            name="contact"
                            placeholder="Enter Contact"
                            autoComplete="tel"
                            focusBorderColor="purple.500"
                            value={formData.contact}
                            onChange={handleInputChange}
                          />
                        </InputGroup>
                      </FormControl>
                    </GridItem>
                  </Grid>
                </form>
              </Box>
            </GridItem>
          </ModalBody>
          <ModalFooter>
            <Stack spacing={4} w="100%">
              <Button
                colorScheme="purple"
                mr={3}
                onClick={() => handlePayment(finalAmt)}
                size={{ base: "sm", md: "md" }}
                isDisabled={!isFormComplete}
              >
                Payment ₹{finalAmt}
              </Button>

              <Flex align="center" justify="center" mt={2}>
                <Icon as={FaLock} w={4} h={4} color="green.500" mr={1} />
                <Text
                  fontSize="xs"
                  color="green.500"
                  _dark={{ color: "gray.300" }}
                >
                  Secured Payment
                </Text>
              </Flex>
            </Stack>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <FrModel
        isOpen={isFRModalOpen}
        onClose={closeFrModal}
        plan={selectedFrDetials}
      />
    </Box>
  );
};

export default Subscription;
