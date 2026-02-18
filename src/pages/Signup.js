import {
  Box,
  Button,
  Checkbox,
  Flex,
  Grid,
  Heading,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
  useDisclosure,
  useToast,
  // Link,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { Link as ChakraLink } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { resendOtp, signup } from "../actions/userActions";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { BsQuestionCircle } from "react-icons/bs";
import theme from "../theme";
import TermsOfService from "../components/TermsOfService";
import VerifyUserModal from "../components/Modals/VerifyUserModal";
import GoogleButton from "../components/GoogleButton";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOTP] = useState(["", "", "", "", "", ""]);
  const [isOtpSubmitted, setIsOtpSubmitted] = useState(false);
  const bgColor = useColorModeValue("custom.primary", "custom.darkModePrimary");
  const [nameError, setNameError] = useState(false);
  const [mobileError, setMobileError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [nameValid, setNameValid] = useState(true);
  const [mobileValid, setMobileValid] = useState(true);
  const [emailValid, setEmailValid] = useState(true);
  const [passwordValid, setPasswordValid] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const {
    isOpen: isTermsOpen,
    onOpen: openTermsModal,
    onClose: closeTermsModal,
  } = useDisclosure();

  const {
    isOpen: isVerifyModalOpen,
    onOpen: openVerifyModal,
    onClose: closeVerifyModal,
  } = useDisclosure();

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [sendLoader, setSendLoader] = useState(false);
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

  const toast = useToast();
  const showToast = (msg, status1) => {
    toast({
      description: msg,
      status: status1,
      duration: 2000,
      position: "bottom-left",
      isClosable: false,
    });
  };
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isModalOpen, setModalOpen] = useState(false);

  const handleNameChange = (e) => {
    setName(e.target.value);
    if (validateName(e.target.value)) {
      setNameValid(true);
    } else {
      setNameValid(false);
    }
  };

  const handleMobileChange = (e) => {
    setMobile(e.target.value);
    if (validateMobile(e.target.value)) {
      setMobileValid(true);
    } else {
      setMobileValid(false);
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (validateEmail(e.target.value)) {
      setEmailValid(true);
    } else {
      setEmailValid(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (validatePassword(e.target.value)) {
      setPasswordValid(true);
    } else {
      setPasswordValid(false);
    }
  };

  // Validate Name
  const validateName = (name) => {
    const nameRegex = /^[A-Za-z\s]+$/;
    return nameRegex.test(name);
  };

  // Validate Mobile
  const validateMobile = (mobile) => {
    const mobileRegex = /^[0-9]{10}$/;
    return mobileRegex.test(mobile);
  };

  // Validate Email
  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  // Validate Password
  const validatePassword = (password) => {
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(password);
  };

  const handleSendOtp = async (event) => {
    let isValid = true;
    let errorMessages = {}; // To store error messages for each field
    if (!name || !mobile || !email || !password) {
      setErrorMessage("Please enter all required fields.");
      return;
    }
    // Validate Name
    if (!validateName(name)) {
      setNameError(true);
      errorMessages.name = "Name should only contain letters and spaces.";
      isValid = false;
    } else {
      setNameError(false);
    }

    // Validate Mobile
    if (!validateMobile(mobile)) {
      setMobileError(true);
      errorMessages.mobile = "Mobile number should be 10 digits.";
      isValid = false;
    } else {
      setMobileError(false);
    }

    // Validate Email
    if (!validateEmail(email)) {
      setEmailError(true);
      errorMessages.email = "Please enter a valid email address.";
      isValid = false;
    } else {
      setEmailError(false);
    }

    // Validate Password
    if (!validatePassword(password)) {
      setPasswordError(true);
      errorMessages.password =
        "Password must be at least 8 characters & strong.";
      // errorMessages.password = "Password must be at least 8 characters & strong, with at least one uppercase letter (A-Z), one lowercase letter (a-z), one number (0-9), and one special character (@/$!%*?&).";
      isValid = false;
    } else {
      setPasswordError(false);
    }

    // Show error messages if any validation fails
    if (!isValid) {
      event.preventDefault();
      setErrorMessage(errorMessages); // Set all error messages at once
      return;
    }

    // Prevent form submission
    if (rememberMe) {
      localStorage.setItem("rememberMe", true);
      localStorage.setItem("email", email);
    } else {
      localStorage.removeItem("rememberMe");
      localStorage.removeItem("email");
    }
    try {
      setErrorMessage("");
      setIsLoading(true); // Show the loader

      // Call the signup function and pass the email and password
      const signupResult = await signup(
        name,
        mobile,
        email,
        password,
        termsAccepted
      );
      // Store email and password in localStorage (this might have security implications, consider alternatives)
      localStorage.setItem("email", email);
      if (signupResult.success) {
        // setModalOpen(true)
        // setIsLoading(false);
        showToast(signupResult.data);
        setName("");
        setEmail("");
        setPassword("");
        setMobile("");
        navigate("/otp");
      } else if (
        signupResult.message.data ===
        "Email already registered, Please verify your email"
      ) {
        // setErrorMessage(loginResult.data);
        showToast(signupResult.message.data);
        setEmail(email);
        openVerifyModal();
      } else {
        setIsLoading(false);
        // setErrorMessage(signupResult.message.data);
        showToast(signupResult.message.data, "error");
      }
    } catch (error) {
      setIsLoading(false);
      setErrorMessage("Failed to sign up"); // Handle generic error message
      // console.log('signupresult', error);
      console.error("Error:", error);
    }
  };

  const handleResendAndNavigate = async () => {
    try {
      setSendLoader(true); // Start loader
      const response = await resendOtp(email);

      if (response.success === true) {
        // ✅ Fixed typo here
        showToast("OTP sent successfully", "success");
        closeVerifyModal();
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

  const openModal = () => {
    openTermsModal();
  };

  const closeModal = () => {
    closeTermsModal();
  };

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  return (
    <>
      {" "}
      <Grid
        h={{ base: "95vh", md: "100vh", lg: "85vh" }}
        templateColumns={{ base: "1fr", md: "1fr", lg: "1fr 1fr" }} // Single column on mobile, two columns on desktop
      >
        {/* Image section - only visible on md (tablet) and larger */}
        <Box
          display={{ base: "none", md: "none", lg: "flex" }} // Hide image section on mobile
          // justifyContent={'center'}
          alignItems={"center"}
          h="100%"
          bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
          color={useColorModeValue("black", "white")}
        >
          <Image
            src={"/images/sideImage2.webp"}
            alt="Login Image"
            objectFit="contain"
            h="80vh"
            draggable="false"
            onContextMenu={(e) => e.preventDefault()}
            loading="lazy"
          />
        </Box>

        {/* Form section */}
        <Flex
          justify="center"
          align="center"
          // bg="white"
          p={{ base: 3, md: 3, lg: 8 }}
          bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
        >
          <Box
            w="100%"
            maxW="400px"
            bg={useColorModeValue("custom.lightModeBg", "custom.darkModeBg")}
            color={useColorModeValue("black", "white")}
          >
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
                Get Started
              </Heading>
              {/* <IconButton
                icon={<BsQuestionCircle size="26px" opacity={0.5} />}
                aria-label="Help"
                variant="plain" // Navigate back in browser history
                display={{ base: "none", md: "block" }}
              /> */}
            </Flex>
            <Text
              mb={4}
              textAlign={{ base: "center", md: "left" }}
              fontSize={{ base: "14px", md: "16px" }}
              color={secondaryTextColor}
            >
              Create your ArcisAI account to continue.
            </Text>
            {/* Form */}
            <Box as="form">
              <Text color={nameValid ? textColor : "red.500"}>Name</Text>
              <Input
                type="text"
                value={name}
                onChange={(e) => {
                  let value = e.target.value;

                  // Remove leading spaces or numbers
                  while (
                    value.length > 0 &&
                    (value[0] === " " || /\d/.test(value[0]))
                  ) {
                    showToast(
                      "Name cannot start with spaces or numbers",
                      "warning"
                    );
                    value = value.substring(1);
                  }

                  // Disallow special characters
                  if (/[^a-zA-Z0-9 ]/.test(value)) {
                    showToast(
                      "Special characters are not allowed in name",
                      "warning"
                    );
                    value = value.replace(/[^a-zA-Z0-9 ]/g, "");
                  }

                  // Limit to 30 characters
                  if (value.length > 30) {
                    showToast("Max 30 characters allowed", "warning");
                    value = value.slice(0, 30);
                  }

                  setName(value);
                  setNameValid(validateName(value));
                }}
                placeholder="Enter your full name"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                mb={4}
                borderColor={nameValid ? secondaryTextColor : "red.500"} // Border color change based on validity
                color={nameValid ? textColor : "red.500"} // Text color change based on validity
                _focus={{
                  borderColor: nameValid ? secondaryTextColor : "red.500", // Keep border color red for invalid only
                  boxShadow: nameValid
                    ? ` 0 0 0 0.6px ${focusColor}`
                    : "0 0 0 0.6px red", // No box shadow for valid
                }}
                _hover={{
                  borderColor: nameValid ? secondaryTextColor : "red.500", // Keep border color red for invalid only
                  boxShadow: nameValid
                    ? ` 0 0 0 0.6px ${focusColor}`
                    : "0 0 0 0.6px red", // No box shadow for valid
                }}
                borderRadius={"8px"}
              />

              <Text color={mobileValid ? textColor : "red.500"}>Mobile</Text>
              <Input
                type="tel"
                value={mobile}
                onChange={(e) => {
                  let value = e.target.value;

                  // Check and remove spaces
                  if (/\s/.test(value)) {
                    showToast("Spaces are not allowed", "warning");
                    value = value.replace(/\s/g, "");
                  }
                  // Allow only numbers (no characters allowed)
                  if (/[^0-9]/.test(value)) {
                    showToast("Only numbers are allowed", "warning");
                    value = value.replace(/[^0-9]/g, ""); // Remove any non-numeric characters
                  }

                  // Limit to 10 digits
                  if (value.length > 10) {
                    showToast(
                      "Mobile number can't exceed 10 digits",
                      "warning"
                    );
                    value = value.slice(0, 10);
                  }

                  // Set the value and validity state
                  setMobile(value);
                  setMobileValid(validateMobile(value)); // Assuming validateMobile is a separate function
                }}
                placeholder="Enter your mobile number"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                mb={4}
                borderColor={mobileValid ? secondaryTextColor : "red.500"} // Border color change based on validity
                color={mobileValid ? textColor : "red.500"} // Text color change based on validity
                _focus={{
                  borderColor: mobileValid ? secondaryTextColor : "red.500", // Keep border color red for invalid only
                  boxShadow: mobileValid
                    ? ` 0 0 0 0.6px ${focusColor}`
                    : "0 0 0 0.6px red", // No box shadow for valid
                }}
                _hover={{
                  borderColor: mobileValid ? secondaryTextColor : "red.500", // Keep border color red for invalid only
                  boxShadow: mobileValid
                    ? ` 0 0 0 0.6px ${focusColor}`
                    : "0 0 0 0.6px red", // No box shadow for valid
                }}
                borderRadius={"8px"}
              />

              <Text color={emailValid ? textColor : "red.500"}>Email</Text>
              <Input
                type="text"
                value={email}
                onChange={(e) => {
                  // Check and remove spaces
                  let value = e.target.value;
                  if (/\s/.test(value)) {
                    showToast("Spaces are not allowed", "warning");
                    value = value.replace(/\s/g, "");
                  }
                  const formattedEmail = e.target.value.toLowerCase().trim(); // Convert to lowercase and trim whitespace
                  setEmail(formattedEmail);
                  setEmailValid(validateEmail(formattedEmail)); // Validate and set validity
                }}
                placeholder="Enter your email"
                _placeholder={{
                  color: secondaryTextColor,
                  fontSize: "15px",
                }}
                mb={4}
                borderColor={emailValid ? secondaryTextColor : "red.500"} // Border color change based on validity
                color={emailValid ? textColor : "red.500"} // Text color change based on validity
                _focus={{
                  borderColor: emailValid ? secondaryTextColor : "red.500", // Keep border color red for invalid only
                  boxShadow: emailValid
                    ? ` 0 0 0 0.6px ${focusColor}`
                    : "0 0 0 0.6px red", // No box shadow for valid
                }}
                _hover={{
                  boxShadow: emailValid
                    ? ` 0 0 0 0.6px ${focusColor}`
                    : "0 0 0 0.6px red", // No box shadow for valid
                  borderColor: emailValid
                    ? ` 0 0 0 0.6px ${focusColor}`
                    : "0 0 0 0.6px red", // No box shadow for valid
                }}
              />

              <Text color={passwordValid ? textColor : "red.500"}>
                Password
              </Text>
              <InputGroup mb={1}>
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  _placeholder={{
                    color: secondaryTextColor,
                    fontSize: "15px",
                  }}
                  value={password}
                  onChange={(e) => {
                    let value = e.target.value;
                    // Check and remove spaces
                    if (/\s/.test(value)) {
                      showToast("Spaces are not allowed", "warning");
                      value = value.replace(/\s/g, "");
                    }
                    setPassword(e.target.value);
                    setPasswordValid(validatePassword(e.target.value)); // Validate and set validity
                  }}
                  mb={1}
                  borderColor={passwordValid ? secondaryTextColor : "red.500"} // Border color change based on validity
                  color={passwordValid ? textColor : "red.500"} // Text color change based on validity
                  _focus={{
                    borderColor: passwordValid ? secondaryTextColor : "red.500", // Keep border color red for invalid only
                    boxShadow: passwordValid
                      ? ` 0 0 0 0.6px ${focusColor}`
                      : "0 0 0 0.6px red", // No box shadow for valid
                  }}
                  _hover={{
                    borderColor: passwordValid ? secondaryTextColor : "red.500", // Keep border color red for invalid only
                    boxShadow: passwordValid
                      ? ` 0 0 0 0.6px ${focusColor}`
                      : "0 0 0 0.6px red", // No box shadow for valid
                  }}
                />
                <InputRightElement>
                  <IconButton
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    icon={showPassword ? <ViewIcon /> : <ViewOffIcon />}
                    onClick={() => setShowPassword(!showPassword)}
                    size={"sm"}
                    variant={"plain"}
                    color={secondaryTextColor}
                  />
                </InputRightElement>
              </InputGroup>

              <Text fontSize={"13px"} color={secondaryTextColor}>
                Make sure it's at least 8 characters including a number and a
                lowercase letter and special character .
              </Text>

              <Text textAlign="start" mt={4}>
                <Checkbox
                  isChecked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  sx={{
                    "& .chakra-radio__control": {
                      borderColor: secondaryTextColor, // default border
                    },
                    "& .chakra-checkbox__label": {
                      fontSize: "14px",
                      color: textColor,
                    },
                    "& .chakra-checkbox__control": {
                      _checked: {
                        bg: secondaryTextColor,
                        borderColor: secondaryTextColor,
                      },
                    },
                  }}
                >
                  <Text fontSize={"14px"}>
                    {" "}
                    I have read & accept ArcisAI terms of use:
                  </Text>
                </Checkbox>
                <ChakraLink
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                  as={RouterLink}
                  fontWeight="600"
                  fontSize={"14px"}
                  color={secondaryTextColor}
                  textDecoration={"underline"}
                  onClick={openModal}
                >
                  &nbsp;T&C.
                </ChakraLink>
              </Text>

              <Text mb={4} color={"red.500"}>
                {typeof errorMessage === "string" && (
                  <Text>{errorMessage}</Text>
                )}
              </Text>

              <Text mb={6} color="red.600">
                {errorMessage?.name && <div>{errorMessage.name}</div>}
                {errorMessage?.mobile && <div>{errorMessage.mobile}</div>}
                {errorMessage?.email && <div>{errorMessage.email}</div>}
                {errorMessage?.password && <div>{errorMessage.password}</div>}
              </Text>

              <Button
                bg={bgColor}
                color={textColor}
                size="md"
                w="100%"
                mb={4}
                fontSize={"16px"}
                fontWeight={"600"}
                onClick={handleSendOtp}
              >
                Register
              </Button>

              <Text textAlign="center" fontSize={"14px"} mb={2}>
                Already have an account?
                <ChakraLink
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                  as={RouterLink}
                  to="/login"
                  fontWeight="600"
                  fontSize={"14px"}
                  color={secondaryTextColor}
                >
                  &nbsp;Login
                </ChakraLink>
              </Text>
              <Box   textAlign="center">
                {" "}
                <Text mb={2} color={secondaryTextColor} fontSize="14px" fontWeight={'bold'} display={{base:'none',md:"none",lg:'block'}}>
                  {" "}
                  OR
                </Text>{" "}
                <GoogleButton/>
              </Box>
            </Box>
          </Box>
        </Flex>
      </Grid>
      <Modal
        onClose={closeTermsModal}
        isOpen={isTermsOpen}
        isCentered
        size={"2xl"}
      >
        <ModalOverlay bg={modalOverlayBg} />
        <ModalContent
          boxShadow={modalBoxShadow}
          bg={useColorModeValue("white", theme.colors.custom.darkModeBg)}
          color={textColor}
          borderTopRadius={{ base: "xl", md: "none" }}
          mt={{ base: "auto", md: 0 }}
          mb={{ base: 0, md: "auto" }}
          height={{ base: "85vh", md: "auto" }}
          maxHeight={{ base: "85vh", md: "100vh" }}
          overflowY="auto"
          position={{ base: "absolute", md: "relative" }}
          bottom={{ base: 0, md: "auto" }}
        >
          <ModalHeader
            textAlign={"center"}
            p={1}
            mt={4}
            color={useColorModeValue(
              theme.colors.custom.lightModeText,
              theme.colors.custom.darkModeText
            )}
          >
            Terms and Conditions
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <>
              <TermsOfService headingHide={true} />
            </>
          </ModalBody>

          {/* <ModalFooter marginRight={"10px"} justifyContent={"space-evenly"}>
            <Button
              onClick={closeModal}
              w="150px"
              border="1px"
              background="0"
              color="red.500"
              borderColor="red.500"
              _hover={{ background: "none" }}
            >
              Cancel
            </Button>

            <Button
              onClick={() => handleShareCamera()}
              w="150px"
              background={useColorModeValue(
                theme.colors.custom.primary,
                theme.colors.custom.darkModePrimary
              )}
              color={useColorModeValue(
                theme.colors.custom.lightModeText,
                theme.colors.custom.darkModeText
              )}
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
            >
              Share Camera
            </Button>
          </ModalFooter> */}
        </ModalContent>
      </Modal>
      <VerifyUserModal
        isOpen={isVerifyModalOpen}
        onClose={closeVerifyModal}
        handleResendAndNavigate={handleResendAndNavigate}
        sendLoader={sendLoader}
      />
    </>
  );
};

export default Signup;
