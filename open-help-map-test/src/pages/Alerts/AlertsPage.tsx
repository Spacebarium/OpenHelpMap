import { Info, X } from "lucide-react";
import styles from "./Alerts.module.css";

const AlertsPage = () => {
  return (
    <div className={styles.alertsWrapper}>
      {/* Header Section */}
      <div className={styles.header}>
        <h2 className={styles.headerTitle}>Alerts</h2>
      </div>

      {/* Content Section */}
      <div className={styles.content}>
        {/* Urgent Alert Card */}
        <div className={styles.alertCard}>
          <div className={styles.cardHeader}>
            <div className={styles.titleGroup}>
              <Info size={20} className={styles.infoIcon} />
              <div>
                <h3 className={styles.cardTitle}>Urgent smart match: Medical supplies</h3>
                <p className={styles.cardSubtitle}>Need bandages urgently</p>
              </div>
            </div>
            <X size={20} className={styles.closeIcon} />
          </div>
          <div className={styles.buttonGroup}>
            <button className={styles.acceptBtn}>Accept</button>
            <button className={styles.declineBtn}>Decline</button>
          </div>
        </div>

        {/* Status Alert Card */}
        <div className={styles.alertCard}>
          <div className={styles.cardHeader}>
            <div className={styles.titleGroup}>
              <Info size={20} className={styles.infoIcon} />
              <div>
                <h3 className={styles.cardTitle}>Your Request of Help</h3>
                <p className={styles.cardSubtitle}>Chan was accept your request.</p>
              </div>
            </div>
            <X size={20} className={styles.closeIcon} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;