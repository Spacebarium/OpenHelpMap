import { Outlet } from "react-router-dom";
import styles from "./AuthLayout.module.css";
import logoImg from "../assets/logo.png";

const AuthLayout = () => {
    return (
        <div className={styles.authContainer}>
            {/* Main background picture */}
            <div className={styles.contentWrapper}>
                <img src={logoImg} alt="OpenHelpMap Logo" className={styles.logoImage} />
                <Outlet /> {/* The Outlet is where your Login/Sign-up forms will appear */}
            </div>
        </div>
    );
};

export default AuthLayout;
