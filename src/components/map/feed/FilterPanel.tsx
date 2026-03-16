import type { FeedFilters } from "@/types/filters";
import { emptyFilters } from "@/types/filters";
import type { AidCategory, RequestUrgency } from "@/constants/enums";
import { URGENCY_LABELS } from "@/constants/labels";
import CategoryChips from "./CategoryChips";
import styles from "./FilterPanel.module.css";

interface Props {
    activeTab: "requests" | "offers";
    filters: FeedFilters;
    onChange: (filters: FeedFilters) => void;
    onClose: () => void;
}

const DISTANCE_OPTIONS = [1, 5, 10, 25];
const URGENCY_OPTIONS: RequestUrgency[] = ["high", "medium", "low"];

export default function FilterPanel({ activeTab, filters, onChange, onClose }: Props) {
    const toggleCategory = (cat: AidCategory) => {
        const next = new Set(filters.categories);
        if (next.has(cat)) {
            next.delete(cat);
        } else {
            next.add(cat);
        }
        onChange({ ...filters, categories: next });
    };

    const setDistance = (km: number | null) => {
        onChange({
            ...filters,
            maxDistance: filters.maxDistance === km ? null : km,
        });
    };

    const setUrgency = (u: RequestUrgency | null) => {
        onChange({
            ...filters,
            urgency: filters.urgency === u ? null : u,
        });
    };

    const handleReset = () => onChange(emptyFilters());

    return (
        <div className={styles.panel}>
            <div className={styles.header}>
                <span className={styles.title}>Filters</span>
                <button className={styles.resetBtn} onClick={handleReset}>
                    Reset
                </button>
            </div>

            {/* Category */}
            <div className={styles.section}>
                <p className={styles.sectionTitle}>Category</p>
                <CategoryChips selected={filters.categories} onToggle={toggleCategory} />
            </div>

            {/* Distance */}
            <div className={styles.section}>
                <p className={styles.sectionTitle}>Max Distance</p>
                <div className={styles.optionRow}>
                    {DISTANCE_OPTIONS.map((km) => (
                        <button
                            key={km}
                            className={`${styles.optionBtn} ${filters.maxDistance === km ? styles.optionActive : ""}`}
                            onClick={() => setDistance(km)}
                        >
                            {km}km
                        </button>
                    ))}
                    <button
                        className={`${styles.optionBtn} ${filters.maxDistance === null ? styles.optionActive : ""}`}
                        onClick={() => setDistance(null)}
                    >
                        Any
                    </button>
                </div>
            </div>

            {/* Urgency — requests only */}
            {activeTab === "requests" && (
                <div className={styles.section}>
                    <p className={styles.sectionTitle}>Urgency</p>
                    <div className={styles.optionRow}>
                        {URGENCY_OPTIONS.map((u) => (
                            <button
                                key={u}
                                className={`${styles.optionBtn} ${filters.urgency === u ? styles.optionActive : ""}`}
                                onClick={() => setUrgency(u)}
                            >
                                {URGENCY_LABELS[u]}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Pickup — offers only */}
            {activeTab === "offers" && (
                <div className={styles.section}>
                    <p className={styles.sectionTitle}>Availability</p>
                    <div className={styles.optionRow}>
                        <button
                            className={`${styles.optionBtn} ${filters.pickupOnly ? styles.optionActive : ""}`}
                            onClick={() =>
                                onChange({ ...filters, pickupOnly: !filters.pickupOnly })
                            }
                        >
                            Pickup Only
                        </button>
                    </div>
                </div>
            )}

            <button className={styles.doneBtn} onClick={onClose}>
                Show Results
            </button>
        </div>
    );
}
