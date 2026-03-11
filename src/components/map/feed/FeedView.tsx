import type { Request, Offer } from "@/types/app";
import { REQUEST_STATUS } from "@/constants/enums";
import { getDistanceKm } from "@/utils/distance";
import RequestFeedItem from "./RequestFeedItem";
import OfferFeedItem from "./OfferFeedItem";
import styles from "./FeedView.module.css";

interface Props {
    requests: Request[];
    offers: Offer[];
    userLocation: [number, number] | null;
    activeTab: "requests" | "offers";
    onSelectRequest: (request: Request) => void;
    onSelectOffer: (offer: Offer) => void;
    onTabChange: (tab: "requests" | "offers") => void;
}

const URGENCY_RANK: Record<string, number> = {
    high: 0,
    medium: 1,
    low: 2,
};

const MAX_DISTANCE_KM = 10;

export default function FeedView({
    requests,
    offers,
    userLocation,
    activeTab,
    onSelectRequest,
    onSelectOffer,
    onTabChange,
}: Props) {
    const getDistance = (coordinates: [number, number]): number | null => {
        if (!userLocation) return null;
        const [lng, lat] = coordinates;
        return getDistanceKm(userLocation[0], userLocation[1], lat, lng);
    };

    const sortedRequests = [...requests]
        .map((r) => ({ data: r, distanceKm: getDistance(r.location.coordinates) }))
        .filter(({ distanceKm }) => distanceKm === null || distanceKm <= MAX_DISTANCE_KM)
        .sort((a, b) => {
            const urgencyDiff =
                URGENCY_RANK[a.data.urgency_level] - URGENCY_RANK[b.data.urgency_level];
            if (urgencyDiff !== 0) return urgencyDiff;
            return (a.distanceKm ?? 0) - (b.distanceKm ?? 0);
        });

    const sortedOffers = [...offers]
        .map((o) => ({ data: o, distanceKm: getDistance(o.location.coordinates) }))
        .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));

    return (
        <div className={styles.container}>
            {/* Tabs */}
            <div className={styles.tabBar}>
                <button
                    className={`${styles.tab} ${activeTab === "requests" ? styles.tabActiveRequest : ""}`}
                    onClick={() => onTabChange("requests")}
                >
                    Requests
                </button>
                <button
                    className={`${styles.tab} ${activeTab === "offers" ? styles.tabActiveOffer : ""}`}
                    onClick={() => onTabChange("offers")}
                >
                    Offers
                </button>
                <button className={styles.filterBtn}>⊿</button>
            </div>

            {/* Feed */}
            <div className={styles.feed}>
                {activeTab === "requests" &&
                    (sortedRequests.length === 0 ? (
                        <p className={styles.empty}>No open requests within {MAX_DISTANCE_KM}km</p>
                    ) : (
                        sortedRequests.map(({ data, distanceKm }) => (
                            <RequestFeedItem
                                key={data.id}
                                data={data}
                                distanceKm={distanceKm}
                                onSelect={onSelectRequest}
                            />
                        ))
                    ))}

                {activeTab === "offers" &&
                    (sortedOffers.length === 0 ? (
                        <p className={styles.empty}>No available offers nearby</p>
                    ) : (
                        sortedOffers.map(({ data, distanceKm }) => (
                            <OfferFeedItem
                                key={data.id}
                                data={data}
                                distanceKm={distanceKm}
                                onSelect={onSelectOffer}
                            />
                        ))
                    ))}
            </div>
        </div>
    );
}
