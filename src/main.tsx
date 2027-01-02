
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import PublicBusiness from "./PublicBusiness";
import PublicHome from "./PublicHome";
import OwnerAdmin from "./OwnerAdmin";
import "./index.css";

const path = window.location.pathname;

const isOwnerPage = path === "/owner";

const isPublicBusinessPage =
  path === "/barber-house" ||
  path.startsWith("/business-") ||
  path.startsWith("/b/");

const isAccountPage =
  path === "/login" ||
  path === "/register" ||
  path === "/dashboard";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isOwnerPage ? (
      <OwnerAdmin />
    ) : isPublicBusinessPage ? (
      <PublicBusiness />
    ) : isAccountPage ? (
      <App />
    ) : (
      <PublicHome />
    )}
  </React.StrictMode>
);
