import type { Request, Offer } from "@/types/app";
import { useRequests } from "@/hooks/useRequests";
import { useOffers } from "@/hooks/useOffers";
import { CATEGORY_LABELS, URGENCY_LABELS, URGENCY_COLOURS } from "@/constants/labels";
import type { RequestUrgency } from "@/constants/enums";
import { useState } from "react";
import styles from "./ActivityCard.module.css";
import { formatDateTime } from "@/utils/time";

type Props =
    | { type: "request"; post: Request; onActionComplete: () => void }
    | { type: "offer"; post: Offer; onActionComplete: () => void };

export default function PostCard({ type, post, onActionComplete }: Props) {
    const { deleteRequest } = useRequests();
    const { deleteOffer } = useOffers();
    const [submitting, setSubmitting] = useState(false);

    const isRequest = type === "request";
    const accentColour = isRequest
        ? URGENCY_COLOURS[(post as Request).urgency_level as RequestUrgency]
        : "#3b82f6";

    const handleCancel = async () => {
        if (!window.confirm("Cancel this post? This cannot be undone.")) return;
        setSubmitting(true);
        if (isRequest) await deleteRequest(post.id);
        else await deleteOffer(post.id);
        onActionComplete();
        setSubmitting(false);
    };

    return (
        <div className={styles.card} style={{ borderLeftColor: accentColour }}>
            <div className={styles.header}>
                {isRequest && (
                    <span className={styles.tag} style={{ backgroundColor: accentColour }}>
                        {URGENCY_LABELS[(post as Request).urgency_level as RequestUrgency]}
                    </span>
                )}
                <span
                    className={styles.tag}
                    style={!isRequest ? { backgroundColor: accentColour } : {}}
                >
                    {CATEGORY_LABELS[post.category]}
                </span>
                <span className={styles.time}>{formatDateTime(post.created_at)}</span>
            </div>

            <p className={styles.title}>{post.title}</p>
            <p className={styles.waiting}>Waiting for a response...</p>

            <div className={styles.actions}>
                <button className={styles.cancelBtn} disabled={submitting} onClick={handleCancel}>
                    {submitting ? "Cancelling..." : "Cancel Post"}
                </button>
            </div>
        </div>
    );
}
