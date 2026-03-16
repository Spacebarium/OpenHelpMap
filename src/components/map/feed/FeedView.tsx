import { useState } from "react";
import type { Request, Offer } from "@/types/app";
import { getDistanceKm } from "@/utils/distance";
import { isFiltersEmpty, emptyFilters, type FeedFilters } from "@/types/filters";
import RequestFeedItem from "./RequestFeedItem";
import OfferFeedItem from "./OfferFeedItem";
import FilterPanel from "./FilterPanel";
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

const DEFAULT_MAX_DISTANCE_KM = 10;

export default function FeedView({
    requests,
    offers,
    userLocation,
    activeTab,
    onSelectRequest,
    onSelectOffer,
    onTabChange,
}: Props) {
    const [filters, setFilters] = useState<FeedFilters>(emptyFilters());
    const [filterOpen, setFilterOpen] = useState(false);

    const getDistance = (coordinates: [number, number]): number | null => {
        if (!userLocation) return null;
        const [lng, lat] = coordinates;
        return getDistanceKm(userLocation[0], userLocation[1], lat, lng);
    };

    const handleTabChange = (tab: "requests" | "offers") => {
        onTabChange(tab);
        if (tab !== activeTab) {
            setFilters((prev) => ({ ...prev, query: "", searchResultIds: null }));
        }
    };

    const maxDist = filters.maxDistance ?? DEFAULT_MAX_DISTANCE_KM;
    const hasActiveFilters = !isFiltersEmpty(filters);

    const sortedRequests = [...requests]
        .map((r) => ({ data: r, distanceKm: getDistance(r.location.coordinates) }))
        .filter(({ data, distanceKm }) => {
            if (filters.searchResultIds !== null && !filters.searchResultIds.includes(data.id))
                return false;
            if (distanceKm !== null && distanceKm > maxDist) return false;
            if (filters.categories.size > 0 && !filters.categories.has(data.category)) return false;
            if (filters.urgency && data.urgency_level !== filters.urgency) return false;
            return true;
        })
        .sort((a, b) => {
            if (filters.searchResultIds !== null) {
                return (
                    filters.searchResultIds.indexOf(a.data.id) -
                    filters.searchResultIds.indexOf(b.data.id)
                );
            }
            const urgencyDiff =
                URGENCY_RANK[a.data.urgency_level] - URGENCY_RANK[b.data.urgency_level];
            if (urgencyDiff !== 0) return urgencyDiff;
            return (a.distanceKm ?? 0) - (b.distanceKm ?? 0);
        });

    const sortedOffers = [...offers]
        .map((o) => ({ data: o, distanceKm: getDistance(o.location.coordinates) }))
        .filter(({ data, distanceKm }) => {
            if (filters.searchResultIds !== null && !filters.searchResultIds.includes(data.id))
                return false;
            if (distanceKm !== null && distanceKm > maxDist) return false;
            if (filters.categories.size > 0 && !filters.categories.has(data.category)) return false;
            if (filters.pickupOnly && !data.is_pickup_allowed) return false;
            return true;
        })
        .sort((a, b) => {
            if (filters.searchResultIds !== null) {
                return (
                    filters.searchResultIds.indexOf(a.data.id) -
                    filters.searchResultIds.indexOf(b.data.id)
                );
            }
            return (a.distanceKm ?? 0) - (b.distanceKm ?? 0);
        });

    return (
        <div className={styles.container}>
            {/* Tabs */}
            <div className={styles.tabBar}>
                <button
                    className={`${styles.tab} ${activeTab === "requests" ? styles.tabActiveRequest : ""}`}
                    onClick={() => handleTabChange("requests")}
                >
                    Requests
                </button>
                <button
                    className={`${styles.tab} ${activeTab === "offers" ? styles.tabActiveOffer : ""}`}
                    onClick={() => handleTabChange("offers")}
                >
                    Offers
                </button>
                <button
                    className={`${styles.filterBtn} ${hasActiveFilters ? styles.filterBtnActive : ""}`}
                    onClick={() => setFilterOpen((prev) => !prev)}
                >
                    {hasActiveFilters ? "⊿•" : "⊿"}
                </button>
            </div>

            {/* Filter Panel */}
            {filterOpen && (
                <FilterPanel
                    activeTab={activeTab}
                    filters={filters}
                    onChange={setFilters}
                    onClose={() => setFilterOpen(false)}
                />
            )}

            {/* Feed */}
            {!filterOpen && (
                <div className={styles.feed}>
                    {activeTab === "requests" &&
                        (sortedRequests.length === 0 ? (
                            <p className={styles.empty}>No requests match your filters.</p>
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
                            <p className={styles.empty}>No offers match your filters.</p>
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
            )}
        </div>
    );
}
