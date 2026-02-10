import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute() {
    const { user, loading } = useAuth();

<<<<<<< HEAD
=======
    // TEMPORARY BYPASS FOR TESTING PURPOSES
    const BYPASS_AUTH = true;
    if (BYPASS_AUTH) {
        console.warn("⚠️ AUTH BYPASS ENABLED: Showing protected content without login.");
        return <Outlet />;
    }

>>>>>>> feat/auth-and-layouts
    if (loading) {
        return <div style={{ padding: "20px" }}>Loading session...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
