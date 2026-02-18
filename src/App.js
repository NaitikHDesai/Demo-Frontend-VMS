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

// Add at the top of App.js (before MainApp etc.)
(function () {
  function isMobileWebBrowser() {
    const ua = navigator.userAgent || navigator.vendor || window.opera;
    const isAndroidUA = /android/i.test(ua);
    const isIOSUA = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    const isMobileUAString = isAndroidUA || isIOSUA;

    let isLikelyWebView = false;
    if (isAndroidUA) {
      if (/\bwv\b/.test(ua)) isLikelyWebView = true;
      else if (
        ua.includes("Version/") &&
        ua.includes("Mobile") &&
        !/Chrome\/[0-9]{2,}/.test(ua) &&
        !ua.includes("Firefox") &&
        !ua.includes("EdgA") &&
        !ua.includes("OPR/")
      )
        isLikelyWebView = true;
      if (/(FBAN|FBAV|Instagram)/i.test(ua)) isLikelyWebView = true;
    } else if (isIOSUA) {
      if (ua.includes("Mobile/") && !ua.includes("Safari/"))
        isLikelyWebView = true;
      if (/(FBAN|FBAV|Instagram)/i.test(ua)) isLikelyWebView = true;
    }

    if (isLikelyWebView) return false;

    const hasTouch =
      "ontouchstart" in window ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia("(pointer:coarse)").matches);
    const minScreenDimension = Math.min(
      window.screen.width,
      window.screen.height,
    );
    const isSmallPhysicalScreen = minScreenDimension < 768;

    if (hasTouch && isSmallPhysicalScreen) return true;
    if (isMobileUAString) return true;

    const platform = navigator.platform?.toLowerCase() || "";
    if (
      hasTouch &&
      (platform.includes("iphone") ||
        platform.includes("ipad") ||
        platform.includes("android") ||
        platform.startsWith("linux arm"))
    )
      return true;

    return false;
  }

  function getMobilePlatform() {
    const ua = navigator.userAgent || navigator.vendor || window.opera;
    if (/android/i.test(ua)) return "android";
    if (/iPad|iPhone|iPod/.test(ua) && !window.MSStream) return "ios";
    return null;
  }

  try {
    if (isMobileWebBrowser()) {
      const iosLink = "https://apps.apple.com/in/app/arcisai/id6743403804";
      const androidLink =
        "https://play.google.com/store/apps/details?id=com.arcisadiance.app";
      const platform = getMobilePlatform();

      // Build overlay
      const blocker = document.createElement("div");
      blocker.id = "blocked-page";
      blocker.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; bottom: 0;
        background: white; color: black;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        z-index: 999999;
        padding: 20px; text-align: center;
      `;
      blocker.innerHTML = `
        <img 
          src="https://view.arcisai.io/images/ArcisAiLogo.png" 
          alt="Logo" 
          style="width: 40vw; height: auto; margin-bottom: 2vh;" 
          draggable="false" 
          oncontextmenu="event.preventDefault()"
        />
        <div style="font-weight:700; font-size:6vw; margin-bottom:2vh;">Access Restricted</div>
        <div style="font-size:4.5vw; color:#555; max-width:75vw; margin-bottom:2vh;">
          This service is not available in mobile browsers. Please download the ArcisAI App to continue.
        </div>
        <div style="font-size:4vw; font-weight:500; color:#333; margin-bottom:2vh;">Available on both</div>
        <div style="display:flex; flex-direction:column; gap:10px; width:45vw;">
          <a href="${iosLink}" target="_blank" rel="noopener noreferrer">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Download_on_the_App_Store_Badge.svg/640px-Download_on_the_App_Store_Badge.svg.png" 
              alt="Download on the App Store" 
              style="width:100%; height:auto; display:block;"
              draggable="false"
              oncontextmenu="event.preventDefault()"
            />
          </a>
          <a href="${androidLink}" target="_blank" rel="noopener noreferrer">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
              alt="Get it on Google Play"
              style="width:100%; height:auto; display:block;"
              draggable="false"
              oncontextmenu="event.preventDefault()"
            />
          </a>
        </div>
      `;

      document.body.innerHTML = ""; // clear existing content
      document.body.appendChild(blocker);
      document.title = "Access Restricted";

      // ✅ Early exit: just stop running more JS
      return;
    }
  } catch (e) {
    console.error("Error in mobile blocking script:", e);
  }
})();

function MainApp() {
  const navigate = useNavigate();
  const backPressCount = useRef(0);

  useEffect(() => {
    let CapacitorApp;
    let Capacitor;

    const setupBackHandler = async () => {
      const core = await import("@capacitor/core");
      const app = await import("@capacitor/app");

      Capacitor = core.Capacitor;
      CapacitorApp = app.App;

      if (Capacitor.getPlatform() === "android") {
        CapacitorApp.addListener("backButton", () => {
          if (
            window.location.pathname === "/dashboard" ||
            window.location.pathname === "/login" ||
            window.location.pathname === "/"
          ) {
            CapacitorApp.exitApp();
            return;
          }

          backPressCount.current += 1;

          if (backPressCount.current === 1) {
            navigate(-1);
          } else if (backPressCount.current === 2) {
            navigate("/dashboard");
          } else if (backPressCount.current >= 3) {
            CapacitorApp.exitApp();
          }
        });
      }
    };

    setupBackHandler();

    return () => {
      if (CapacitorApp) {
        CapacitorApp.removeAllListeners();
      }
    };
  }, [navigate]);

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
    const checkNetwork = async () => {
      const status = await Network.getStatus();
      setIsOffline(!status.connected);
    };

    // Initial check
    checkNetwork();

    // Listen for changes
    const handler = Network.addListener("networkStatusChange", (status) => {
      setIsOffline(!status.connected);
    });

    return () => {
      handler.remove();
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
