import { useEffect, useState } from "react";
import { useRequests } from "@/hooks/useRequests";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import type { RequestWithContact } from "@/types/app";
import type { RequestUrgency } from "@/constants/enums";
import { CATEGORY_LABELS, URGENCY_COLOURS, URGENCY_LABELS } from "@/constants/labels";
import { getDistanceKm } from "@/utils/distance";
import styles from "./Detail.module.css";

interface Props {
    requestId: string;
    userLocation: [number, number] | null;
    onSuccess: () => void;
}

export default function RequestDetail({ requestId, userLocation, onSuccess }: Props) {
    const [data, setData] = useState<RequestWithContact | null>(null);
    const [loading, setLoading] = useState(true);
    const { fetchRequest } = useRequests();
    const { respondToRequest, loading: submitting } = useTasks();
    const { user } = useAuth();

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            const result = await fetchRequest(requestId);
            setData(result);
            setLoading(false);
        };
        load();
    }, [requestId]);

    if (loading) return <p className={styles.state}>Loading...</p>;
    if (!data) return <p className={styles.state}>Could not load request.</p>;

    const [lng, lat] = data.location.coordinates;
    const distanceKm = userLocation
        ? getDistanceKm(userLocation[0], userLocation[1], lat, lng)
        : null;

    const urgencyColour = URGENCY_COLOURS[data.urgency_level as RequestUrgency];
    const isOwnPost = user?.id === data.user_id;

    return (
        <div className={styles.container}>
            {/* Tags */}
            <div className={styles.tags}>
                <span className={styles.tag} style={{ backgroundColor: urgencyColour }}>
                    {URGENCY_LABELS[data.urgency_level as RequestUrgency]}
                </span>
                <span className={styles.tag}>{CATEGORY_LABELS[data.category]}</span>
            </div>

            {/* Title */}
            <h2 className={styles.title}>{data.title}</h2>

            {/* Meta */}
            <div className={styles.meta}>
                {distanceKm !== null && <span>{distanceKm.toFixed(1)}km away</span>}
                <span>Posted by {data.profiles?.full_name ?? "Unknown"}</span>
            </div>

            {/* Description */}
            <p className={styles.description}>{data.description}</p>

            {/* Action */}
            {isOwnPost ? (
                <p className={styles.ownPost}>This is your request.</p>
            ) : (
                <button
                    className={styles.actionBtn}
                    style={{ backgroundColor: "#EF4444" }}
                    onClick={async () => {
                        const result = await respondToRequest(data.id);
                        if (result.success) onSuccess();
                    }}
                >
                    {submitting ? "Responding..." : "Respond to Request"}
                </button>
            )}
        </div>
    );
}
