import type { Offer } from "@/types/app";
import { CATEGORY_LABELS } from "@/constants/labels";
import styles from "./FeedItem.module.css";
import { formatDateTime } from "@/utils/time";

interface Props {
    data: Offer;
    distanceKm: number | null;
    onSelect: (offer: Offer) => void;
}

const OFFER_BORDER_COLOUR = "#3b82f6";

export default function OfferFeedItem({ data, distanceKm, onSelect }: Props) {
    const timeAgo = formatDateTime(data.created_at);

    return (
        <div
            className={styles.card}
            style={{ borderLeftColor: OFFER_BORDER_COLOUR }}
            onClick={() => onSelect(data)}
        >
            <div className={styles.tags}>
                <span className={styles.tag} style={{ backgroundColor: OFFER_BORDER_COLOUR }}>
                    {CATEGORY_LABELS[data.category]}
                </span>
                <span className={styles.tag}>
                    {data.is_pickup_allowed ? "Pickup" : "Delivery Only"}
                </span>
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
