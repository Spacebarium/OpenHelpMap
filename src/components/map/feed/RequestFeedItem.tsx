import type { Request } from "@/types/app";
import { CATEGORY_LABELS, URGENCY_COLOURS, URGENCY_LABELS } from "@/constants/labels";
import styles from "./FeedItem.module.css";
import type { RequestUrgency } from "@/constants/enums";
import { formatDateTime } from "@/utils/time";

interface Props {
    data: Request;
    distanceKm: number | null;
    onSelect: (request: Request) => void;
}

export default function RequestFeedItem({ data, distanceKm, onSelect }: Props) {
    const borderColour = URGENCY_COLOURS[data.urgency_level as RequestUrgency];
    const timeAgo = formatDateTime(data.created_at);

    return (
        <div
            className={styles.card}
            style={{ borderLeftColor: borderColour }}
            onClick={() => onSelect(data)}
        >
            <div className={styles.tags}>
                <span className={styles.tag} style={{ backgroundColor: borderColour }}>
                    {URGENCY_LABELS[data.urgency_level as RequestUrgency]}
                </span>
                <span className={styles.tag}>{CATEGORY_LABELS[data.category]}</span>
            </div>

            <div className={styles.row}>
                <span className={styles.title}>{data.title}</span>
                <span className={styles.chevron}>›</span>
            </div>

            <div className={styles.meta}>
                {distanceKm !== null && <span>{distanceKm.toFixed(1)}km</span>}
                <span>
                    {timeAgo} · {data.profiles?.full_name ?? "Unknown"}
                </span>
            </div>
        </div>
    );
}
