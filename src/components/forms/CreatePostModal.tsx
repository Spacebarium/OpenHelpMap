import { useState } from "react";
import styles from "./CreatePostModal.module.css";
import { AID_CATEGORY, type AidCategory } from "@/constants/enums";
import { CATEGORY_LABELS } from "@/constants/labels";
import type { GeoJSONPoint, NewRequest, NewOffer } from "@/types/app";
import { parseAidInput, type ParsedEntry } from "@/services/parseAidInput";

interface Props {
    type: "request" | "offer";
    coords: [number, number]; // [lat, lng]
    createRequest: (
        payload: NewRequest,
    ) => Promise<{ success: boolean; data?: unknown; error?: string }>;
    createOffer: (
        payload: NewOffer,
    ) => Promise<{ success: boolean; data?: unknown; error?: string }>;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CreatePostModal({ type, coords, createRequest, createOffer, onClose, onSuccess }: Props) {
    const [step, setStep] = useState<"ai_prompt" | "manual_entry">("ai_prompt");
    const [aiText, setAiText] = useState("");
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState<string | null>(null);

    // When AI returns multiple entries, we queue them and submit one at a time.
    // The user can review/edit each entry before it's submitted.
    const [pendingEntries, setPendingEntries] = useState<ParsedEntry[]>([]);
    const [currentEntryIndex, setCurrentEntryIndex] = useState(0);

    // Shared fields
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState<AidCategory>(AID_CATEGORY.FOOD_WATER);

    // Type-specific fields
    const [urgencyLevel, setUrgencyLevel] = useState<"low" | "medium" | "high">("medium");
    const [isPickupAllowed, setIsPickupAllowed] = useState(false);

    const [submitError, setSubmitError] = useState<string | null>(null);

    // ── Helpers ──────────────────────────────────────────────────────────────

    function populateFormFromEntry(entry: ParsedEntry) {
        setTitle(entry.title);
        setDescription(entry.description);
        setCategory(entry.category as AidCategory);
        if (type === "request") {
            setUrgencyLevel(entry.urgency_level ?? "medium");
        } else {
            setIsPickupAllowed(entry.is_pickup_allowed ?? false);
        }
    }

    function resetForm() {
        setTitle("");
        setDescription("");
        setCategory(AID_CATEGORY.FOOD_WATER);
        setUrgencyLevel("medium");
        setIsPickupAllowed(false);
        setSubmitError(null);
    }

    // ── AI Step ───────────────────────────────────────────────────────────────

    const handleAiParse = async () => {
        if (!aiText.trim()) return;

        setAiLoading(true);
        setAiError(null);

        try {
            const entries = await parseAidInput(aiText, type, coords);

            if (entries.length === 0) {
                setAiError("AI could not identify any entries. Please try again or use manual entry.");
                return;
            }

            setPendingEntries(entries);
            setCurrentEntryIndex(0);
            populateFormFromEntry(entries[0]);
            setStep("manual_entry");
        } catch (err) {
            setAiError(err instanceof Error ? err.message : "Something went wrong with the AI. Please try manual entry.");
        } finally {
            setAiLoading(false);
        }
    };

    const handleSkipToManual = () => {
        setPendingEntries([]);
        setCurrentEntryIndex(0);
        resetForm();
        setStep("manual_entry");
    };

    // ── Submit Step ───────────────────────────────────────────────────────────

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        const location: GeoJSONPoint = {
            type: "Point",
            coordinates: [coords[1], coords[0]], // flip to [lng, lat] for GeoJSON
        };

        const basePayload = { title, description, category, location };

        let result: { success: boolean; data?: unknown; error?: string };

        if (type === "request") {
            result = await createRequest({
                ...basePayload,
                urgency_level: urgencyLevel,
            } as NewRequest);
        } else {
            result = await createOffer({
                ...basePayload,
                is_pickup_allowed: isPickupAllowed,
            } as NewOffer);
        }

        if (!result.success) {
            setSubmitError(result.error ?? "Submission failed. Please try again.");
            return;
        }

        // If there are more AI-parsed entries left, move to the next one
        const nextIndex = currentEntryIndex + 1;
        if (pendingEntries.length > 0 && nextIndex < pendingEntries.length) {
            setCurrentEntryIndex(nextIndex);
            populateFormFromEntry(pendingEntries[nextIndex]);
            setSubmitError(null);
        } else {
            onSuccess();
        }
    };

    // ── Progress label for multi-entry AI results ─────────────────────────────

    const multiEntryLabel =
        pendingEntries.length > 1
            ? `Entry ${currentEntryIndex + 1} of ${pendingEntries.length}`
            : null;

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <div className={styles.modalBackdrop}>
            <div className={styles.modalContent}>
                <h2>{type === "request" ? "Create a Request" : "Offer Help"}</h2>

                {/* ── AI Prompt Step ── */}
                {step === "ai_prompt" && (
                    <div className={styles.aiSection}>
                        <p>
                            Briefly describe what you {type === "request" ? "need" : "can provide"}.
                            The AI will fill in the form for you.
                        </p>
                        <textarea
                            value={aiText}
                            onChange={(e) => setAiText(e.target.value)}
                            placeholder={
                                type === "request"
                                    ? "e.g., I need clean drinking water and some bandages..."
                                    : "e.g., I have a truck and can deliver food and blankets..."
                            }
                            rows={4}
                            disabled={aiLoading}
                        />
                        {aiError && (
                            <p className={styles.errorText}>{aiError}</p>
                        )}
                        <div className={styles.buttonGroup}>
                            <button
                                onClick={handleAiParse}
                                className={styles.primaryBtn}
                                disabled={aiLoading || !aiText.trim()}
                            >
                                {aiLoading ? "Parsing..." : "Parse with AI"}
                            </button>
                            <button
                                onClick={handleSkipToManual}
                                className={styles.secondaryBtn}
                                disabled={aiLoading}
                            >
                                Manual Entry
                            </button>
                            <button
                                onClick={onClose}
                                className={styles.cancelBtn}
                                disabled={aiLoading}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Manual Entry Step ── */}
                {step === "manual_entry" && (
                    <form onSubmit={handleSubmit} className={styles.formSection}>

                        {/* Show progress indicator when reviewing AI-parsed entries */}
                        {multiEntryLabel && (
                            <p className={styles.entryProgress}>
                                {multiEntryLabel} — review and submit each entry
                            </p>
                        )}

                        <div className={styles.fieldGroup}>
                            <label>Title</label>
                            <input
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>

                        <div className={styles.fieldGroup}>
                            <label>Description</label>
                            <textarea
                                required
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                            />
                        </div>

                        <div className={styles.rowGroup}>
                            <div className={styles.fieldGroup}>
                                <label>Category</label>
                                <select
                                    required
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value as AidCategory)}
                                >
                                    {Object.values(AID_CATEGORY).map((value) => (
                                        <option key={value} value={value}>
                                            {CATEGORY_LABELS[value]}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {type === "request" && (
                            <div className={styles.fieldGroup}>
                                <label>Urgency Level</label>
                                <select
                                    value={urgencyLevel}
                                    onChange={(e) =>
                                        setUrgencyLevel(e.target.value as "low" | "medium" | "high")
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
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={isPickupAllowed}
                                        onChange={(e) => setIsPickupAllowed(e.target.checked)}
                                    />
                                    Allow pickup at this location
                                </label>
                            </div>
                        )}

                        {submitError && (
                            <p className={styles.errorText}>{submitError}</p>
                        )}

                        <div className={styles.buttonGroup}>
                            {/* Only show Back if not mid-way through an AI entry queue */}
                            {pendingEntries.length === 0 && (
                                <button
                                    type="button"
                                    onClick={() => setStep("ai_prompt")}
                                    className={styles.secondaryBtn}
                                >
                                    Back
                                </button>
                            )}
                            <button type="button" onClick={onClose} className={styles.cancelBtn}>
                                Cancel
                            </button>
                            <button type="submit" className={styles.primaryBtn}>
                                {pendingEntries.length > 1 && currentEntryIndex < pendingEntries.length - 1
                                    ? "Submit & Next"
                                    : "Submit to Map"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}