import { supabase } from "@/services/supabase";

export function getAvatarUrl(path: string | null): string | null {
    if (!path) return null;
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    return `${data.publicUrl}?t=${Date.now()}`;
}
