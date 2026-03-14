import styles from "./AiPromptStep.module.css";

interface Props {
    type: "request" | "offer";
    value: string;
    loading: boolean;
    error: string | null;
    onChange: (text: string) => void;
    onParse: () => void;
    onSkip: () => void;
    onCancel: () => void;
}

export default function AiPromptStep({
    type,
    value,
    loading,
    error,
    onChange,
    onParse,
    onSkip,
    onCancel,
}: Props) {
    return (
        <div className={styles.container}>
            <p className={styles.description}>
                Briefly describe what you {type === "request" ? "need" : "can provide"}. The AI will
                fill in the form for you.
            </p>

            <textarea
                className={styles.textarea}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={
                    type === "request"
                        ? "e.g., I need clean drinking water and some bandages..."
                        : "e.g., I have a truck and can deliver food and blankets..."
                }
                rows={5}
                disabled={loading}
                maxLength={500}
            />

            {error && <p className={styles.error}>{error}</p>}

            <div className={styles.actions}>
                <button
                    className={styles.parseBtn}
                    onClick={onParse}
                    disabled={loading || !value.trim()}
                >
                    {loading ? "Parsing..." : "Parse with AI"}
                </button>
                <button className={styles.skipBtn} onClick={onSkip} disabled={loading}>
                    Manual Entry
                </button>
                <button className={styles.cancelBtn} onClick={onCancel} disabled={loading}>
                    Cancel
                </button>
            </div>
        </div>
    );
}
