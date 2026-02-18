import {
  Box,
  Button,
  Checkbox,
  Flex,
  Grid,
  Heading,
  Image,
  Input,
  PinInput,
  PinInputField,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { login, resendOtp, verify } from "../actions/userActions";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

const Otp = () => {
  const [email, setEmail] = useState(""); // Unified field for email or mobile
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]); // Assuming a 6-digit OTP
  const [fullOtp, setFullOtp] = useState(0); // For the complete OTP
  const [isMobileNumber, setIsMobileNumber] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const [loading, setLoading] = useState(false);
  const [resendCount, setResendCount] = useState(0);
  const lastSubmittedOtpRef = useRef(null); // Track last submitted OTP to prevent re-submission

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const secondaryTextColor = useColorModeValue(
    "custom.lightSecondaryText",
    "custom.darkSecondaryText"
  );

  const greenColor = useColorModeValue(
    "custom.lightModeGreen",
    "custom.darkModeGreen"
  );

  const handleChange = (value, index) => {
    const newOtp = [...otp];
    newOtp[index] = value.nativeEvent.data; // Set the digit at the corresponding index
    setOtp(newOtp);

    const combinedOtp = newOtp.join("");
    setFullOtp(combinedOtp);
  };

  // Auto-submit when all 6 digits are entered
  useEffect(() => {
    const otpString = String(fullOtp || '');
    // Reset ref if OTP is shorter than 6 (user is editing)
    if (otpString.length < 6) {
      lastSubmittedOtpRef.current = null;
      return;
    }
    if (otpString.length === 6 && !loading && /^\d{6}$/.test(otpString)) {
      // Only submit if this OTP hasn't been submitted before
      if (lastSubmittedOtpRef.current !== otpString) {
        lastSubmittedOtpRef.current = otpString;
        handleVerify();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullOtp, loading]);

  const showToast = (msg, status) => {
    toast({
      description: msg,
      status: status,
      duration: 1500,
      position: "bottom-left",
      isClosable: true,
    });
  };

  const handleVerify = async () => {
    try {
      setLoading(true);
      // console.log("hello", fullOtp);
      await new Promise((resolve) => setTimeout(resolve, 800));
      const response = await verify(email, fullOtp);
      // console.log("handleVerify", response);
      if (response.success) {
        setErrorMessage(response.data);
        toast({
          description: response.data,
          status: "success",
          duration: 1500,
          position: "bottom-left",
          isClosable: true,
        });
        setLoading(false);
        navigate("/login");
      } else {
        setErrorMessage(response.message);
        toast({
          description: response.message,
          status: "error",
          duration: 1500,
          position: "bottom-left",
          isClosable: true,
        });
        setLoading(false);
      }
    } catch (error) {
      console.error("Error during verification:", error);
      toast({
        description: "User Registeration API Failed",
        status: "error",
        duration: 1500,
        position: "bottom-left",
        isClosable: true,
      });
      setLoading(false);
      // setErrorMessage("An error occurred during verification.");
    }
  };

  useEffect(() => {
    const storedEmail = localStorage.getItem("email");
    if (storedEmail) {
      setEmail(storedEmail);
    }
  }, []);

  // Reset ref when OTP is cleared or when user starts editing
  useEffect(() => {
    const otpString = String(fullOtp || '');
    if (!otpString || otpString.length === 0) {
      lastSubmittedOtpRef.current = null;
    }
  }, [fullOtp]);

  const [timer, setTimer] = useState(59); // Set initial timer value
  const [isButtonVisible, setIsButtonVisible] = useState(false);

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

  const handleResend = () => {
    let newTimer = 59;
    if (resendCount >= 0) {
      newTimer = 120;
    }

    setTimer(newTimer);
    setIsButtonVisible(false);
    setResendCount(resendCount + 1);

    try {
      const response = resendOtp(email);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };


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
        bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
        p={8}
      >
        <Box w="100%" maxW="380px">
          <Box
            mb={1}
            display={{ base: "flex", md: "flex", lg: "none" }}
            justifyContent={"center"}
            alignItems={"flex-end"}
          >
            <Image
              src="./images/ArcisAi.png"
              alt="Arcis Logo"
              boxSize={"120px"}
              objectFit={"contain"}
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
            />
          </Box>
          <Heading
            as="h2"
            mb={4}
            textAlign={{ base: "center", md: "left" }}
            fontSize={{ base: "20px", md: "36px" }}
          >
            OTP Verification
          </Heading>
          <Text
            mb={6}
            fontSize={"14px"}
            color={secondaryTextColor}
            textAlign={{ base: "center", md: "left" }}
          >
            {" "}
            Enter the 6-digit OTP sent to your email: <b><i>{email}</i></b>
          </Text>
          {/* Form */}
          <Box as="form">
            <Flex
              justifyContent={{
                base: "center",
                md: "center",
                lg: "flex-start",
              }}
              width="100%"
            >
              <PinInput>
                {otp.map((digit, index) => (
                  <PinInputField
                    key={index}
                    value={digit}
                    onChange={(value) => handleChange(value, index)}
                    isLast={index === 5}
                    mb={3}
                    width="12%"
                    mx={1}
                    autoFocus={index === 0}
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
            </Flex>

            <Flex
              justifyContent={{
                base: "center",
                md: "center",
                lg: "flex-start",
              }}
              mb="12px"
              mt="12px"
            >
              {!isButtonVisible ? (
                <Text mb={1} color={greenColor} fontSize="13px">
                  Resend OTP in {formatTime(timer)}
                </Text>
              ) : (
                <Button
                  onClick={handleResend}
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

            <Button
              bg={bgColor}
              color={textColor}
              fontSize={"16px"}
              fontWeight={"600"}
              w="100%"
              mt={1}
              mb={3}
              onClick={handleVerify}
              isLoading={loading}
              loadingText="Verifying..."
              isDisabled={fullOtp.length !== 6}
            >
              Verify
            </Button>
          </Box>
        </Box>
      </Flex>
    </Grid>
  );
};

export default Otp;
