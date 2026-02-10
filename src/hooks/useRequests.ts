import { useState, useEffect, useCallback } from "react";
import { supabase } from "../services/supabase";
import { type Database } from "../types/database.types";
import { REQUEST_STATUS, type RequestStatus } from "../constants/enums";
import { useAuth } from "./useAuth";

type Request = Database["public"]["Tables"]["requests"]["Row"];
type NewRequest = Database["public"]["Tables"]["requests"]["Insert"];
export type NewRequestPayload = Omit<NewRequest, "id" | "created_at" | "user_id" | "status">;

export function useRequests() {
    const [requests, setRequests] = useState<Request[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    // FETCH ALL OPEN REQUESTS
    const fetchRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const { data, error } = await supabase
                .from("requests")
                .select("*")
                .eq("status", REQUEST_STATUS.OPEN)
                .order("created_at", { ascending: false });

            if (error) throw error;
            setRequests(data || []);
        } catch (err) {
            console.error("Error fetching requests:", err);
            setError((err as Error).message || "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRequests();

        const subscription = supabase
            .channel("public:requests")
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "requests" },
                (payload) => {
                    console.log("Real-time change received!", payload);
                    fetchRequests(); // refresh the list on any change
                },
            )
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [fetchRequests]);

    // FETCH SINGLE REQUEST BY ID
    const getRequest = useCallback(async (id: string) => {
        const { data, error } = await supabase
            .from("requests")
            .select(`*, profiles:user_id (full_name, phone_number)`) // join with profiles to get name/phone
            .eq("id", id)
            .single();

        if (error) throw error;
        return data;
    }, []);

    // CREATE
    const createRequest = useCallback(
        async (payload: NewRequestPayload) => {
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

    // UPDATE
    const updateRequestStatus = useCallback(async (id: string, status: RequestStatus) => {
        const { error } = await supabase.from("requests").update({ status }).eq("id", id);
        
        if (error) throw error;
    }, []);

    return {
        requests,
        loading,
        error,
        fetchRequests,
        getRequest,
        createRequest,
        updateRequestStatus,
    };
}
