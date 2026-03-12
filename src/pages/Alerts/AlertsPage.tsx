import { useNotifications } from "@/hooks/useNotifications";
import { formatDateTime } from "@/utils/time";
import styles from "./AlertsPage.module.css";

const TYPE_ICONS: Record<string, string> = {
    task_created: "🤝",
    task_status_changed: "📋",
};

export default function AlertsPage() {
    const { notifications, loading, error, unreadCount, markAsRead, markAllAsRead } =
        useNotifications();

    if (loading) return <p className={styles.state}>Loading...</p>;
    if (error) return <p className={styles.state}>Error: {error}</p>;

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                {unreadCount > 0 && (
                    <button className={styles.markAllBtn} onClick={markAllAsRead}>
                        Mark all as read
                    </button>
                )}
            </div>

            {notifications.length === 0 ? (
                <p className={styles.empty}>No notifications yet.</p>
            ) : (
                <div className={styles.feed}>
                    {notifications.map((n) => (
                        <div
                            key={n.id}
                            className={`${styles.card} ${!n.is_read ? styles.unread : ""}`}
                            onClick={() => !n.is_read && markAsRead(n.id)}
                        >
                            <div className={styles.cardHeader}>
                                <span className={styles.icon}>{TYPE_ICONS[n.type] ?? "🔔"}</span>
                                <span className={styles.title}>{n.title}</span>
                                {!n.is_read && <span className={styles.dot} />}
                            </div>
                            <p className={styles.message}>{n.message}</p>
                            <span className={styles.time}>{formatDateTime(n.created_at)}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
