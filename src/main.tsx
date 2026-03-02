import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import AuthLayout from "./layouts/AuthLayout"
import AppLayout from "./layouts/AppLayout";
import Login from "./pages/Login/login";
import Register from "./pages/Register/register";
import MapPage from "./pages/Map/map";
import ActivityPage from "./pages/Activity/Activity";
import CreateRequestPage from "./pages/CreateRequest/CreateRequest";
import AlertsPage from "./pages/Alerts/Alerts";
import ProfilePage from "./pages/Profile/Profile";
import styles from "./pages/main.module.css"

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
        </Route>

        {/* After login, UI for the user will see */}
        <Route path="/app" element={<AppLayout />}>
          <Route index element={
            <div className={styles.mainWrapper}>
               {/* Header Section  */}
              <div className={styles.header}>
                <h2 className={styles.headerTitle}>Main</h2>
              </div>
              {/* Content */}


            </div>} 
          />
          <Route path="map" element={<MapPage/>}/>
          <Route path="activity" element={<ActivityPage />} />
          <Route path="create-request" element={<CreateRequestPage/>}/>
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
)