export const features = [
  {
    icon: "/images/VideoSummarize.png",
    title: "Camera Alerts",
    description: "Generate quick summaries from your recordings.",
    tasks: [
      "give me list of face detection alerts of camera <Camera Name> in last 1 hour?",
      "list out human detection alerts till now on camera <Camera Name>",
    ],
    note: "Please replace the actual camera name in place of <Camera Name> in all commands.",
  },
  {
    icon: "/images/ActionDetection.png",
    title: "Camera Setting",
    description: "Detect unusual activity and track persons.",
    tasks: [
      "what is the brightness on camera <Camera Name>",
      "set brightness 60 on camera <Camera Name>",
      "enable human detection on my camera <Camera Name>",
    ],
    note: " Please replace the actual camera name in place of <Camera Name> in all commands.",
  },
  {
    icon: "/images/humanDetection.png",
    title: "Camera Health",
    description: "Get alerts based on custom conditions.",
    tasks: ["what is the cpu usage on camera <Camera Name>"],
    note: " Please replace the actual camera name in place of <Camera Name> in all commands.",
  },
  {
    icon: "/images/humanDetection.png",
    title: "Face recognition",
    description: "Get alerts based on custom conditions.",
    tasks: [
      "List <person> appear between 10:00 and 12:00 today",
      "Where was the last seen <Person> yesterday",
      "How many times did <Person> appear today",
      "Where was <Person> last seen?",
      "how many people are enrolled  for fr",
      "List all enrolled person for fr",
    ],
    note: " Please replace the actual Person name in place of <Person> in all commands.",
  },

  {
    icon: "/images/AiAnalytics.png",
    title: "AI Cloud Analytics",
    description: "Run advanced analytics like PPE kit or crowd detection.",
    tasks: [
      "number of no helmet between 5:00:00 and 8:00:00 today?",
      "which camera had no helmet most recently?",
      "camera-wise summary of no safety vest yesterday",
      "list all cameras with their cloud ai",
      "which cloud ai are active on <Camera Name>?",
      "how many cameras have any cloud ai active?",
    ],
    note: " Please replace the actual camera name in place of <Camera Name> in all commands.",
  },
];
