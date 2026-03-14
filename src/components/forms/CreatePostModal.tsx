import { useState } from "react";
import type { DraftEntry, GeoJSONPoint, NewRequest, NewOffer } from "@/types/app";
import { emptyDraftEntry } from "@/types/app";
import { parseAidInput } from "@/services/parseAidInput";
import AiPromptStep from "./steps/AiPromptStep";
import EntryReviewStep from "./steps/EntryReviewStep";
import Toast from "../ui/Toast";
import styles from "./CreatePostModal.module.css";

type Step = "ai_prompt" | "review";

interface Props {
    type: "request" | "offer";
    coords: [number, number];
    createRequest: (payload: NewRequest) => Promise<{ success: boolean; error?: string }>;
    createOffer: (payload: NewOffer) => Promise<{ success: boolean; error?: string }>;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CreatePostModal({
    type,
    coords,
    createRequest,
    createOffer,
    onClose,
    onSuccess,
}: Props) {
    const [step, setStep] = useState<Step>("ai_prompt");
    const [aiText, setAiText] = useState("");
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState<string | null>(null);

    const [entries, setEntries] = useState<DraftEntry[]>([emptyDraftEntry()]);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [toastError, setToastError] = useState<string | null>(null);

    // ── AI Step ───────────────────────────────────────────────────────────────

    const handleParse = async () => {
        if (!aiText.trim()) return;
        setAiLoading(true);
        setAiError(null);

        try {
            const parsed = await parseAidInput(aiText, type);
            if (parsed.length === 0) {
                setAiError("AI could not identify any entries. Try again or use manual entry.");
                return;
            }
            setEntries(
                parsed.map((e) => ({
                    title: e.title,
                    description: e.description,
                    category: e.category,
                    urgency_level: e.urgency_level ?? "medium",
                    is_pickup_allowed: e.is_pickup_allowed ?? false,
                    embedding: e.embedding,
                })),
            );
            setSelectedIndex(0);
            setStep("review");
        } catch (err) {
            setAiError(
                err instanceof Error ? err.message : "Something went wrong. Try manual entry.",
            );
        } finally {
            setAiLoading(false);
        }
    };

    const handleSkipToManual = () => {
        setEntries([emptyDraftEntry()]);
        setSelectedIndex(0);
        setStep("review");
    };

    // ── Entry Management ──────────────────────────────────────────────────────

    const handleAddEntry = () => {
        const updated = [...entries, emptyDraftEntry()];
        setEntries(updated);
        setSelectedIndex(updated.length - 1);
    };

    const handleDeleteEntry = (index: number) => {
        if (entries.length === 1) return; // keep at least one
        const updated = entries.filter((_, i) => i !== index);
        setEntries(updated);
        setSelectedIndex(Math.min(selectedIndex, updated.length - 1));
    };

    const handleChangeEntry = (updated: DraftEntry) => {
        setEntries((prev) => prev.map((e, i) => (i === selectedIndex ? updated : e)));
    };

    // ── Submit ────────────────────────────────────────────────────────────────

    const validateEntries = (): string | null => {
        for (let i = 0; i < entries.length; i++) {
            const e = entries[i];
            if (!e.title.trim()) return `Entry ${i + 1} is missing a title.`;
            if (!e.description.trim()) return `Entry ${i + 1} is missing a description.`;
        }
        return null;
    };

    const handleSubmitAll = async () => {
        const validationError = validateEntries();
        if (validationError) {
            setToastError(validationError);
            return;
        }
        setSubmitting(true);

        const location: GeoJSONPoint = {
            type: "Point",
            coordinates: [coords[1], coords[0]],
        };

        for (const entry of entries) {
            const base = {
                title: entry.title,
                description: entry.description,
                category: entry.category,
                location,
            };

            const result =
                type === "request"
                    ? await createRequest({
                          ...base,
                          urgency_level: entry.urgency_level,
                      } as NewRequest)
                    : await createOffer({
                          ...base,
                          is_pickup_allowed: entry.is_pickup_allowed,
                      } as NewOffer);

            if (!result.success) {
                setToastError(result.error ?? "One or more entries failed to submit.");
                setSubmitting(false);
                return;
            }
        }

        setSubmitting(false);
        onSuccess();
    };

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <div className={styles.modalBackdrop}>
            <div className={styles.modalContent}>
                {toastError && (
                    <Toast
                        type="error"
                        message={toastError}
                        duration={3000}
                        onDismiss={() => setToastError(null)}
                    />
                )}

                <h2 className={styles.title}>
                    {type === "request" ? "Request Help" : "Offer Help"}
                </h2>

                {step === "ai_prompt" && (
                    <AiPromptStep
                        type={type}
                        value={aiText}
                        loading={aiLoading}
                        error={aiError}
                        onChange={setAiText}
                        onParse={handleParse}
                        onSkip={handleSkipToManual}
                        onCancel={onClose}
                    />
                )}

                {step === "review" && (
                    <EntryReviewStep
                        type={type}
                        entries={entries}
                        selectedIndex={selectedIndex}
                        submitting={submitting}
                        onSelectEntry={setSelectedIndex}
                        onAddEntry={handleAddEntry}
                        onDeleteEntry={handleDeleteEntry}
                        onChangeEntry={handleChangeEntry}
                        onSubmitAll={handleSubmitAll}
                        onCancel={onClose}
                    />
                )}
            </div>
        </div>
    );
}
