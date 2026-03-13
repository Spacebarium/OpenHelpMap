import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { useAuth } from "./useAuth";
import type { Profile } from "../types/app"; // Use 'import type' for verbatimModuleSyntax

export function useProfile() {
    const { user } = useAuth();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        async function getProfile() {
            setLoading(true);
            const { data, error: fetchError } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (fetchError) {
                setError(fetchError.message);
            } else {
                setProfile(data);
            }
            setLoading(false);
        }

        getProfile();
    }, [user]);

    return { profile, loading, error };
}