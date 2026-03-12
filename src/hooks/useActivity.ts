import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/services/supabase";
import { useAuth } from "./useAuth";
import type { Request, Offer, ActivityTask } from "@/types/app";
import { REQUEST_STATUS, OFFER_STATUS } from "@/constants/enums";

const TASK_SELECT = `
    *,
    request:request_id (id, title, category, urgency_level, location, user_id,
        profiles:user_id (full_name, phone_number)
    ),
    offer:offer_id (id, title, category, location, user_id,
        profiles:user_id (full_name, phone_number)
    ),
    responder:responder_id (full_name, phone_number)
`;

export function useActivity() {
    const [activeTasks, setActiveTasks] = useState<ActivityTask[]>([]);
    const [historyTasks, setHistoryTasks] = useState<ActivityTask[]>([]);
    const [ownRequests, setOwnRequests] = useState<Request[]>([]);
    const [ownOffers, setOwnOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    const fetchActivity = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        setError(null);

        try {
            const [activeRes, historyRes, requestsRes, offersRes] = await Promise.all([
                // active tasks
                supabase.from("tasks").select(TASK_SELECT).eq("status", "active"),

                // completed/cancelled tasks
                supabase.from("tasks").select(TASK_SELECT).in("status", ["completed", "cancelled"]),

                // your open requests
                supabase
                    .from("visible_requests")
                    .select("*, profiles:user_id (full_name)")
                    .eq("user_id", user.id)
                    .eq("status", REQUEST_STATUS.OPEN)
                    .order("created_at", { ascending: false }),

                // your available offers
                supabase
                    .from("visible_offers")
                    .select("*, profiles:user_id (full_name)")
                    .eq("user_id", user.id)
                    .eq("status", OFFER_STATUS.AVAILABLE)
                    .order("created_at", { ascending: false }),
            ]);

            if (activeRes.error) throw activeRes.error;
            if (historyRes.error) throw historyRes.error;
            if (requestsRes.error) throw requestsRes.error;
            if (offersRes.error) throw offersRes.error;

            setActiveTasks(activeRes.data as ActivityTask[]);
            setHistoryTasks(historyRes.data as ActivityTask[]);
            setOwnRequests(requestsRes.data as Request[]);
            setOwnOffers(offersRes.data as Offer[]);
        } catch (err) {
            setError((err as Error).message ?? "Unexpected error");
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchActivity();

        const subscribe = () => {
            subscription = supabase
                .channel(`realtime:activity:${Date.now()}`)
                .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
                    fetchActivity();
                })
                .on("postgres_changes", { event: "*", schema: "public", table: "requests" }, () => {
                    fetchActivity();
                })
                .on("postgres_changes", { event: "*", schema: "public", table: "offers" }, () => {
                    fetchActivity();
                })
                .subscribe((status) => {
                    if (status === "CLOSED" || status === "CHANNEL_ERROR") {
                        setTimeout(subscribe, 2000);
                    }
                });
        };

        let subscription: ReturnType<typeof supabase.channel>;
        subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [fetchActivity]);

    return {
        activeTasks,
        historyTasks,
        ownRequests,
        ownOffers,
        loading,
        error,
        refetch: fetchActivity,
    };
}
