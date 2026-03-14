import { useEffect } from "react";
import styles from "./Toast.module.css";

export type ToastType = "loading" | "error" | "info";

interface ToastProps {
    type: ToastType;
    message: string;
    duration?: number; // ms, omit for persistent
    onDismiss?: () => void;
}

export default function Toast({ type, message, duration, onDismiss }: ToastProps) {
    useEffect(() => {
        if (!duration || !onDismiss) return;
        const timer = setTimeout(onDismiss, duration);
        return () => clearTimeout(timer);
    }, [duration, onDismiss]);

    return <div className={`${styles.toast} ${styles[type]}`}>{message}</div>;
}
