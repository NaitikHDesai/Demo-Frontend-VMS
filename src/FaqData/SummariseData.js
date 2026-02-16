export const features = [
  {
    icon: "/images/VideoSummarize.png",
    title: "Summarization",
    description: "Generate quick summaries from your recordings.",
    tasks: [
      "Give me summary of camera name <Camera Name> last 15 minutes",
      "Give me summary of camera name <Camera Name> and <Camera Name>",
    ],
  },
  {
    icon: "/images/ActionDetection.png",
    title: "Surveillance & Security",
    description: "Detect unusual activity and track persons.",
    tasks: [
      "Is there anything unusual happened in last 30 minutes",
      "How many persons were found at camera name <Camera Name>",
      "Describe the person’s activity",
    ],
  },
  {
    icon: "/images/humanDetection.png",
    title: "Scheduled Notifications",
    description: "Get alerts based on custom conditions.",
    tasks: [
      "Notify me for if any person seems suspicious at camera name <Camera Name> for the next 2 hours",
      "Notify me for if any person wearing black or dark outfit at camera name <Camera Name> for the next 2 hours",
      "Notify me for if anything unusual or concerning happen at camera name <Camera Name> for the next 2 hours",
    ],
  },
  {
    icon: "/images/ObjectDetection.png",
    title: "System Settings Control",
    description: "Monitor and control camera settings remotely.",
    tasks: [
      "What is brightness level of camera name <Camera Name>",
      "Is smart mode enabled on my camera name <Camera Name>",
      "Is human detection enabled on my camera name <Camera Name>",
      "Is face detection enabled on my camera name <Camera Name>",
      "Set brightness level 50 on camera name <Camera Name>",
      "Enable human detection on my camera name <Camera Name>",
      "Enable line crossing detection on my camera name <Camera Name>",
    ],
  },
  {
    icon: "/images/HealthMonitoring.png",
    title: "Camera Health",
    description: "Check camera performance and diagnostics.",
    tasks: [
      "What is the usage of CPU on camera name <Camera Name> in last 1 hour",
      "Give me overall health report for camera name <Camera Name>",
      "What is the temperature of camera name <Camera Name> in last 1 hour",
    ],
  },
  {
    icon: "/images/AiAnalytics.png",
    title: "AI Cloud Analytics",
    description: "Run advanced analytics like PPE kit or crowd detection.",
    tasks: [
      "Run PPE kit detection on camera name <Camera Name>",
      "Run crowd count on camera name <Camera Name> ",
      "Run arcis80 on camera name <Camera Name>",
      "how many no-safety vest today?",
    ],
  },
];
