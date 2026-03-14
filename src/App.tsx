import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AppLayout from "./layouts/AppLayout";
import AuthLayout from "./layouts/AuthLayout";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import MapPage from "./pages/Map/MapPage";
import AlertsPage from "./pages/Alerts/AlertsPage";
import ProfilePage from "./pages/Profile/ProfilePage";
import ActivityPage from "./pages/Activity/ActivityPage";
import EditProfilePage from "./pages/Profile/EditProfilePage";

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
                        <Route path="/" element={<MapPage />} />
                        <Route path="/activity" element={<ActivityPage />} />
                        <Route path="/alerts" element={<AlertsPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/edit-profile" element={<EditProfilePage />} />
                    </Route>
                </Route>

                {/* --- 3. FALLBACK (404) --- */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
