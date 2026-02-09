import { Outlet } from "react-router-dom";
import styles from "./AppLayout.module.css";
import Navbar from "../components/layout/Navbar";

const AppLayout = () => {
    return (
        <div className={styles.appContainer}>
            <main className={styles.mainContent}>
                <Outlet />
            </main>
            <Navbar /> {/* Use the separated component here */}
        </div>
    );
};

export default AppLayout;
