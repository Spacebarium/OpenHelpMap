import { useState } from "react";
import styles from "./CreatePostModal.module.css";
import { AID_CATEGORY, type AidCategory } from "../../constants/enums";
import { CATEGORY_LABELS } from "../../constants/labels";
import { parseAidInput } from "../../services/parseAidInput";

interface Props {
    type: "request" | "offer";
    coords: [number, number]; // [lat, lng]
    onClose: () => void;
    onSuccess: () => void;
}

export default function CreatePostModal({ type, coords, onClose, onSuccess }: Props) {
    const [step, setStep] = useState<"ai_prompt" | "manual_entry">("ai_prompt");
    const [aiText, setAiText] = useState("");

    // shared fields
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [postType, setPostType] = useState<"material" | "service">("material");

    // specific fields (request/offer)
    const [urgencyLevel, setUrgencyLevel] = useState<"low" | "medium" | "high">("medium");
    const [isPickupAllowed, setIsPickupAllowed] = useState(false);

    const handleAiParse = async () => {
        try {
            console.log("Sending to AI:", aiText);
            
            // Call our new function
            const entries = await parseAidInput(aiText, type, coords);
            
            // Since the AI can return multiple categories, 
            // we will just take the first one for the form for now.
            if (entries.length > 0) {
                const firstEntry = entries[0];
                setTitle(firstEntry.title);
                setDescription(firstEntry.description);
                setCategory(firstEntry.category);
                
                if (type === "request" && firstEntry.urgency_level) {
                    setUrgencyLevel(firstEntry.urgency_level);
                } else if (type === "offer" && firstEntry.is_pickup_allowed !== undefined) {
                    setIsPickupAllowed(firstEntry.is_pickup_allowed);
                }
            }
            
            // Move to the next screen to let the user review the data
            setStep("manual_entry");

        } catch (error) {
            console.error("AI Parsing Error:", error);
            alert("Failed to parse text. Please enter details manually.");
            setStep("manual_entry");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const basePayload = {
            title,
            description,
            category,
            request_type: postType,
            location: `POINT(${coords[1]} ${coords[0]})`,
        };

        if (type === "request") {
            const finalPayload = { ...basePayload, urgency_level: urgencyLevel };
            console.log("Submitting Request:", finalPayload);
            // await supabase.from('requests').insert(finalPayload);
        } else {
            const finalPayload = { ...basePayload, is_pickup_allowed: isPickupAllowed };
            console.log("Submitting Offer:", finalPayload);
            // await supabase.from('offers').insert(finalPayload);
        }

        onSuccess();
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
                                    onChange={(e) => setCategory(e.target.value as AidCategory)}
                                >
                                    {Object.entries(AID_CATEGORY).map(([key, value]) => (
                                        <option key={value} value={value}>
                                            {CATEGORY_LABELS[value]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.fieldGroup}>
                                <label>Type</label>
                                <select
                                    value={postType}
                                    onChange={(e) =>
                                        setPostType(e.target.value as "material" | "service")
                                    }
                                >
                                    <option value="material">Material</option>
                                    <option value="service">Service</option>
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
