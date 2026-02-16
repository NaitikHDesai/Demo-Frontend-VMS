// useJessibucaProLoader.js
import { useEffect, useState } from "react";

export default function usePlayerLoader() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadScript = async () => {
      if (window.JessibucaPro) {
        setIsLoaded(true);
        return;
      }

      const existingScript = document.querySelector("#jessibuca-script");
      if (existingScript) {
        existingScript.onload = () => {
          window.JessibucaPro = window["jessibuca-demo"];
          setIsLoaded(true);
        };
        return;
      }

      const script = document.createElement("script");
      script.id = "jessibuca-script";
      script.src = "/js/jessibuca-pro-demo.js"; // ✅ Make sure path is correct
      script.onload = () => {
        window.JessibucaPro = window["jessibuca-demo"];
        setIsLoaded(true);
      };
      script.onerror = () => {
        console.error("Failed to load Jessibuca script");
      };
      document.body.appendChild(script);
    };

    loadScript();
  }, []);

  return isLoaded;
}
