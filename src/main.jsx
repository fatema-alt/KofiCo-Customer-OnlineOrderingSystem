import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "react-hot-toast";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <CartProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#1a1208",
              color: "#fff",
              border: "1px solid rgba(217, 168, 92, 0.3)",
              borderRadius: "12px",
              fontSize: "14px",
              fontFamily: "Inter, sans-serif",
            },
            success: {
              iconTheme: { primary: "#d9a85c", secondary: "#1a1208" },
            },
            error: {
              iconTheme: { primary: "#ef4444", secondary: "#1a1208" },
            },
          }}
        />
      </CartProvider>
    </AuthProvider>
  </BrowserRouter>
);