import {
  Box,
  Button,
  Checkbox,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  Heading,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  Text,
  textDecoration,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import {
  forgotPassword,
  login,
  sendOtp,
  verifyOtp,
} from "../actions/userActions";
import { Link as RouterLink } from "react-router-dom";
import { Link as ChakraLink } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { verifytok } from "../actions/userActions";
import theme from "../theme";
// import { registerPushNotifications } from '../actions/notification';
// import io from 'socket.io-client';

const ForgotPassword = () => {
  const [email, setEmail] = useState(""); // Unified field for email or mobile
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );
  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const imageSrc = useColorModeValue(
    "/images/ArcisAiLogo.webp",
    "/images/ArcisAiLogoDark.webp"
  );

  const showToast = (msg, status, id) => {
    if (!toast.isActive(id)) {
      toast({
        id: id,
        description: msg,
        status: status,
        duration: 1500,
        position: "bottom-left",
        isClosable: true,
      });
    }
  };

  const handleForgotPassword = async () => {
    try {
      setLoading(true);
      const forgot = await forgotPassword(email); // Assuming the sendOtp function exists
      // console.log(forgot);
      if (forgot.success) {
        // toast({
        //   title: "Link Sent",
        //   description: `${forgot.data}`,
        //   status: "success",
        //   duration: 1500,
        //   isClosable: true,
        //   position: "bottom-left",
        // });
        showToast(forgot.data, "success", "forgot-link-sent");
        setLoading(false);
        setEmail("");
      } else {
        // toast({
        //   title: "Error",
        //   description: `${forgot.message}`,
        //   status: "error",
        //   duration: 1500,
        //   isClosable: true,
        //   position: "bottom-left",
        // });
        showToast(forgot.message, "error", "forgot-link-error");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error sending Link:", error);
      setLoading(false);
    }
  };

  const [loginVisible, setLoginVisible] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  useEffect(() => {
    const checkLoginStatus = async () => {
      // Verify token
      const verifyTok = await verifytok();
      // console.log(verifyTok);

      // Handle token verification result
      if (verifyTok === null) {
        setLoginVisible(true);
      } else {
        navigate("/dashboard");
      }
    };

    checkLoginStatus();
    // Check for small screen based on window height
    function handleResize() {
      setIsSmallScreen(window.innerHeight < 676);
    }

    // Add event listener for window resize
    window.addEventListener("resize", handleResize);

    // Initial check
    handleResize();

    // Cleanup the event listener when the component unmounts
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <Grid
      h={{ base: "95vh", md: "100vh", lg: "85vh" }}
      templateColumns={{ base: "1fr", md: "1fr", lg: "1fr 1fr" }} // Single column on mobile, two columns on desktop
      bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
    >
      {/* Image section - only visible on md (tablet) and larger */}
      <Box
        // display={{ base: "none", md: "block" }} // Hide image section on mobile
        // bg="gray.100"
        display={{ base: "none", md: "none", lg: "flex" }}
        // justifyContent={'center'}
        alignItems={"center"}
        bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
        h="100%"
      >
        <Image
          src={"./images/sideImage2.webp"}
          alt="Login Image"
          objectFit="contain"
          display={"flex"}
          justifyContent={"center"}
          alignItems={"center"}
          h="80vh"
          draggable="false"
          onContextMenu={(e) => e.preventDefault()}
          loading="lazy"
          // w="100%"
        />
      </Box>

      {/* Form section */}
      <Flex
        justify="center"
        align="center"
        p={8}
        bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
      >
        <Box w="100%" maxW="400px">
          {/* Add Image Above the Heading */}
          <Box
            display={{ base: "flex", md: "flex", lg: "none" }}
            justifyContent={"center"} // Center the logo horizontally
            alignItems={"center"} // Center the logo vertically
            width={"100%"} // Ensure the Box takes up full width available
            mb={10}
            mt={10}
          >
            <Image
              src={imageSrc}
              alt="Arcis Logo"
              width="150px" // Set width instead of boxSize
              height="auto" // Maintain aspect ratio
              objectFit={"contain"}
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
              loading="lazy"
            />
          </Box>

          <Heading
            fontSize={{ base: "20px", md: "32px" }}
            mb={2}
            textAlign={{ base: "center", md: "left" }} // Center text on mobile, left align on md and larger screens
          >
            Forgot your password?
          </Heading>

          <Text
            mb={6}
            textAlign={{ base: "center", md: "left" }}
            color={secondaryTextColor}
          >
            We will send a recovery link to your email so that you can reset
            your password and access your account.
          </Text>

          {/* Form */}
          <Box as="form">
            <Text>Email</Text>
            <Input
              autoFocus
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email ID"
              mb={2}
              _placeholder={{
                color: secondaryTextColor,
                fontSize: "15px",
              }}
              borderColor={secondaryTextColor}
              borderRadius={"8px"}
              _focus={{
                borderColor: focusColor,
                boxShadow: ` 0 0 0 0.35px ${focusColor}`,
              }}
              _hover={{
                boxShadow: `0 0 0 0.70px ${focusColor}`, // show shadow on hover
                borderColor: focusColor, // keep border unchanged
              }}
            />

            <Box>
              <Button
                mt={8}
                bg={bgColor}
                color={textColor} // Optional: Set the text color
                width="100%"
                isLoading={loading}
                loadingText="Sending Link..."
                onClick={handleForgotPassword}
                isDisabled={!email.trim()}
              >
                Send Link
              </Button>
            </Box>
          </Box>
          <Text
            textAlign="center"
            mb={2}
            mt={4}
            color={secondaryTextColor}
            fontSize={"14px"}
          >
            Don’t have an account?{" "}
            <ChakraLink
              as={RouterLink}
              color={secondaryTextColor}
              textDecoration={"underline"}
              fontWeight="600"
              fontSize={"14px"}
              to="/signup"
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
            >
              Get started
            </ChakraLink>
          </Text>
        </Box>
      </Flex>
    </Grid>
  );
};

export default ForgotPassword;
