import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/services/supabase";
import type { Notification } from "@/types/app";

export function useNotifications() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from("notifications")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;
            setNotifications(data as Notification[]);
        } catch (err) {
            setError((err as Error).message ?? "Unexpected error");
        } finally {
            setLoading(false);
        }
    }, []);

    const markAsRead = useCallback(async (id: string) => {
        await supabase.from("notifications").update({ is_read: true }).eq("id", id);

        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    }, []);

    const markAllAsRead = useCallback(async () => {
        await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);

        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }, []);

    useEffect(() => {
        fetchNotifications();

        let subscription: ReturnType<typeof supabase.channel>;

        const subscribe = () => {
            subscription = supabase
                .channel(`realtime:notifications:${Date.now()}`)
                .on(
                    "postgres_changes",
                    { event: "*", schema: "public", table: "notifications" },
                    () => {
                        fetchNotifications();
                    },
                )
                .subscribe((status) => {
                    if (status === "CLOSED" || status === "CHANNEL_ERROR") {
                        setTimeout(subscribe, 2000);
                    }
                });
        };

        subscribe();
        return () => {
            supabase.removeChannel(subscription);
        };
    }, [fetchNotifications]);

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return { notifications, loading, error, unreadCount, markAsRead, markAllAsRead };
}
