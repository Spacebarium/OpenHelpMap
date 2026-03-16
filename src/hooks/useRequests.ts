import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/services/supabase";
import { REQUEST_STATUS, type RequestStatus } from "@/constants/enums";
import { useAuth } from "./useAuth";
import type { NewRequest, Request, RequestWithContact } from "@/types/app";

export function useRequests() {
    const [requests, setRequests] = useState<Request[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    // FETCH ALL OPEN REQUESTS (with respective username)
    const fetchRequests = useCallback(async (showLoading = true) => {
        try {
            if (showLoading) setLoading(true);
            setError(null);

            const { data, error } = await supabase
                .from("visible_requests") // uses view, excludes soft-deleted
                .select("*, profiles:user_id (full_name)")
                .eq("status", REQUEST_STATUS.OPEN)
                .order("created_at", { ascending: false });

            if (error) throw error;
            setRequests((data as Request[]) || []);
        } catch (err) {
            console.error("Error fetching requests:", err);
            setError((err as Error).message || "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRequests();

        let subscription: ReturnType<typeof supabase.channel>;

        const subscribe = () => {
            subscription = supabase
                .channel(`realtime:public:requests:${Date.now()}`)
                .on("postgres_changes", { event: "*", schema: "public", table: "requests" }, () => {
                    fetchRequests(false);
                })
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
    }, [fetchRequests]);

    // FETCH SINGLE REQUEST BY ID (joins profile for contact info display)
    const fetchRequest = useCallback(async (id: string): Promise<RequestWithContact | null> => {
        const { data, error } = await supabase
            .from("visible_requests")
            .select("*, profiles:user_id (full_name, phone_number)")
            .eq("id", id)
            .single();

        if (error) throw error;
        return data as RequestWithContact;
    }, []);

    // FETCH ALL REQUESTS CREATED BY USER
    const fetchUserRequests = useCallback(async (user_id: string) => {
        const { data, error } = await supabase
            .from("visible_requests")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", { ascending: false });

        if (error) throw error;
        return data as Request[];
    }, []);

    // CREATE REQUEST
    const createRequest = useCallback(
        async (payload: NewRequest) => {
            try {
                if (!user) throw new Error("You must be logged in.");

                const { data, error } = await supabase
                    .from("requests")
                    .insert([
                        {
                            ...payload,
                            user_id: user.id,
                            status: REQUEST_STATUS.OPEN,
                        },
                    ])
                    .select()
                    .single();

                if (error) throw error;

                if (data?.id) {
                    supabase.functions.invoke("generate-embedding", {
                        body: { post_id: data.id, type: "request" },
                    });
                }
                
                return { success: true, data };
            } catch (err) {
                console.error("Error creating request:", err);
                return {
                    success: false,
                    error: (err as Error).message || "An unexpected error occurred",
                };
            }
        },
        [user],
    );

    // UPDATE STATUS
    const updateRequestStatus = useCallback(async (id: string, status: RequestStatus) => {
        const { error } = await supabase.from("requests").update({ status }).eq("id", id);

        if (error) throw error;
    }, []);

    // SOFT DELETE
    const deleteRequest = useCallback(async (id: string) => {
        const { error } = await supabase
            .from("requests")
            .update({
                deleted_at: new Date().toISOString(),
                status: REQUEST_STATUS.CANCELLED,
            })
            .eq("id", id);

        if (error) throw error;
    }, []);

    return {
        requests,
        loading,
        error,
        fetchRequests,
        fetchRequest,
        fetchUserRequests,
        createRequest,
        updateRequestStatus,
        deleteRequest,
    };
}
