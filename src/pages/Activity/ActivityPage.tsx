import { useState } from "react";
import { useActivity } from "@/hooks/useActivity";
import TaskCard from "@/components/activity/TaskCard";
import PostCard from "@/components/activity/PostCard";
import styles from "./ActivityPage.module.css";

type Tab = "tasks" | "posts" | "history";

export default function ActivityPage() {
    const [tab, setTab] = useState<Tab>("tasks");
    const { activeTasks, historyTasks, ownRequests, ownOffers, loading, error, refetch } =
        useActivity();

    const postCount = ownRequests.length + ownOffers.length;

    if (loading) return <p className={styles.state}>Loading...</p>;
    if (error) return <p className={styles.state}>Error: {error}</p>;

    return (
        <div className={styles.page}>
            {/* Tabs */}
            <div className={styles.tabBar}>
                <button
                    className={`${styles.tab} ${tab === "tasks" ? styles.tabActive : ""}`}
                    onClick={() => setTab("tasks")}
                >
                    Tasks
                    {activeTasks.length > 0 && (
                        <span className={styles.badge}>{activeTasks.length}</span>
                    )}
                </button>
                <button
                    className={`${styles.tab} ${tab === "posts" ? styles.tabActive : ""}`}
                    onClick={() => setTab("posts")}
                >
                    Posts
                    {postCount > 0 && <span className={styles.badge}>{postCount}</span>}
                </button>
                <button
                    className={`${styles.tab} ${tab === "history" ? styles.tabActive : ""}`}
                    onClick={() => setTab("history")}
                >
                    History
                </button>
            </div>

            {/* Content */}
            <div className={styles.feed}>
                {tab === "tasks" &&
                    (activeTasks.length === 0 ? (
                        <p className={styles.empty}>Browse the map to respond to requests or offers.</p>
                    ) : (
                        activeTasks.map((task) => (
                            <TaskCard key={task.id} task={task} onActionComplete={refetch} />
                        ))
                    ))}

                {tab === "posts" &&
                    (ownRequests.length === 0 && ownOffers.length === 0 ? (
                        <p className={styles.empty}>No pending posts.</p>
                    ) : (
                        <>
                            {ownRequests.map((r) => (
                                <PostCard
                                    key={r.id}
                                    type="request"
                                    post={r}
                                    onActionComplete={refetch}
                                />
                            ))}
                            {ownOffers.map((o) => (
                                <PostCard
                                    key={o.id}
                                    type="offer"
                                    post={o}
                                    onActionComplete={refetch}
                                />
                            ))}
                        </>
                    ))}

                {tab === "history" &&
                    (historyTasks.length === 0 ? (
                        <p className={styles.empty}>No past activity.</p>
                    ) : (
                        historyTasks.map((task) => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                onActionComplete={refetch}
                                readonly
                            />
                        ))
                    ))}
            </div>
        </div>
    );
}
