import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

// Match the previous screen while the account loads.
document.documentElement.dataset.theme =
  localStorage.getItem("bugtrack.lastTheme") || "system";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
