import { Outlet } from 'react-router-dom';
import styles from './AppLayout.module.css';
import { Map, ClipboardList, CirclePlus, Bell, User } from 'lucide-react'; // Icons for the bottom nav

const AppLayout = () => {
  return (
    <div className={styles.appContainer}>
      {/* 1. Main Content Area (Dynamic) */}
      <main className={styles.mainContent}>
        <Outlet />
      </main>

      {/* 2. Bottom Navigation Bar */}
      <nav className={styles.bottomNav}>
        <div className={styles.navItem}>
          <Map size={24} />
          <span>Map</span>
        </div>
        <div className={styles.navItem}>
          <ClipboardList size={24} />
          <span>Activity</span>
        </div>
        <div className={styles.navItem}>
          <CirclePlus size={24} />
          <span>Give Aid</span>
        </div>
        <div className={styles.navItem}>
          <Bell size={24} />
          <span>Alerts</span>
        </div>
        <div className={styles.navItem}>
          <User size={24} />
          <span>Profile</span>
        </div>
      </nav>
    </div>
  );
};

export default AppLayout;