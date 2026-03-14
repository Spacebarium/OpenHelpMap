import type { DraftEntry } from "@/types/app";
import { CATEGORY_LABELS, URGENCY_LABELS, URGENCY_COLOURS } from "@/constants/labels";
import type { RequestUrgency } from "@/constants/enums";
import styles from "./EntryList.module.css";

interface Props {
    type: "request" | "offer";
    entries: DraftEntry[];
    selectedIndex: number;
    onSelect: (index: number) => void;
    onAdd: () => void;
    onDelete: (index: number) => void;
}

export default function EntryList({
    type,
    entries,
    selectedIndex,
    onSelect,
    onAdd,
    onDelete,
}: Props) {
    return (
        <div className={styles.container}>
            <div className={styles.list}>
                {entries.map((entry, i) => (
                    <div
                        key={i}
                        className={`${styles.item} ${i === selectedIndex ? styles.selected : ""}`}
                        onClick={() => onSelect(i)}
                    >
                        <div className={styles.itemContent}>
                            <div className={styles.tags}>
                                {type === "request" && (
                                    <span
                                        className={styles.tag}
                                        style={{
                                            backgroundColor:
                                                URGENCY_COLOURS[
                                                    entry.urgency_level as RequestUrgency
                                                ],
                                        }}
                                    >
                                        {URGENCY_LABELS[entry.urgency_level as RequestUrgency]}
                                    </span>
                                )}
                                <span className={styles.tag}>
                                    {CATEGORY_LABELS[entry.category]}
                                </span>
                            </div>
                            <span className={styles.title}>{entry.title || "Untitled entry"}</span>
                        </div>
                        <button
                            className={styles.deleteBtn}
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(i);
                            }}
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>

            <button className={styles.addBtn} onClick={onAdd}>
                + Add Entry
            </button>
        </div>
    );
}
