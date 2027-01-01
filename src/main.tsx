import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import PublicBusiness from "./PublicBusiness";
import "./index.css";

const isPublicPage = window.location.pathname === "/barber-house";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isPublicPage ? <PublicBusiness /> : <App />}
  </React.StrictMode>
);
