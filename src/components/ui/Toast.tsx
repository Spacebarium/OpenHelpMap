import styles from "./Toast.module.css";

export type ToastType = "loading" | "error" | "info";

interface ToastProps {
    type: ToastType;
    message: string;
}

export default function Toast({ type, message }: ToastProps) {
    return (
        <div className={`${styles.toast} ${styles[type]}`}>
            {message}
        </div>
    );
}