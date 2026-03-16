import { supabase } from "@/services/supabase";

export function getAvatarUrl(path: string | null): string | null {
    console.log("ENV CHECK:", {
        url: import.meta.env.VITE_SUPABASE_URL,
        key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
    });
    
    if (!path) return null;
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    return `${data.publicUrl}?t=${Date.now()}`;
}
