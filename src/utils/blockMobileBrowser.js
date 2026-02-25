export function blockMobileBrowser() {
  function isMobileWebBrowser() {
    const ua = navigator.userAgent || navigator.vendor || window.opera;

    const isAndroidUA = /android/i.test(ua);
    const isIOSUA = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    const isMobileUAString = isAndroidUA || isIOSUA;

    let isLikelyWebView = false;

    if (isAndroidUA) {
      if (/\bwv\b/.test(ua)) {
        isLikelyWebView = true;
      } else if (
        ua.includes("Version/") &&
        ua.includes("Mobile") &&
        !/Chrome\/[0-9]{2,}/.test(ua) &&
        !ua.includes("Firefox") &&
        !ua.includes("EdgA") &&
        !ua.includes("OPR/")
      ) {
        isLikelyWebView = true;
      }

      if (/(FBAN|FBAV|Instagram)/i.test(ua)) {
        isLikelyWebView = true;
      }
    } else if (isIOSUA) {
      if (ua.includes("Mobile/") && !ua.includes("Safari/")) {
        isLikelyWebView = true;
      }

      if (/(FBAN|FBAV|Instagram)/i.test(ua)) {
        isLikelyWebView = true;
      }
    }

    if (isLikelyWebView) return false;

    const hasTouch =
      "ontouchstart" in window ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      (window.matchMedia &&
        window.matchMedia("(pointer:coarse)").matches);

    const minScreenDimension = Math.min(
      window.screen.width,
      window.screen.height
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
    ) {
      return true;
    }

    return false;
  }

  try {
    if (!isMobileWebBrowser()) {
      return false; // Allow React to render
    }


    const blocker = document.createElement("div");
    blocker.id = "blocked-page";

    blocker.style.cssText = `
      position: fixed;
      inset: 0;
      background: white;
      color: black;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 999999;
      padding: 20px;
      text-align: center;
      font-family: Arial, sans-serif;
    `;

    blocker.innerHTML = `
      <img 
        src="https://view.arcisai.io/images/ArcisAiLogo.png"
        alt="Logo"
        style="width: 180px; margin-bottom: 20px;"
      />

      <h2 style="margin-bottom: 10px;">Access Restricted</h2>

      <p style="max-width: 400px; margin-bottom: 20px; color:#555;">
        This service is not available in mobile browsers.
        Please download the ArcisAI App to continue.
      </p>

      <div style="display:flex; flex-direction:column; gap:12px; width:220px;">
        <a href="${process.env.REACT_APP_IOS_APP_URL}" target="_blank" rel="noopener noreferrer">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Download_on_the_App_Store_Badge.svg/640px-Download_on_the_App_Store_Badge.svg.png"
            style="width:100%;"
            alt="App Store"
          />
        </a>

        <a href="${process.env.REACT_APP_ANDROID_APP_URL}" target="_blank" rel="noopener noreferrer">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
            style="width:100%;"
            alt="Google Play"
          />
        </a>
      </div>
    `;

    document.body.appendChild(blocker);
    document.title = "Access Restricted";

    return true; // 🔥 IMPORTANT: Stop React from mounting
  } catch (error) {
    console.error("Mobile blocker error:", error);
    return false;
  }
}