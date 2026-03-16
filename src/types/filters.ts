import type { AidCategory, RequestUrgency } from "@/constants/enums";

export interface FeedFilters {
    categories: Set<AidCategory>;
    maxDistance: number | null;
    urgency: RequestUrgency | null;
    pickupOnly: boolean;
    query: string;
    searchResultIds: string[] | null; // null = no search active
}

export function emptyFilters(): FeedFilters {
    return {
        categories: new Set(),
        maxDistance: null,
        urgency: null,
        pickupOnly: false,
        query: "",
        searchResultIds: null,
    };
}

export function isFiltersEmpty(filters: FeedFilters): boolean {
    return (
        filters.categories.size === 0 &&
        filters.maxDistance === null &&
        filters.urgency === null &&
        !filters.pickupOnly &&
        filters.query.trim() === "" &&
        filters.searchResultIds === null
    );
}
