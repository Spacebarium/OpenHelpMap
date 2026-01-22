import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Map from "./pages/MapHome/index.tsx";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Map />
    </StrictMode>,
);

console.log("Current Database URL:", import.meta.env.VITE_SUPABASE_URL);
