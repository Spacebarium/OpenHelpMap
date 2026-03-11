import { useEffect, useState } from "react";
import { useOffers } from "@/hooks/useOffers";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import type { OfferWithContact } from "@/types/app";
import { CATEGORY_LABELS } from "@/constants/labels";
import { getDistanceKm } from "@/utils/distance";
import styles from "./Detail.module.css";

interface Props {
    offerId: string;
    userLocation: [number, number] | null;
    onSuccess: () => void;
}

const OFFER_COLOUR = "#3b82f6";

export default function OfferDetail({ offerId, userLocation, onSuccess }: Props) {
    const [data, setData] = useState<OfferWithContact | null>(null);
    const [loading, setLoading] = useState(true);
    const { fetchOffer } = useOffers();
    const { respondToRequest, loading: submitting } = useTasks();
    const { user } = useAuth();

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            const result = await fetchOffer(offerId);
            setData(result);
            setLoading(false);
        };
        load();
    }, [offerId]);

    if (loading) return <p className={styles.state}>Loading...</p>;
    if (!data) return <p className={styles.state}>Could not load offer.</p>;

    const [lng, lat] = data.location.coordinates;
    const distanceKm = userLocation
        ? getDistanceKm(userLocation[0], userLocation[1], lat, lng)
        : null;

    const isOwnPost = user?.id === data.user_id;

    return (
        <div className={styles.container}>
            {/* Tags */}
            <div className={styles.tags}>
                <span className={styles.tag} style={{ backgroundColor: OFFER_COLOUR }}>
                    {CATEGORY_LABELS[data.category]}
                </span>
                <span className={styles.tag}>
                    {data.is_pickup_allowed ? "Pickup" : "Delivery Only"}
                </span>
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
                <p className={styles.ownPost}>This is your offer.</p>
            ) : (
                <button
                    className={styles.actionBtn}
                    style={{ backgroundColor: OFFER_COLOUR }}
                    onClick={async () => {
                        const result = await respondToRequest(data.id);
                        if (result.success) onSuccess();
                    }}
                >
                    {submitting ? "Claiming..." : "Claiming Offer"}
                </button>
            )}
        </div>
    );
}
