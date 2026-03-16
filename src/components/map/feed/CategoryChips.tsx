import { AID_CATEGORY, type AidCategory } from "@/constants/enums";
import { CATEGORY_LABELS } from "@/constants/labels";
import styles from "./CategoryChips.module.css";

interface Props {
    selected: Set<AidCategory>;
    onToggle: (category: AidCategory) => void;
}

export default function CategoryChips({ selected, onToggle }: Props) {
    return (
        <div className={styles.chips}>
            {Object.values(AID_CATEGORY).map((cat) => (
                <button
                    key={cat}
                    className={`${styles.chip} ${selected.has(cat) ? styles.active : ""}`}
                    onClick={() => onToggle(cat)}
                >
                    {CATEGORY_LABELS[cat]}
                </button>
            ))}
        </div>
    );
}
