import React from "react";

export default function NoInternetPage() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        width: "100vw",
        textAlign: "center",
        backgroundColor: "#fff",
        padding: "1rem", // adds space on mobile
        boxSizing: "border-box",
      }}
    >
      <h1
        style={{
          fontSize: "2rem",
          marginBottom: "0.75rem",
          color: "#111",
          fontWeight: "700",
        }}
      >
        Whoops :(
      </h1>
      <p
        style={{
          maxWidth: "90%",
          fontSize: "1rem",
          color: "#333",
          lineHeight: "1.5",
        }}
      >
        Your Internet Connection Is Down. Please Fix It And Then You Can Continue Using.
      </p>
    </div>
  );
}
