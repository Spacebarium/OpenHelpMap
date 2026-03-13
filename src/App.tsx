import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// --- LAYOUTS ---
import AppLayout from "./layouts/AppLayout";
import AuthLayout from "./layouts/AuthLayout";

// --- COMPONENTS ---
import ProtectedRoute from "./components/ProtectedRoute";

// --- PAGES ---
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import MapPage from "./pages/Map/MapPage";
import AlertsPage from "./pages/Alerts/AlertsPage";
import ProfilePage from "./pages/Profile/ProfilePage";
import ActivityPage from "./pages/Activity/ActivityPage";
import CreateRequestPage from "./pages/CreateRequest/CreateRequest";
import EditProfile from "./pages/Profile/editProfile";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* --- 1. PUBLIC ROUTES (Login / Register) --- */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Route>

                {/* --- 2. PRIVATE ROUTES (The Actual App) --- */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                        {/* The "Home" Page */}
                        <Route path="/" element={<MapPage />} />
                        <Route path="/activity" element={<ActivityPage />} />

                        {/* The "Action" Pages */}
                        <Route path="/create-request" element={<CreateRequestPage/>} />
                        <Route path="/alerts" element={<AlertsPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/edit-profile" element={<EditProfile/>} />
                    </Route>
                </Route>

                {/* --- 3. FALLBACK (404) --- */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
