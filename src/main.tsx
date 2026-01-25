import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
// import "./index.css";
import { AuthProvider } from "./contexts/AuthProvider.tsx";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Could not find root element. Check index.html");
}

ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <AuthProvider>
            <App />
        </AuthProvider>
    </React.StrictMode>,
);
