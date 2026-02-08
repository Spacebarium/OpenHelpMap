import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import AuthLayout from "./layouts/AuthLayout"
import AppLayout from "./layouts/AppLayout";
import Login from "./pages/Login/login";
import Register from "./pages/Register/register";
import RoleSelect from "./pages/roleSelect/roleSelect";
import MapPage from "./pages/Map/map";
import ActivityPage from "./pages/Activity/Activity";
import GiveAidPage from "./pages/GiveAid/GIveAid";
import AlertsPage from "./pages/Alerts/Alerts";
import ProfilePage from "./pages/Profile/Profile";

const LandingPage = () => (
  <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '10px' }}>
    <Link to="/login" style={{ color: 'black', textDecoration: 'underline' }}>Login click here</Link>
    <Link to="/app" style={{ color: 'blue', textDecoration: 'underline' }}>AppLayout (Preview Layout)</Link>
  </div>
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
  
        {/* Login UI*/}
        <Route path="/" element={<AuthLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="role-select" element={<RoleSelect />} />
        </Route>

        {/* After login, UI for the user will see */}
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<div>Once User login will saw this u</div>} />
          <Route path="map" element={<MapPage/>}/>
          <Route path="activity" element={<ActivityPage />} />
          <Route path="give-aid" element={<GiveAidPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
)