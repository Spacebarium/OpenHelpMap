import { useState } from "react";
import type { ActivityTask } from "@/types/app";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import { CATEGORY_LABELS, URGENCY_LABELS, URGENCY_COLOURS } from "@/constants/labels";
import type { RequestUrgency } from "@/constants/enums";
import styles from "./ActivityCard.module.css";
import { formatDateTime } from "@/utils/time";

interface Props {
    task: ActivityTask;
    onActionComplete: () => void;
    readonly?: boolean;
}

export default function TaskCard({
    task,
    task: { request, offer },
    onActionComplete,
    readonly,
}: Props) {
    const { user } = useAuth();
    const { markRequestDone, markOfferDone, loading } = useTasks();
    const [submitting, setSubmitting] = useState(false);

    const isResponder = task.responder_id === user?.id;
    const post = request ?? offer;
    if (!post) return null;

    const isRequest = request !== null;

    // The "other party" depends on your role
    const otherParty = isResponder ? post.profiles : task.responder;

    const accentColour = isRequest
        ? URGENCY_COLOURS[request!.urgency_level as RequestUrgency]
        : "#3b82f6";

    const handleNavigate = (provider: "google" | "waze") => {
        const [lng, lat] = post.location.coordinates;
        const url =
            provider === "google"
                ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
                : `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
        window.open(url, "_blank");
    };

    const handleMarkDone = async () => {
        const msg = isRequest ? "Mark this request as complete?" : "Mark this offer as collected?";
        if (!window.confirm(msg)) return;
        
        setSubmitting(true);
        const result = isRequest
            ? await markRequestDone(request!.id)
            : await markOfferDone(offer!.id);
        if (result.success) onActionComplete();
        setSubmitting(false);
    };

    return (
        <div className={styles.card} style={{ borderLeftColor: accentColour }}>
            {/* Header */}
            <div className={styles.header}>
                <span className={styles.tag} style={{ backgroundColor: accentColour }}>
                    {isRequest ? URGENCY_LABELS[request!.urgency_level as RequestUrgency] : "Offer"}
                </span>
                <span className={styles.tag}>{CATEGORY_LABELS[post.category]}</span>
                <span className={styles.time}>
                    {readonly
                        ? `${isRequest ? "Responded" : "Collected"} ${formatDateTime(task.completed_at!)}`
                        : formatDateTime(task.created_at)}
                </span>
            </div>

            <p className={styles.title}>{post.title}</p>

            {/* Contact */}
            <div className={styles.contact}>
                <span className={styles.contactLabel}>
                    {isResponder ? (isRequest ? "Request Owner" : "Offer Owner") : "Responder"}
                </span>
                <span className={styles.contactName}>{otherParty?.full_name ?? "Unknown"}</span>
                {!readonly && otherParty?.phone_number && (
                    <a className={styles.phone} href={`tel:${otherParty.phone_number}`}>
                        {otherParty.phone_number}
                    </a>
                )}
            </div>

            {/* Actions */}
            {!readonly && (
                <div className={styles.actions}>
                    {isResponder && (
                        <>
                            <button
                                className={styles.navBtn}
                                onClick={() => handleNavigate("google")}
                            >
                                Google Maps
                            </button>
                            <button
                                className={styles.navBtn}
                                onClick={() => handleNavigate("waze")}
                            >
                                Waze
                            </button>
                        </>
                    )}
                    <button
                        className={styles.doneBtn}
                        style={{ backgroundColor: accentColour }}
                        disabled={submitting || loading}
                        onClick={handleMarkDone}
                    >
                        {submitting ? "Marking..." : isRequest ? "Mark Complete" : "Mark Collected"}
                    </button>
                </div>
            )}
        </div>
    );
}
