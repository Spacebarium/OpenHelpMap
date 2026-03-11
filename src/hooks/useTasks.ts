import { useState, useCallback } from "react";
import { supabase } from "@/services/supabase";
import type { Task } from "@/types/app";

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

    return { respondToRequest, claimOffer, loading, error };
}
