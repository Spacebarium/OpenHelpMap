import { BrowserRouter, Routes, Route } from "react-router-dom";

// import Login from "./pages/Login/Login"; 
import Register from "./pages/Register/Register"; 

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- Public Routes --- */}
        {/* <Route path="/login" element={<Login />} /> */}
        <Route path="/register" element={<Register />} />

        {/* --- Dashboard (Placeholder for now) --- */}
        <Route path="/" element={
            <div style={{ padding: '2rem' }}>
                <h1>Dashboard Placeholder</h1>
                <p>Welcome to the crisis relief app.</p>
            </div>
        } />

        {/* --- 404 Catch-All (Fixes the "White Screen" confusion) --- */}
        <Route path="*" element={
            <div style={{ padding: '2rem', color: 'red' }}>
                <h1>404: Page Not Found</h1>
                <p>No route exists for this URL.</p>
            </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;