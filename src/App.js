import React, { useEffect, useState, useRef, lazy, Suspense } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
  matchPath,
  useNavigate,
  Navigate,
} from "react-router-dom";
import {
  Box,
  Center,
  Container,
  Flex,
  Spinner,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";

import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import LoginHeader from "./components/LoginHeader";
import Signup from "./pages/Signup";
import Otp from "./pages/otp";
import Verify from "./pages/Verify";
import MobileBottomNav from "./components/MobileBottomNav"; // Import your mobile bottom navigation component
import { Scrollbars } from "react-custom-scrollbars-2";
import theme from "./theme";
import { registerPushNotifications } from "./actions/notification";
import { logout } from "./actions/userActions";

import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import PrivacyPolicy from "./components/PrivacyPolicy";

import { Network } from "@capacitor/network";
import NoInternetPage from "./pages/NoInternetPage";
import ProtectedRoute from "./components/ProtectedRoute";

import { AlertProvider } from "./context/AlertContext";

import NotFound from "./pages/NotFound";
import { blockMobileBrowser } from "./utils/blockMobileBrowser";
import useAndroidBackButton from "./hooks/useAndroidBackButton";

const WebSocketComponent = lazy(() =>
  import("./components/WebSocketComponent"),
);

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Cameras = lazy(() => import("./pages/Cameras"));
const CameraView = lazy(() => import("./pages/CameraView"));
const MultipleView = lazy(() => import("./pages/MultipleView"));
const ArcisGpt = lazy(() => import("./pages/ArcisGpt"));
const Subscription = lazy(() => import("./pages/Subscription"));
const Events = lazy(() => import("./pages/Events"));
const Others = lazy(() => import("./pages/Others"));
const ArcisInfo = lazy(() => import("./pages/ArcisInfo"));
const Reports = lazy(() => import("./pages/Reports"));
const Grouping = lazy(() => import("./pages/Grouping"));
const GroupingView = lazy(() => import("./pages/GroupingView"));
const HelpAndSupport = lazy(() => import("./pages/HelpAndSupport"));
const AlertNotificationMobile = lazy(() =>
  import("./pages/AlertNotificationMobile"),
);
const Abd = lazy(() => import("./pages/Abd"));
const ArcisGptLanding = lazy(() => import("./pages/ArcisGptLanding"));
const ServerStatus = lazy(() => import("./pages/ServerStatus"));

blockMobileBrowser();

function MainApp() {
  useAndroidBackButton();

  const [isSidebarExpanded, setSidebarExpanded] = useState(true);
  const [isLandscape, setIsLandscape] = useState(
    window.matchMedia("(orientation: landscape)").matches,
  );
  const [notifications, setNotifications] = useState([]);
  const location = useLocation();
  const isLoginPage =
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/forgotPassword" ||
    location.pathname === "/notFound" || // Add this
    location.pathname === "/otp" ||
    matchPath("/resetPassword/:token", location.pathname) ||
    matchPath("/verify/:id", location.pathname);

  // Use Chakra UI's `useBreakpointValue` to determine if the screen is small (tab/mobile)
  const isMobile = useBreakpointValue({ base: true, md: true, lg: false });
  const isTablet = useBreakpointValue({ base: false, md: true, lg: false });

  const isDeleteAccountPage = location.pathname === "/deleteAccount";

  // Collapse sidebar when the screen is tablet size
  useEffect(() => {
    if (isTablet) {
      setSidebarExpanded(false);
    }
  }, [isTablet]);

  // Access Allow and Deny based on role of user
  const getDeviceType = async () => {
    const { UAParser } = await import("ua-parser-js");
    const parser = new UAParser();
    const deviceType = parser.getDevice().type; // 'mobile', 'tablet', or undefined for desktop
    return deviceType || "desktop";
  };

  useEffect(() => {
    const checkDevice = async () => {
      const role = localStorage.getItem("role");
      if (!isLoginPage && !isMobile) {
        const deviceType = await getDeviceType();

        if (role === "app" && deviceType === "desktop") {
          window.location.href = "/login";
          logout();
        }
      }
    };

    checkDevice();
  }, [isMobile, isTablet, isLoginPage]);

  const email = localStorage.getItem("email");

  useEffect(() => {
    let socket;

    const loadSocket = async () => {
      const { default: io } = await import("socket.io-client");
      socket = io(process.env.ALERT_URL);

      socket.on("notification", (data) => {
        setNotifications((prev) => [...prev, data]);
      });
    };

    if (email) {
      registerPushNotifications();
      loadSocket();
    }

    return () => {
      if (socket) socket.off("notification");
    };
  }, []);

  // useEffect(() => {
  //   const changeHoverText = () => {
  //     const elements = document.querySelectorAll(
  //       ".icon-title-tips .icon-title"
  //     );
  //     elements.forEach((element) => {
  //       if (element.textContent === "暂停") {
  //         element.textContent = "Pause";
  //       }
  //       if (element.textContent === "截图") {
  //         element.textContent = "ScreenSort";
  //       }
  //       if (element.textContent === "录制") {
  //         element.textContent = "Video";
  //       }
  //       if (element.textContent === "全屏") {
  //         element.textContent = "FullScreen";
  //       }
  //       if (element.textContent === "退出全屏") {
  //         element.textContent = "Exit";
  //       }
  //       if (element.textContent === "播放") {
  //         element.textContent = "Play";
  //       }
  //       if (element.textContent === "停止录制") {
  //         element.textContent = "Stop Recording";
  //       }
  //       if (element.textContent === "操作盘激活") {
  //         element.textContent = "PTZ";
  //       }
  //       if (element.textContent === "操作盘") {
  //         element.textContent = "PTZ";
  //       }
  //       // 退出全屏
  //     });
  //   };

  //   // Create a MutationObserver to monitor changes in the DOM
  //   const observer = new MutationObserver(() => {
  //     changeHoverText();
  //   });

  //   // Observe the body for changes in its child elements
  //   observer.observe(document.body, { childList: true, subtree: true });

  //   // Initial run to catch elements already in the DOM
  //   changeHoverText();

  //   // Cleanup the observer when the component is unmounted
  //   return () => observer.disconnect();
  // }, []);

  useEffect(() => {
    // collapse sidebar when visiting the camera page
    if (location.pathname.startsWith("/arcisGPT")) {
      setSidebarExpanded(false);
    }
  }, [location]);

  // use to match is Landscape or Not
  useEffect(() => {
    const handleOrientationChange = (e) => {
      setIsLandscape(e.matches);
    };

    const mediaQuery = window.matchMedia("(orientation: landscape)");
    mediaQuery.addEventListener("change", handleOrientationChange);

    // Cleanup
    return () => {
      mediaQuery.removeEventListener("change", handleOrientationChange);
    };
  }, []);

  const isNotFoundPage = location.pathname === "/notFound";

  return (
    <Container maxW="100vw" p="0" bg={useColorModeValue("white", "#231F1F")}>
      {!isLoginPage && (
        <Suspense fallback={null}>
          <WebSocketComponent />
        </Suspense>
      )}

      <Scrollbars
        autoHide
        autoHideTimeout={1000}
        autoHideDuration={200}
        style={{ width: "100vw", height: "100vh", position: "relative" }}
        renderThumbVertical={({ style, ...props }) => (
          <div
            {...props}
            style={{
              ...style,
              backgroundColor: theme.colors.custom.secondaryTextColor, // Customize scrollbar color here
              borderRadius: "6px",
              width: "6px",
              zIndex: "9999",
            }}
          />
        )}
      >
        <Flex
          direction="column"
          height="100vh"
          bg={useColorModeValue("white", "#231F1F")}
        >
          {!isMobile && (
            <Box zIndex={"999"}>
              {!isLoginPage ? (
                <Header
                  isSidebarExpanded={isSidebarExpanded}
                  setSidebarExpanded={setSidebarExpanded}
                />
              ) : (
                <LoginHeader />
              )}
            </Box>
          )}
          {/* </Flex> */}
          <Flex flex={1}>
            {/* Conditionally render Sidebar for larger screens and MobileBottomNav for smaller screens */}
            {!isLoginPage &&
              !isNotFoundPage &&
              (isMobile ? (
                <MobileBottomNav isMobileView={isMobile} /> // Show MobileBottomNav on mobile or tablet view
              ) : (
                <Sidebar
                  isSidebarExpanded={isSidebarExpanded}
                  setSidebarExpanded={setSidebarExpanded}
                /> // Show Sidebar on desktop view
              ))}

            <Box
              as="main"
              flex="1"
              pt={{ base: 8, md: 0 }}
              pb={isMobile ? "calc(60px + env(safe-area-inset-bottom))" : "0"} // ✅ FIX
              ml={
                isLoginPage || isMobile
                  ? 0
                  : isSidebarExpanded
                  ? "245px"
                  : "100px"
              }
              mt={
                isLoginPage
                  ? isMobile
                    ? "-50px"
                    : "0"
                  : isMobile
                  ? isLandscape
                    ? location.pathname === "/others"
                      ? "20px"
                      : "60px"
                    : "10px"
                  : "90px"
              }
              mb={isMobile && isLandscape ? "80px" : 0}
              transition="margin 0.2s ease"
              px={0}
              width="full"
              overflowY="auto"
              // flexWrap="wrap"
            >
              <Suspense fallback={<div>Loading...</div>}>
                <Routes>
                  <Route path="/" element={<Login />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/forgotPassword" element={<ForgotPassword />} />
                  <Route
                    path="/resetPassword/:token"
                    element={<ResetPassword />}
                  />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/events" element={<Events />} />
                  <Route path="/verify/:id" element={<Verify />} />
                  <Route path="/otp" element={<Otp />} />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/cameras"
                    element={
                      <ProtectedRoute>
                        <Cameras />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/camera/:deviceId"
                    element={
                      <ProtectedRoute>
                        <CameraView />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/multiscreen"
                    element={
                      <ProtectedRoute>
                        <MultipleView />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/arcisGPT"
                    element={
                      <ProtectedRoute>
                        <ArcisGpt />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/subscription"
                    element={
                      <ProtectedRoute>
                        <Subscription />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/grouping"
                    element={
                      <ProtectedRoute>
                        <Grouping />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/groupingView"
                    element={
                      <ProtectedRoute>
                        <GroupingView />
                      </ProtectedRoute>
                    }
                  />
                  {isMobile && (
                    <Route
                      path="/others"
                      element={
                        <ProtectedRoute>
                          <Others />
                        </ProtectedRoute>
                      }
                    />
                  )}
                  <Route
                    path="/about"
                    element={
                      <ProtectedRoute>
                        <ArcisInfo />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/privacy"
                    element={
                      <ProtectedRoute>
                        <PrivacyPolicy />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/reports"
                    element={
                      <ProtectedRoute>
                        <Reports />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/support"
                    element={
                      <ProtectedRoute>
                        <HelpAndSupport />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/notification"
                    element={
                      <ProtectedRoute>
                        <AlertNotificationMobile />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/abd"
                    element={
                      <ProtectedRoute>
                        <Abd />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/arcisGptLanding"
                    element={<ArcisGptLanding />}
                  />
                  <Route path="/status" element={<ServerStatus />} />
                  {/* Add more routes here */}
                  <Route path="/notFound" element={<NotFound />} />
                  <Route
                    path="*"
                    element={<Navigate to="/notFound" replace />}
                  />
                </Routes>
              </Suspense>
            </Box>
          </Flex>
        </Flex>
        {/* </Flex> */}
        {/* {!isLoginPage && <ChatBox />} */}
      </Scrollbars>
    </Container>
  );
}

function App() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let handler;

    const init = async () => {
      const status = await Network.getStatus();
      setIsOffline(!status.connected);

      handler = await Network.addListener("networkStatusChange", (status) => {
        setIsOffline(!status.connected);
      });
    };

    init();

    return () => {
      handler?.remove?.();
    };
  }, []);

  if (isOffline) {
    return <NoInternetPage />;
  }

  return (
    <Router>
      {/* <ProtectedRoute> */}
      {/* <WebSocketComponent /> */}
      {/* </ProtectedRoute> */}

      <AlertProvider>
        <MainApp />
      </AlertProvider>
    </Router>
  );
}

export default App;
