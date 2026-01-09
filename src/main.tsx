import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import Map from "./pages/Map/index.tsx";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Map />
    </StrictMode>,
)
