import { supabase } from "@/services/supabase";
import type { AidCategory, RequestUrgency } from "@/constants/enums";
import { FunctionsHttpError } from "@supabase/supabase-js";

type AidType = "request" | "offer";

export interface ParsedEntry {
    title: string;
    description: string;
    category: AidCategory;
    urgency_level?: RequestUrgency;
    is_pickup_allowed?: boolean;
    embedding?: number[];
}

export async function parseAidInput(text: string, type: AidType): Promise<ParsedEntry[]> {
    const { data, error } = await supabase.functions.invoke("parse-post", {
        body: { text, type },
    });

    if (error && error instanceof FunctionsHttpError) {
        const errorMessage = await error.context.json();
        console.log("Function returned an error", errorMessage);
    } else if (error) throw error;
    if (data.error) throw new Error(data.error);

    return data.entries as ParsedEntry[];
}
