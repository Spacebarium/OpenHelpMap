import { Edit2, ChevronRight, User, Bell, Shield, Globe, LogOut } from "lucide-react";
import styles from "./Profile.module.css";

const ProfilePage = () => {
  return (
    <div className={styles.profileWrapper}>
      {/* Blue Header Section */}
      <div className={styles.header}>
        <h2 className={styles.headerTitle}>Profile</h2>
      </div>

      {/* Avatar Section */}
      <div className={styles.avatarSection}>
        <div className={styles.avatarContainer}>
          <div className={styles.placeholderAvatar}>
            <User size={60} color="#fff" />
          </div>
          <button className={styles.editIconBtn}>
            <Edit2 size={14} color="#fff" />
          </button>
        </div>
        <h1 className={styles.userName}>Ali Abudulah Hasim</h1>
      </div>

      {/* Action Buttons & Settings */}
      <div className={styles.menuContainer}>
        <button className={styles.mainActionBtn}>
          <div className={styles.btnLeft}>
            <div className={styles.iconBox}>
              <User size={20} color="#317773" />
            </div>
            <span>Edit Profile</span>
          </div>
          <ChevronRight size={20} />
        </button>

        <h3 className={styles.sectionTitle}>Settings</h3>
        
        <div className={styles.settingsGroup}>
          <button className={styles.menuItem}>
            <div className={styles.btnLeft}>
              <div className={styles.iconBox}>
                <Bell size={20} color="#317773" />
              </div>
              <span>Notifications</span>
            </div>
            <ChevronRight size={20} />
          </button>

          <button className={styles.menuItem}>
            <div className={styles.btnLeft}>
              <div className={styles.iconBox}>
                <Shield size={20} color="#317773" />
              </div>
              <span>Privacy & Security</span>
            </div>
            <ChevronRight size={20} />
          </button>

          <button className={styles.menuItem}>
            <div className={styles.btnLeft}>
              <div className={styles.iconBox}>
                <Globe size={20} color="#317773" />
              </div>
              <span>Language</span>
            </div>
            <ChevronRight size={20} />
          </button>
        </div>

        <button className={styles.logoutBtn}>
          <LogOut size={24} color="#000" className={styles.logoutIcon} />
          <span className={styles.logoutText}>Log Out</span>
        </button>

      </div>
    </div>
  );
};

export default ProfilePage;