import { useState } from "react";
import { ChevronRight, Trash2 } from "lucide-react";
import styles from "./Activity.module.css";

const ActivityPage = () => {
  const [activeTab, setActiveTab] = useState("Tasks");

  return (
    <div className={styles.activityWrapper}>
      {/* Header Section */}
      <div className={styles.header}>
        <h2 className={styles.headerTitle}>Activity</h2>
      </div>
      
      {/* Tabs Section */}
      <div className={styles.tabContainer}>
        <button 
          className={`${styles.tab} ${activeTab === "Tasks" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("Tasks")}
        >
          Tasks
        </button>
        <button 
          className={`${styles.tab} ${activeTab === "Offers" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("Offers")}
        >
          Offers
        </button>
      </div>

      {/* Content Section */}
      {/* The backend can do here for the content */}
      <div className={styles.content}>
        {activeTab === "Tasks" ? (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={`${styles.badge} ${styles.pending}`}>Pending Pickup</span>
              <span className={`${styles.badge} ${styles.food}`}>Food</span>
              <span className={`${styles.badge} ${styles.delivery}`}>Delivery</span>
            </div>
            
            <div className={styles.cardBody}>
              <div className={styles.infoRow}>
                <h3 className={styles.itemTitle}>20pax Prepacked Fried Rice</h3>
                  <ChevronRight className={styles.chevron} size={20} />
              </div>
                <p className={styles.locationText}>
                  Restoran Ali <span className={styles.arrow}>➔</span> Seksyen 13 Shelter
                </p>
              </div>

              <div className={styles.cardFooter}>
                10m ago · Ali
              </div>
          </div>
        ) : (
          <div className={`${styles.card} ${styles.offerCard}`}>
            <div className={styles.cardHeader}>
              <span className={`${styles.badge} ${styles.live}`}>Live</span>
              <span className={`${styles.badge} ${styles.food}`}>Food</span>
              <span className={`${styles.badge} ${styles.delivery}`}>Delivery</span>
              <span className={`${styles.badge} ${styles.halal}`}>Halal</span>
            </div>
            
            <div className={styles.cardBody}>
              <div className={styles.infoRow}>
                <h3 className={styles.itemTitle}>20pax Prepacked Fried Rice</h3>
                <Trash2 className={styles.trashIcon} size={20} />
              </div>
            </div>

            <div className={styles.cardFooter}>
              Just now · Expiry: Today at 6PM
            </div>
          </div>
        )}
        </div>
    </div>
  );
};

export default ActivityPage;