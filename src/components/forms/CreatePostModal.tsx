import { useState } from "react";
import styles from "./CreatePostModal.module.css";
import { AID_CATEGORY, type AidCategory } from "../../constants/enums";
import { CATEGORY_LABELS } from "../../constants/labels";
import type { GeoJSONPoint, NewRequest, NewOffer } from "../../types/app";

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

    // shared fields
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState<AidCategory>(AID_CATEGORY.FOOD_WATER);

    // specific fields (request/offer)
    const [urgencyLevel, setUrgencyLevel] = useState<"low" | "medium" | "high">("medium");
    const [isPickupAllowed, setIsPickupAllowed] = useState(false);

    const handleAiParse = async () => {
        // TODO: placeholder for actual AI endpoint
        // idk something like this
        console.log("Sending to AI:", aiText);
        // const parsedData = await fetchAI(aiText);
        // setTitle(parsedData.title);
        // setDescription(parsedData.description);
        // setCategory(parsedData.category);

        setStep("manual_entry");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const location: GeoJSONPoint = {
            type: "Point",
            coordinates: [coords[1], coords[0]], // flip to [lng, lat]
        };

        const basePayload = {
            title,
            description,
            category,
            location,
        };

        if (type === "request") {
            const finalPayload = { ...basePayload, urgency_level: urgencyLevel } as NewRequest;
            console.log("Submitting Request:", finalPayload);
            const result = await createRequest(finalPayload);
            if (result.success) onSuccess();
            else console.error(result.error);
        } else {
            const finalPayload = { ...basePayload, is_pickup_allowed: isPickupAllowed } as NewOffer;
            console.log("Submitting Offer:", finalPayload);
            const result = await createOffer(finalPayload);
            if (result.success) onSuccess();
            else console.error(result.error);
        }
    };

    return (
        <div className={styles.modalBackdrop}>
            <div className={styles.modalContent}>
                <h2>{type === "request" ? "Create a Request" : "Offer Help"}</h2>

                {step === "ai_prompt" && (
                    <div className={styles.aiSection}>
                        <p>
                            Briefly describe what you {type === "request" ? "need" : "can provide"}.
                        </p>
                        <textarea
                            value={aiText}
                            onChange={(e) => setAiText(e.target.value)}
                            placeholder="e.g., I have a truck and can help move supplies..."
                            rows={4}
                        />
                        <div className={styles.buttonGroup}>
                            <button onClick={handleAiParse} className={styles.primaryBtn}>
                                Parse with AI
                            </button>
                            <button
                                onClick={() => setStep("manual_entry")}
                                className={styles.secondaryBtn}
                            >
                                Manual Entry
                            </button>
                            <button onClick={onClose} className={styles.cancelBtn}>
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {step === "manual_entry" && (
                    <form onSubmit={handleSubmit} className={styles.formSection}>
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
                                    onChange={(e) => {
                                        setCategory(e.target.value as AidCategory);
                                    }}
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

                        <div className={styles.buttonGroup}>
                            <button
                                type="button"
                                onClick={() => setStep("ai_prompt")}
                                className={styles.secondaryBtn}
                            >
                                Back
                            </button>
                            <button type="button" onClick={onClose} className={styles.cancelBtn}>
                                Cancel
                            </button>
                            <button type="submit" className={styles.primaryBtn}>
                                Submit to Map
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
