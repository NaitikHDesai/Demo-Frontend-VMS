import { MdOutlineSdStorage, MdOutlineSpaceDashboard, MdSettings } from "react-icons/md";
import { TbDeviceCctv } from "react-icons/tb";
import { ImConnection } from "react-icons/im";

export const faqData = [
  {
    section: "Connectivity & Internet FAQs",
    faqs: [
      {
        question: "How do I insert the SIM card in the 4G model?",
        answer: [
          "PTZ Cameras: SIM slot is on the top side, behind a cover secured with two screws.",
          "Dome & Bullet Cameras: SIM slot is at the top, behind the rubber cover.",
        ],
      },
      {
        question: "What do the lights on the LAN cable indicate?",
        answer: [
          "Stable Green Light = Active internet connection.",
          "Blinking Green Light = No internet connection.",
        ],
      },
      {
        question: "My camera is not live. What should I check?",
        answer: [
          "Confirm the SIM card is inserted correctly and clean.",
          "Test the SIM in a phone to check data availability.",
          "Check the LAN light—blinking means no data.",
        ],
      },
       {
        question: "My camera is online but video is not coming",
        answer: [
          "Then reduce the quality of the camera and check your internet speed..",
        ],
      },
      {
        question:
          "What do I do if my camera shows “Internet Not Received Through SIM”?",
        answer: [
          "SIM card may not have an active data pack.",
          "No network service in your area.",
        ],
      },
      {
        question: "How to fix a blinking LAN light?",
        answer: [
          "Ensure the SIM card has an active data plan.",
          "Check network signal strength.",
          "Try rebooting the camera.",
        ],
      },
      {
        question:
          'My camera says "The Wireless Connection is Fail, Please Reconfigure" – what does this mean?',
        answer: [
          "The camera failed to connect to WiFi.",
          "Ensure the WiFi credentials are correct and signal strength is good.",
        ],
      },
    ],
    icon:ImConnection,
  },
  {
    section: "Storage & Reset FAQs",
    faqs: [
      {
        question: "Where is the SD card slot located on my camera?",
        answer: [
          "The SD card slot is at the bottom side of all camera types (PTZ, Dome, Bullet), behind the rubber cover.",
        ],
      },
      {
        question: "The SD card is not detected. What should I do?",
        answer: [
          "Remove and clean the SD card.",
          "Ensure it’s properly fitted in the slot.",
          "Format the SD card using a card reader and reinsert.",
        ],
      },
      {
        question: 'My camera says "SD Card Format Fail." What’s wrong?',
        answer: [
          "Try formatting the SD card on a PC first.",
          "Ensure the SD card is not write-protected or damaged.",
          "Reinsert and format again via camera settings.",
        ],
      },
      {
        question: "How do I reset the camera?",
        answer: [
          "There are two reset buttons:",
          "One next to the SD card slot.",
          "One inside the LAN port.",
          "Press and hold for 5–10 seconds until the camera reboots.",
        ],
      },
      {
        question: "What happens after a reset?",
        answer: [
          "Clears network settings (SIM/WiFi).",
          "Keeps SD recordings (if not formatted).",
          "You'll need to reconfigure WiFi or SIM settings.",
        ],
      },
    ],
    icon:MdOutlineSdStorage,
  },
  {
    section: "Camera Features & AI Settings",
    faqs: [
      {
        question: "How do I enable motion or human detection?",
        answer: [
          "In Arcis AI VMS:",
          "Go to Camera Settings > AI Settings.",
          "Enable Motion Detection or Human Detection.",
        ],
      },
      {
        question: "How do I change video quality or brightness?",
        answer: [
          "In Media Settings, adjust sliders for:",
          "Quality, Brightness, Contrast, Saturation, etc.",
        ],
      },
      {
        question: "How do I use Face Detection or Line Crossing?",
        answer: [
          "Go to Camera Settings > AI Settings.",
          "Enable Face Detection or Line Crossing Detection.",
          "Customize zones/lines as needed.",
        ],
      },
      {
        question: "What is Smart Quality?",
        answer: [
          "It uses AI to optimize video clarity in real time based on lighting and movement.",
        ],
      },
      {
        question: "What is Unattended Object Detection?",
        answer: [
          "The camera alerts when it detects an object (like a bag) left unattended for too long in a monitored area.",
        ],
      },
      {
        question: "What is Missing Object Detection?",
        answer: [
          "The camera notifies if a previously detected object (like a laptop) is removed from a defined zone.",
        ],
      },
    ],
     icon:TbDeviceCctv,
  },
  {
    section: "Installation & Hardware Troubleshooting",
    faqs: [
      {
        question: "My camera isn’t turning on. What do I check?",
        answer: [
          "Ensure power supply is 12V 1A.",
          "Confirm adapter is connected to a stable source.",
        ],
      },
      {
        question: "What tools do I need for camera installation?",
        answer: [
          "Screwdriver",
          "Drill",
          "Hammer",
          "Wall/ceiling anchors (provided in the kit)",
        ],
      },
      {
        question: "Can I mount Dome cameras on walls and ceilings?",
        answer: [
          "Yes, Dome cameras support:",
          "Wall mounting (using a stand)",
          "Ceiling mounting (direct to surface)",
        ],
      },
    ],
     icon:MdSettings,
  },
  {
    section: "VMS Dashboard, Interface & Reports",
    faqs: [
      {
        question: "How can I add a new camera to the Arcis dashboard?",
        answer: [
          "Go to view.arcisai.io, sign in.",
          "Click “Add New Device”.",
          "Enter the Device Name and Device ID (printed on the camera).",
        ],
      },
      {
        question: "How do I know if a camera is online or offline?",
        answer: [
          "Green indicator = Camera is online.",
          "Red indicator = Camera is offline/disconnected.",
        ],
      },
      {
        question: "I can't view live feed on VMS.",
        answer: [
          "Confirm the camera is online.",
          "Check SIM card and internet.",
          "Make sure Device ID is added correctly in VMS.",
        ],
      },
      {
        question: "How can I view past events or motion alerts?",
        answer: [
          "Go to the Reports tab in Arcis VMS.",
          "Filter by event type, camera, and date range.",
          "Click on any event to view the snapshot/video clip.",
        ],
      },
      {
        question: "Can I download event reports?",
        answer: ["Yes. Reports can be exported as:", "PDF", "Excel"],
      },
      {
        question:
          "What's the difference between Grid View and List View in VMS?",
        answer: [
          "Grid View = Multiple live feeds in a tiled layout.",
          "List View = Detailed camera info in a vertical list.",
        ],
      },
      {
        question: "How do I share a camera with another user?",
        answer: [
          "Click the three-dot menu on the camera tile.",
          "Choose “Grant Access to Another User.”",
          "Enter the user's email/mobile.",
        ],
      },
    ],
     icon:MdOutlineSpaceDashboard,
  },
];
