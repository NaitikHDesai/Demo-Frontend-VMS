export const validateEnv = () => {
  const required = [
    "REACT_APP_SECRET_KEY",
    "REACT_APP_IV",
    "REACT_APP_BASE_URL",
    "REACT_APP_SOCKET_URL",
    "REACT_APP_GOOGLE_CLIENT_ID",
    "REACT_APP_DECRYPT_KEY",
    "REACT_APP_ENCRYPT_KEY"
  ];

  const missing = required.filter(
    (key) => !process.env[key] || process.env[key].trim() === ""
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
};
