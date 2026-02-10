import { NavLink } from "react-router-dom";
import { Map, ClipboardList, CirclePlus, Bell, User } from "lucide-react";
import styles from "./Navbar.module.css";

const Navbar = () => {
    return (
        <nav className={styles.bottomNav}>
            <NavLink
                to="/map"
                className={({ isActive }) =>
                    isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
                }
            >
                <Map size={24} />
                <span>Map</span>
            </NavLink>

            <NavLink
                to="/activity"
                className={({ isActive }) =>
                    isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
                }
            >
                <ClipboardList size={24} />
                <span>Activity</span>
            </NavLink>

            <NavLink
                to="/creeate/request"
                className={({ isActive }) =>
                    isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
                }
            >
                <CirclePlus size={24} />
                <span>Create Test</span>
            </NavLink>

            <NavLink
                to="/alerts"
                className={({ isActive }) =>
                    isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
                }
            >
                <Bell size={24} />
                <span>Alerts</span>
            </NavLink>

            <NavLink
                to="/profile"
                className={({ isActive }) =>
                    isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
                }
            >
                <User size={24} />
                <span>Profile</span>
            </NavLink>
        </nav>
    );
};

export default Navbar;
