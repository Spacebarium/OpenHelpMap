import { supabase } from "@/services/supabase";
import { FunctionsHttpError } from "@supabase/supabase-js";
import type { AidType, ParsedEntry } from "@/types/app";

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
