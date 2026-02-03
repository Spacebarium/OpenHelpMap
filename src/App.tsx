import { BrowserRouter, Routes, Route } from "react-router-dom";

// Layouts
// import AppLayout from "./layouts/AppLayout";
// import AuthLayout from "./layouts/AuthLayout";

// Components
import ProtectedRoute from "./components/ProtectedRoute"; // The Bouncer

// Pages (Ensure these exist or use placeholders)
// import Login from "./pages/Login";
import Register from "./pages/Register/Register";
// import MapPage from "./pages/Map/MapPage"; // The default "Home"
// import ProfilePage from "./pages/Profile/ProfilePage";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* --- PUBLIC ZONE (Login/Register) --- */}
                {/* <Route element={<AuthLayout />}> */}
                {/* <Route path="/login" element={<Login />} /> */}
                <Route path="/register" element={<Register />} />
                {/* </Route> */}

                {/* --- PRIVATE ZONE (The App) --- */}
                {/* 1. Check if Logged In */}
                <Route element={<ProtectedRoute />}>
                    {/* 2. Apply the "Mobile Simulator" Shell */}
                    {/* <Route element={<AppLayout />}> */}

                    {/* 3. Render the Page */}
                    {/* <Route path="/" element={<MapPage />} />  Default Home */}
                    {/* <Route path="/profile" element={<ProfilePage />} /> */}
                    {/* <Route path="/create" element={<CreatePage />} /> */}

                    {/* </Route> */}
                </Route>

                {/* --- 404 CATCH-ALL --- */}
                <Route path="*" element={<div>404: Page Not Found</div>} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
