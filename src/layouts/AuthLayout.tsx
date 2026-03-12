import { Outlet } from "react-router-dom";
import styles from "./AuthLayout.module.css";
import logoImg from "../assets/logo.png";

const AuthLayout = () => {
    return (
        <div className={styles.authContainer}>
            <div className={styles.contentWrapper}>
                <img src={logoImg} alt="OpenHelpMap Logo" className={styles.logoImage} />
                <Outlet />
            </div>
        </div>
    );
};

export default AuthLayout;
