import { useState, useCallback, useEffect } from "react";
import { useAuth } from "./useAuth";
import { supabase } from "@/services/supabase";
import type { Profile, ProfileUpdate } from "@/types/app";

export function useProfile() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    const fetchProfile = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        setError(null);
        const { data, error: fetchError } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        if (fetchError) setError(fetchError.message);
        else setProfile(data as Profile);
        setLoading(false);
    }, [user]);

    const updateProfile = useCallback(
        async (updates: ProfileUpdate) => {
            if (!user) return { success: false, error: "Not authenticated" };
            const { error } = await supabase
                .from("profiles")
                .update({ ...updates, updated_at: new Date().toISOString() })
                .eq("id", user.id);

            if (error) return { success: false, error: error.message };
            await fetchProfile();
            return { success: true };
        },
        [user, fetchProfile],
    );

    const uploadAvatar = useCallback(
        async (file: File) => {
            if (!user) return { success: false, error: "Not authenticated" };

            const path = `${user.id}.jpg`;

            const { error: uploadError } = await supabase.storage
                .from("avatars")
                .upload(path, file, { upsert: true, contentType: file.type });

            if (uploadError) return { success: false, error: uploadError.message };

            const { error: updateError } = await supabase
                .from("profiles")
                .update({ avatar_url: path })
                .eq("id", user.id);

            if (updateError) return { success: false, error: updateError.message };

            await fetchProfile();
            return { success: true };
        },
        [user, fetchProfile],
    );

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchProfile();
    }, [fetchProfile]);

    return { profile, loading, error, updateProfile, refetch: fetchProfile, uploadAvatar };
}
