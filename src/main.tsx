import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import PublicBusiness from "./PublicBusiness";
import "./index.css";

const path = window.location.pathname;

const isPublicBusinessPage =
  path === "/barber-house" ||
  path.startsWith("/business-") ||
  path.startsWith("/b/");

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isPublicBusinessPage ? <PublicBusiness /> : <App />}
  </React.StrictMode>
);
