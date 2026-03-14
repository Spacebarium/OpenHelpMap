import type { DraftEntry } from "@/types/app";
import { AID_CATEGORY, type AidCategory } from "@/constants/enums";
import { CATEGORY_LABELS } from "@/constants/labels";
import styles from "./EntryForm.module.css";

interface Props {
    type: "request" | "offer";
    entry: DraftEntry;
    onChange: (updated: DraftEntry) => void;
}

export default function EntryForm({ type, entry, onChange }: Props) {
    const update = (patch: Partial<DraftEntry>) => onChange({ ...entry, ...patch });

    return (
        <div className={styles.form}>
            <div className={styles.fieldGroup}>
                <label>Title</label>
                <input
                    required
                    value={entry.title}
                    onChange={(e) => update({ title: e.target.value })}
                    placeholder="Short descriptive title"
                />
            </div>

            <div className={styles.fieldGroup}>
                <label>Description</label>
                <textarea
                    required
                    rows={4}
                    value={entry.description}
                    onChange={(e) => update({ description: e.target.value })}
                    placeholder="Describe the need or offer in detail"
                />
            </div>

            <div className={styles.fieldGroup}>
                <label>Category</label>
                <select
                    required
                    value={entry.category}
                    onChange={(e) => update({ category: e.target.value as AidCategory })}
                >
                    {Object.values(AID_CATEGORY).map((value) => (
                        <option key={value} value={value}>
                            {CATEGORY_LABELS[value]}
                        </option>
                    ))}
                </select>
            </div>

            {type === "request" && (
                <div className={styles.fieldGroup}>
                    <label>Urgency</label>
                    <select
                        value={entry.urgency_level}
                        onChange={(e) =>
                            update({ urgency_level: e.target.value as DraftEntry["urgency_level"] })
                        }
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
            )}

            {type === "offer" && (
                <div className={styles.checkboxGroup}>
                    <input
                        name="pickup-allowed"
                        type="checkbox"
                        checked={entry.is_pickup_allowed}
                        onChange={(e) => update({ is_pickup_allowed: e.target.checked })}
                    />
                    <label htmlFor="pickup-allowed">Allow pickup at this location</label>
                </div>
            )}
        </div>
    );
}
