import type { DraftEntry } from "@/types/app";
import EntryList from "@/components/forms/review/EntryList";
import EntryForm from "@/components/forms/review/EntryForm";
import styles from "./EntryReviewStep.module.css";

interface Props {
    type: "request" | "offer";
    entries: DraftEntry[];
    selectedIndex: number;
    submitting: boolean;
    onSelectEntry: (index: number) => void;
    onAddEntry: () => void;
    onDeleteEntry: (index: number) => void;
    onChangeEntry: (updated: DraftEntry) => void;
    onSubmitAll: () => void;
    onCancel: () => void;
}

export default function EntryReviewStep({
    type,
    entries,
    selectedIndex,
    submitting,
    onSelectEntry,
    onAddEntry,
    onDeleteEntry,
    onChangeEntry,
    onSubmitAll,
    onCancel,
}: Props) {
    const selectedEntry = entries[selectedIndex] ?? null;

    return (
        <div className={styles.container}>
            <div className={styles.panels}>
                <div className={styles.listPanel}>
                    <EntryList
                        type={type}
                        entries={entries}
                        selectedIndex={selectedIndex}
                        onSelect={onSelectEntry}
                        onAdd={onAddEntry}
                        onDelete={onDeleteEntry}
                    />
                </div>

                <div className={styles.divider} />

                <div className={styles.formPanel}>
                    {selectedEntry ? (
                        <EntryForm type={type} entry={selectedEntry} onChange={onChangeEntry} />
                    ) : (
                        <p className={styles.empty}>Select or add an entry to edit it.</p>
                    )}
                </div>
            </div>

            <div className={styles.actions}>
                <button className={styles.cancelBtn} onClick={onCancel} disabled={submitting}>
                    Cancel
                </button>
                <button
                    className={styles.submitBtn}
                    onClick={onSubmitAll}
                    disabled={submitting || entries.length === 0}
                >
                    {submitting
                        ? "Submitting..."
                        : entries.length > 1
                          ? `Submit All (${entries.length})`
                          : "Submit to Map"}
                </button>
            </div>
        </div>
    );
}
