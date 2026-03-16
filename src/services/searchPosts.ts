import { supabase } from "@/services/supabase";

export async function searchPosts(query: string, type: "request" | "offer"): Promise<string[]> {
    const { data, error } = await supabase.functions.invoke("search-posts", {
        body: { query, type },
    });

    if (error) throw error;
    if (data.error) throw new Error(data.error);

    return data.ids as string[];
}
