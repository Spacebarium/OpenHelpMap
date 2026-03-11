import styles from "./SpeedDial.module.css";

interface Props {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSelectType: (type: "request" | "offer") => void;
}

const ITEMS = [
    { type: "request" as const, label: "Request Help", icon: "🆘" },
    { type: "offer" as const, label: "Offer Help", icon: "🤝" },
];

export default function SpeedDial({ isOpen, onOpenChange, onSelectType }: Props) {
    return (
        <div className={styles.container}>
            {isOpen && (
                <div className={styles.items}>
                    {ITEMS.map(({ type, label, icon }) => (
                        <div key={type} className={styles.item}>
                            <span className={styles.label}>{label}</span>
                            <button
                                className={styles.miniFab}
                                onClick={() => {
                                    onSelectType(type);
                                    onOpenChange(false);
                                }}
                            >
                                {icon}
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <button
                className={`${styles.mainFab} ${isOpen ? styles.mainFabOpen : ""}`}
                onClick={() => onOpenChange(!isOpen)}
            >
                {isOpen ? "×" : "+"}
            </button>
        </div>
    );
}
