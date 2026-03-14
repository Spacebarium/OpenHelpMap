import { supabase } from "@/services/supabase";

export function getAvatarUrl(path: string | null): string | null {
    if (!path) return null;
    return supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
}
