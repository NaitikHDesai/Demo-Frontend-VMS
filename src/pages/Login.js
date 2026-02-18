import {
  Box,
  Button,
  Checkbox,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  Heading,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  Modal,
  ModalContent,
  ModalOverlay,
  PinInput,
  PinInputField,
  Radio,
  RadioGroup,
  Text,
  textDecoration,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { Link as ChakraLink } from "@chakra-ui/react";
import {
  login,
  sendOtp,
  verifyOtp,
  resendOtp,
  sendLoginVeirfyEmail,
  verifyLoginUserWithOtp,
  resendLoginOtpEmail,
  googleLogin,
} from "../actions/userActions";
import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { verifytok } from "../actions/userActions";
import { BsQuestionCircle } from "react-icons/bs";
import theme from "../theme";
import VerifyUserModal from "../components/Modals/VerifyUserModal";

import GoogleButton from "../components/GoogleButton";

// import { registerPushNotifications } from '../actions/notification';
// import io from 'socket.io-client';

const Login = () => {
  const [email, setEmail] = useState(""); // Unified field for email or mobile
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [isMobileNumber, setIsMobileNumber] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isEmailOtpSent, setIsEmailOtpSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpSending, setIsOtpSending] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [sendLoader, setSendLoader] = useState(false);
  const [loginMethod, setLoginMethod] = useState("password");
  const [resendCount, setResendCount] = useState(0);

  const [timer, setTimer] = useState(59); // Set initial timer value
  const [isButtonVisible, setIsButtonVisible] = useState(false);
  const [isRememberMe, setIsRememberMe] = useState(false)
  const lastSubmittedOtpRef = useRef(null); // Track last submitted OTP to prevent re-submission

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

  const errorColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const greenColor = useColorModeValue(
    "custom.lightModeGreen",
    "custom.darkModeGreen"
  );

  const showToast = (msg, status) => {
    toast({
      description: msg,
      status: status,
      duration: 2000,
      position: "bottom-left",
      isClosable: true,
    });
  };

  const handleInputChange = (e) => {
    let value = e.target.value;

    // If input contains space, remove it and show warning
    if (/\s/.test(value)) {
      showToast("Spaces are not allowed", "warning");
      value = value.replace(/\s/g, "");
    }

    // Check if it's a number-only input
    const isNumeric = /^\d+$/.test(value);

    if (isNumeric) {
      // If already 10 digits, prevent adding more
      if (value.length > 10) {
        showToast("Mobile number must be 10 digits only", "warning");
        return; // Stop here – don't update state
      }
    }

    setEmail(value);

    // Check if the input is a mobile number
    const mobileRegex = /^[6-9]\d{9}$/;
    setIsMobileNumber(mobileRegex.test(value));
    setIsOtpSent(false); // Reset OTP sent status when input changes
  };

  const handleSendOtp = async () => {
    try {
      setIsLoading(true);
      const sendOtpResult = await sendOtp(email); // Assuming the sendOtp function exists
      if (sendOtpResult.success) {
        showToast("OTP sent successfully", "success");
        setIsOtpSent(true);
      } else {
        setErrorMessage("Failed to send OTP. Please try again.");
        showToast("Failed to send OTP", "error");
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      setErrorMessage("Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendEmailOtp = async () => {
    try {
      setIsOtpSending(true);
      const sendOtpResult = await sendLoginVeirfyEmail(email); // Assuming the sendOtp function exists
      if (sendOtpResult.success) {
        showToast("OTP sent successfully", "success");
        setErrorMessage("");
        setIsEmailOtpSent(true);
        setIsButtonVisible(false);
        setTimer(59);
      } else {
        setErrorMessage(sendOtpResult.data);
        showToast(sendOtpResult.data, "error");
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      setErrorMessage("Failed to send OTP. Please try again.");
    } finally {
      setIsOtpSending(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    try {
      setIsLoading(true);
      // console.log("Email:", email, otp);
      const verifyResult = await verifyOtp(email, otp); // Assuming the verifyOtp function exists
      if (verifyResult.success) {
        localStorage.setItem("name", verifyResult.name);
        localStorage.setItem("email", verifyResult.email);
        // Perform any login redirection logic
        navigate("/dashboard");
        showToast("OTP verified successfully. Logging in...", "success");
      } else {
        setErrorMessage("Invalid OTP. Please try again.");

        showToast("Invalid OTP", "error");
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      setErrorMessage("Failed to verify OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault(); // Prevent default form submission

    if (!email || (!password && !isMobileNumber)) {
      setErrorMessage("Please enter all required fields.");
      return;
    }

    setIsLoading(true); // Show loader during login
    try {
      setErrorMessage("");

      const loginResult = await login(email, password, isRememberMe);
      // console.log("Login result:", loginResult);
      if (loginResult.success) {
        // localStorage.setItem('email', loginResult.user.email);
        navigate("/dashboard");
        showToast("Logged in Successfully", "success");
        localStorage.setItem("name", loginResult.name);
        localStorage.setItem("email", loginResult.email);
        localStorage.setItem("role", loginResult.role);
        // registerPushNotifications();
        // socket.on('notification', (data) => {
        //   setNotifications((prev) => [...prev, data]);
        // });
      } else if (loginResult.data === "Please verify your email") {
        // setErrorMessage(loginResult.data);
        setEmail(email);
        onOpen();
      } else {
        setErrorMessage(loginResult.data);
        showToast(loginResult.data, "error");
      }
    } catch (error) {
      setErrorMessage("Failed to login. Please try again.");
      console.error("Error:", error);
    } finally {
      setIsLoading(false); // Hide loader
    }
  };

  const handleOtpLogin = async (e) => {
    if (e && e.preventDefault) {
      e.preventDefault(); // Prevent default form submission
    }
    setIsLoading(true); // Show loader during login
    try {
      setErrorMessage("");

      const loginResult = await verifyLoginUserWithOtp(email, otp, isRememberMe);
      // console.log("Login result:", loginResult);
      if (loginResult.success) {
        navigate("/dashboard");
        showToast("Logged in Successfully", "success");
        localStorage.setItem("name", loginResult.name);
        localStorage.setItem("email", loginResult.email);
        localStorage.setItem("role", loginResult.role);
      } else if (loginResult.data === "Please verify your email") {
        setEmail(email);
        setIsEmailOtpSent(false); // Reset OTP sent status
        setLoginMethod("otp");
        onOpen();
      } else {
        setErrorMessage(loginResult.data);
        setLoginMethod("otp");
        showToast(loginResult.data, "error");
      }
    } catch (error) {
      setErrorMessage("Failed to login. Please try again.");
      setLoginMethod("otp");
      console.error("Error:", error);
    } finally {
      setIsLoading(false); // Hide loader
    }
  };

  const handleResendAndNavigate = async () => {
    try {
      setSendLoader(true); // Start loader
      const response = await resendOtp(email);

      if (response.success === true) {
        // ✅ Fixed typo here
        showToast("OTP sent successfully", "success");
        onClose();
        localStorage.setItem("email", email);
        navigate("/otp");
      } else {
        showToast("Failed to send OTP", "error");
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
      showToast("Error sending OTP", "error");
    } finally {
      setSendLoader(false); // Stop loader
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleResendLoginOtp = async () => {
    let newTimer = 59;
    if (resendCount >= 0) {
      newTimer = 120;
    }

    setTimer(newTimer);
    setIsButtonVisible(false);
    setResendCount(resendCount + 1);

    try {
      const response = await resendLoginOtpEmail(email);
      if (response.success) {
        showToast(response.message, "success");
      } else {
        showToast(response.message || "Failed to resend OTP", "error");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const [loginVisible, setLoginVisible] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    let interval;

    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    } else {
      setIsButtonVisible(true); // Show the button once timer reaches 0
    }

    return () => clearInterval(interval); // Cleanup on unmount
  }, [timer]);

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

  // Reset ref when OTP is cleared or when a new OTP is sent
  useEffect(() => {
    if (!otp || otp.length === 0) {
      lastSubmittedOtpRef.current = null;
    }
  }, [otp]);

  // Reset ref when a new OTP is sent
  useEffect(() => {
    if (isEmailOtpSent || isOtpSent) {
      lastSubmittedOtpRef.current = null;
    }
  }, [isEmailOtpSent, isOtpSent]);

  // Auto-submit when all 6 digits are entered for email OTP (PinInput)
  useEffect(() => {
    if (otp && typeof otp === 'string') {
      // Reset ref if OTP is shorter than 6 (user is editing)
      if (otp.length < 6) {
        lastSubmittedOtpRef.current = null;
        return;
      }
      if (otp.length === 6 && isEmailOtpSent && loginMethod === "otp" && !isLoading && otp.match(/^\d{6}$/)) {
        // Only submit if this OTP hasn't been submitted before
        if (lastSubmittedOtpRef.current !== otp) {
          lastSubmittedOtpRef.current = otp;
          handleOtpLogin();
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp, isEmailOtpSent, loginMethod, isLoading]);

  // Auto-submit when all 6 digits are entered for mobile OTP (regular Input)
  useEffect(() => {
    if (otp && typeof otp === 'string') {
      // Reset ref if OTP is shorter than 6 (user is editing)
      if (otp.length < 6) {
        lastSubmittedOtpRef.current = null;
        return;
      }
      if (otp.length === 6 && isOtpSent && !isLoading && otp.match(/^\d{6}$/)) {
        // Only submit if this OTP hasn't been submitted before
        if (lastSubmittedOtpRef.current !== otp) {
          lastSubmittedOtpRef.current = otp;
          handleVerifyOtp();
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp, isOtpSent, isLoading]);

  // Function to handle Google login response
  const handleGoogleLogin = async (credentialResponse) => {
    const data = await googleLogin(credentialResponse);

    if (data.success) {
      showToast("Logged in successfully!", "success");
      navigate("/dashboard");
    } else {
      showToast(data.data || "Login failed", "error");
    }
  };

  const handleGoogleLoginError = () => {
    showToast("Google login failed", "error");
  };

  return (
    <>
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
          p={{ base: 4, md: 3, lg: 8 }}
          bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
        >
          <Box w="100%" maxW="400px">
            {/* Add Image Above the Heading */}
            <Box>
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

              {/* <IconButton
              icon={<BsQuestionCircle size="26px" opacity={0.5} />}
              aria-label="Help"
              variant="plain" // Navigate back in browser history
              display={{ base: "block", md: "none" }}
            /> */}
            </Box>

            <Flex
              justifyContent={{ base: "center", md: "space-between" }}
              alignItems={"center"}
              mb={3}
            >
              <Heading
                as="h2"
                fontSize={{ base: "20px", md: "36px" }}
                textAlign={{ base: "center", md: "left" }}
              >
                Welcome Back
              </Heading>
              {/* <IconButton
              icon={<BsQuestionCircle size="26px" opacity={0.5} />}
              aria-label="Help"
              variant="plain" // Navigate back in browser history
              display={{ base: "none", md: "block" }}
            /> */}
            </Flex>
            <Text
              mb={6}
              textAlign={{ base: "center", md: "left" }}
              color={secondaryTextColor}
              fontSize={{ base: "14px", md: "16px" }}
            >
              Welcome Back! Please enter your details to get access to your
              digital vision.
            </Text>

            <Text fontSize={"16px"} color={textColor} fontWeight={"500"} mb={2}>
              Login with:
            </Text>
            <RadioGroup
              value={loginMethod}
              onChange={setLoginMethod}
              mb={6}
              sx={{
                "& .chakra-radio__control": {
                  borderColor: secondaryTextColor, // border color
                },
                "& .chakra-radio__control[data-checked]": {
                  borderColor: secondaryTextColor, // border color when selected
                  bg: secondaryTextColor, // fill dot color
                },
                "& .chakra-radio__label[data-checked]": {
                  color: textColor, // label text color when checked
                },
              }}
              color={secondaryTextColor}
            >
              <Flex gap={6}>
                <Radio value="password">Password</Radio>
                <Radio value="otp">OTP</Radio>
              </Flex>
            </RadioGroup>

            {/* Form */}
            <Box as="form">
              <Text color={textColor} fontSize={"16px"} fontWeight={"500"}>
                Email Address
              </Text>

              <Input
                type="text"
                value={email}
                onChange={handleInputChange}
                mb={4}
                color={textColor}
                placeholder="Enter your email address"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                _focus={{
                  borderColor: focusColor,
                  boxShadow: ` 0 0 0 0.7px ${focusColor}`,
                }}
                _hover={{
                  boxShadow: `0 0 0 0.7px ${focusColor}`, // show shadow on hover
                  borderColor: focusColor, // keep border unchanged
                }}
                borderColor={secondaryTextColor}
                borderRadius={"8px"}
              />

              {/* LoginButton With Password */}
              {!isMobileNumber && loginMethod == "password" && (
                <>
                  <Text color={textColor} fontSize={"16px"} fontWeight={"500"}>
                    Password
                  </Text>
                  <InputGroup mb={1}>
                    <Input
                      color={textColor}
                      placeholder="Enter your password"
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
                      onChange={(e) => {
                        let value = e.target.value;
                        // Check and remove spaces
                        if (/\s/.test(value)) {
                          showToast("Spaces are not allowed", "warning");
                          value = value.replace(/\s/g, "");
                        }
                        setPassword(e.target.value);
                      }}
                    />
                    <InputRightElement>
                      <IconButton
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        icon={showPassword ? <ViewIcon /> : <ViewOffIcon />}
                        onClick={() => setShowPassword(!showPassword)}
                        size="lg"
                        color={secondaryTextColor}
                        variant="plain"
                      />
                    </InputRightElement>
                  </InputGroup>
                </>
              )}

              {/* OTP INPUT */}
              {loginMethod == "otp" && isEmailOtpSent && (
                <>
                  <Text mb={2}>OTP</Text>
                  <HStack>
                    <PinInput
                      otp
                      value={otp}
                      onChange={(value) => setOtp(value)}
                      autoFocus
                    >
                      {Array(6)
                        .fill("")
                        .map((_, i) => (
                          <PinInputField
                            key={i}
                            _placeholder={{
                              color: secondaryTextColor,
                              fontSize: "15px",
                            }}
                            _focus={{
                              borderColor: focusColor,
                              boxShadow: `0 0 0 0.7px ${focusColor}`,
                            }}
                            _hover={{
                              boxShadow: `0 0 0 0.7px ${focusColor}`,
                              borderColor: focusColor,
                            }}
                            borderColor={secondaryTextColor}
                            borderRadius={"8px"}
                          />
                        ))}
                    </PinInput>
                  </HStack>
                  <Flex
                    justifyContent={{
                      base: "flex-start",
                      md: "flex-start",
                      lg: "flex-start",
                    }}
                    mt="12px"
                  >
                    {!isButtonVisible ? (
                      <Text color={greenColor} fontSize="14px">
                        Resend OTP in {formatTime(timer)}
                      </Text>
                    ) : (
                      <Button
                        onClick={handleResendLoginOtp}
                        variant="link"
                        color={greenColor}
                        fontSize="14px"
                        _hover={{ textDecoration: "underline" }}
                        p={0}
                        h="auto"
                        minW="auto"
                        mb={2}
                      >
                        Resend OTP
                      </Button>
                    )}
                  </Flex>
                </>
              )}

              <Box>
                {isMobileNumber && !isOtpSent && (
                  <Button
                    bg={bgColor}
                    color="custom.lightModeText" // Optional: Set the text color
                    loadingText="Sending OTP..."
                    width="100%"
                    onClick={handleSendOtp}
                  >
                    Send OTP
                  </Button>
                )}

                <Text mt={2} mb={4} color={errorColor}>
                  {errorMessage && <Text>{errorMessage}</Text>}
                </Text>

                {/* Remember for 30 days */}
                {!isMobileNumber && (
                  <Flex
                    justify="space-between"
                    align="center"
                    mt={isEmailOtpSent ? 6 : -1}
                    mb={4}
                  >
                    <Checkbox
                      isChecked={isRememberMe}
                      sx={{
                        "& .chakra-radio__control": {
                          borderColor: secondaryTextColor, // default border
                        },
                        "& .chakra-checkbox__label": {
                          fontSize: "14px",
                          color: secondaryTextColor,
                        },
                        "& .chakra-checkbox__control": {
                          _checked: {
                            bg: secondaryTextColor,
                            borderColor: secondaryTextColor,
                          },
                        },
                      }}
                      onChange={(e) => setIsRememberMe(e.target.checked)}
                    >
                      Remember for 30 days
                    </Checkbox>
                    <ChakraLink
                      as={RouterLink}
                      to="/forgotPassword"
                      fontWeight="600"
                      fontSize={"14px"}
                      color={secondaryTextColor}
                      textDecoration={"underline"}
                    >
                      Forgot password?
                    </ChakraLink>
                  </Flex>
                )}

                {/* Send OTP Button - Email */}
                {loginMethod == "otp" && !isEmailOtpSent && (
                  <Button
                    mt={1}
                    mb={3}
                    fontSize={"14px"}
                    fontWeight={"600"}
                    bg={bgColor}
                    color={textColor}
                    width="100%"
                    onClick={handleSendEmailOtp}
                    disabled={!email}
                    isLoading={isOtpSending}
                    loadingText="Sending OTP..."
                  >
                    Send OTP
                  </Button>
                )}

                {/* LoginButton With OTP */}
                {isEmailOtpSent && loginMethod == "otp" && (
                  <>
                    {/* <Box mb={4}>
                      <Text htmlFor="otp">Enter OTP</Text>
                      <Input
                        type="text"
                        id="otp"
                        placeholder="Enter OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                      />
                    </Box> */}
                    <Button
                      type="button"
                      onClick={handleOtpLogin}
                      disabled={isLoading}
                      width="100%"
                      color={textColor}
                      bg={bgColor}
                      fontSize={"16px"}
                      fontWeight={"600"}
                      mt={1}
                      mb={3}
                    >
                      {isLoading ? "Verifying OTP..." : "Log in"}
                    </Button>
                  </>
                )}

                {/* LoginButton With Password */}
                {!isMobileNumber && loginMethod == "password" && (
                  <Button
                    type="submit"
                    color={textColor}
                    bg={bgColor}
                    width="100%"
                    fontSize={"16px"}
                    fontWeight={"600"}
                    mt={1}
                    mb={3}
                    onClick={handleLogin}
                    isLoading={isLoading}
                    loadingText="Logging in..."
                  >
                    Log in
                  </Button>
                )}
              </Box>

              {/* Don’t have an account */}
              <Text textAlign="center" mt={2} color={secondaryTextColor}>
                Don’t have an account?{" "}
                <ChakraLink
                  as={RouterLink}
                  to="/signup"
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                  fontWeight="600"
                  fontSize={"14px"}
                  color={secondaryTextColor}
                >
                  Get started
                </ChakraLink>
              </Text>
              <Box textAlign="center">
                {" "}
                <Text mb={2} color={secondaryTextColor} fontSize="14px" fontWeight={'bold'} display={{ base: 'none', md: "none", lg: 'block' }}>
                  {" "}
                  OR
                </Text>{" "}
                <GoogleButton />
              </Box>

              {isOtpSent && (
                <>
                  <Box mb={4}>
                    <Text htmlFor="otp">Enter OTP</Text>
                    <Input
                      type="text"
                      id="otp"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                    />
                  </Box>
                  <Button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={isLoading}
                    width="100%"
                  >
                    {isLoading ? "Verifying OTP..." : "Verify OTP"}
                  </Button>
                </>
              )}
            </Box>
          </Box>
        </Flex>
      </Grid>

      <VerifyUserModal
        isOpen={isOpen}
        onClose={onClose}
        handleResendAndNavigate={handleResendAndNavigate}
        sendLoader={sendLoader}
      />
    </>
  );
};

export default Login;
