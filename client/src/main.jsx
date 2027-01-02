import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HeroUIProvider } from "@heroui/react";
import { Toaster } from "react-hot-toast";
import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HeroUIProvider>
      <BrowserRouter><App /></BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
    </HeroUIProvider>
  </React.StrictMode>
);
