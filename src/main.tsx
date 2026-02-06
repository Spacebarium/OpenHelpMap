import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Import your pages
import Login from "./pages/Map/Login";
import Map from "./pages/Map/index.tsx";
import Register from "./pages/Map/Register";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* This is your home page (The Map) */}
        <Route path="/" element={<Map />} />
        
        {/* This is your new registration page */}
        <Route path="/register" element={<Register />} />
      
        {/* This is your login page */}
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);