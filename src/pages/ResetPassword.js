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
  resetPassword,
  sendOtp,
  verifyOtp,
} from "../actions/userActions";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { verifytok } from "../actions/userActions";
import theme from "../theme";
// import { registerPushNotifications } from '../actions/notification';
// import io from 'socket.io-client';

const ResetPassword = () => {
  const [email, setEmail] = useState(""); // Unified field for email or mobile
  const { token } = useParams();
  const decodedToken = decodeURIComponent(token);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");
  const toast = useToast();
  const navigate = useNavigate();
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  useEffect(() => {
    // console.log("Decoded Token:", decodedToken); // Log the original token
  });
  const handleResetPassword = async () => {
    try {
      const forgot = await resetPassword(token, password, confirmPassword);
      const toastSuccessId = "reset-toast";
      const toastErrorId = "reset-error-toast";
      if (forgot.success) {
        if (!toast.isActive(toastSuccessId)) {
          toast({
            id: toastSuccessId,
            description: forgot.data,
            status: "success",
            duration: 1500,
            position: "bottom-left",
            isClosable: true,
          });
        }
        navigate("/login");
      } else {
        if (!toast.isActive(toastErrorId)) {
          toast({
            id: toastErrorId,
            description: forgot.message,
            status: "error",
            duration: 1500,
            position: "bottom-left",
            isClosable: true,
          });
        }
      }
    } catch (error) {
      console.error("Error sending Link:", error);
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

  return (
    <Grid
      h="85vh"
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
            mb={1}
            display={{ base: "flex", md: "flex", lg: "none" }}
            justifyContent="center"
            alignItems="flex-end"
          >
            <Image
              src="./images/ArcisAi.png" // Replace with your image path
              alt="Your Logo"
              boxSize="120px" // Adjust the size of the image
              objectFit="contain"
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
            />
          </Box>

          <Heading
            as="h2"
            size="lg"
            mb={2}
            textAlign={{ base: "center", md: "left" }} // Center text on mobile, left align on md and larger screens
          >
            Create New Password
          </Heading>

          <Text mb={6} textAlign={{ base: "center", md: "left" }}>
            Make sure it's at least 8 characters including a number and a
            lowercase letter and special character.
          </Text>

          {/* Form */}
          <Box as="form">
            <Text color={textColor} fontSize={"16px"} fontWeight={"500"}>
              Password
            </Text>
            <InputGroup mb={1}>
              <Input
                color={textColor}
                placeholder="Enter new password"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.7px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.7px ${focusColor}`,
                  borderColor: focusColor,
                }}
                borderColor={secondaryTextColor}
                borderRadius={"8px"}
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                mb={4}
              />
              <InputRightElement>
                <IconButton
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  icon={showPassword ? <ViewIcon /> : <ViewOffIcon />}
                  onClick={() => setShowPassword(!showPassword)}
                  size="lg"
                  color={secondaryTextColor}
                  variant="plain"
                />
              </InputRightElement>
            </InputGroup>

            <Text color={textColor} fontSize={"16px"} fontWeight={"500"}>
              Confirm Password
            </Text>
            <InputGroup mb={1}>
              <Input
                color={textColor}
                placeholder="Enter confirm password"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.7px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.7px ${focusColor}`,
                  borderColor: focusColor,
                }}
                borderColor={secondaryTextColor}
                borderRadius={"8px"}
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                // placeholder="Confirm Confirm"
                mb={8}
              />
              <InputRightElement>
                <IconButton
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  icon={showConfirmPassword ? <ViewIcon /> : <ViewOffIcon />}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  size="lg"
                  color={secondaryTextColor}
                  variant="plain"
                />
              </InputRightElement>
            </InputGroup>

            <Box>
              <Button
                bg={bgColor}
                color="custom.lightModeText" // Optional: Set the text color
                loadingText="Sending Link..."
                width="100%"
                onClick={handleResetPassword}
              >
                Submit
              </Button>
            </Box>
          </Box>
        </Box>
      </Flex>
    </Grid>
  );
};

export default ResetPassword;
