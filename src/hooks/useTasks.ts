import { useState, useCallback } from "react";
import { supabase } from "@/services/supabase";
import type { Task } from "@/types/app";
import { REQUEST_STATUS, OFFER_STATUS } from "@/constants/enums";

interface TaskResult {
    success: boolean;
    task?: Task;
    error?: string;
}

export function useTasks() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const respondToRequest = useCallback(async (request_id: string): Promise<TaskResult> => {
        setLoading(true);
        setError(null);
        try {
            const {
                data: { session },
            } = await supabase.auth.getSession();
            const { data, error } = await supabase.functions.invoke("create-task", {
                body: { request_id },
                headers: { Authorization: `Bearer ${session?.access_token}` },
            });

            if (error) throw error;
            if (data.error) throw new Error(data.error);

            return { success: true, task: data.task };
        } catch (err) {
            const message = (err as Error).message ?? "Unexpected error";
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    }, []);

    const claimOffer = useCallback(async (offer_id: string): Promise<TaskResult> => {
        setLoading(true);
        setError(null);
        try {
            const {
                data: { session },
            } = await supabase.auth.getSession();
            const { data, error } = await supabase.functions.invoke("create-task", {
                body: { offer_id },
                headers: { Authorization: `Bearer ${session?.access_token}` },
            });

            if (error) throw error;
            if (data.error) throw new Error(data.error);

            return { success: true, task: data.task };
        } catch (err) {
            const message = (err as Error).message ?? "Unexpected error";
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    }, []);

    const markRequestDone = useCallback(async (request_id: string): Promise<TaskResult> => {
    setLoading(true);
    setError(null);
    try {
        const { error } = await supabase
            .from("tasks")
            .update({ status: "completed", completed_at: new Date().toISOString() })
            .eq("request_id", request_id)
            .eq("status", "active");

        if (error) throw error;

        await supabase
            .from("requests")
            .update({ status: REQUEST_STATUS.COMPLETED })
            .eq("id", request_id);

        return { success: true };
    } catch (err) {
        const message = (err as Error).message ?? "Unexpected error";
        setError(message);
        return { success: false, error: message };
    } finally {
        setLoading(false);
    }
}, []);

const markOfferDone = useCallback(async (offer_id: string): Promise<TaskResult> => {
    setLoading(true);
    setError(null);
    try {
        const { error } = await supabase
            .from("tasks")
            .update({ status: "completed", completed_at: new Date().toISOString() })
            .eq("offer_id", offer_id)
            .eq("status", "active");

        if (error) throw error;

        await supabase
            .from("offers")
            .update({ status: OFFER_STATUS.COLLECTED })
            .eq("id", offer_id);

        return { success: true };
    } catch (err) {
        const message = (err as Error).message ?? "Unexpected error";
        setError(message);
        return { success: false, error: message };
    } finally {
        setLoading(false);
    }
}, []);

    return { respondToRequest, claimOffer, markRequestDone, markOfferDone, loading, error };
}
