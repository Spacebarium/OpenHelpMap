import "./index.css";
import React from "react";
import ReactDOM from "react-dom/client";
import MapPage from "./pages/MapPage";
import "leaflet/dist/leaflet.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MapPage />
  </React.StrictMode>
);

