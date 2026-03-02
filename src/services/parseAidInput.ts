// lib/parseAidInput.ts
//
// Call this from any TSX file to parse a user's natural language input.
// Returns an array of ParsedEntry objects ready to insert into Supabase.
//
// Usage:
//   const entries = await parseAidInput("I need rice and medicine", "request", [3.1319, 101.6869]);
//   await supabase.from("requests").insert(entries.map(e => ({ ...e, user_id: userId })));

export type AidType = "request" | "offer";

export type Category =
    | "food_water"
    | "medical"
    | "hygiene"
    | "clothing_bedding"
    | "other";

export type UrgencyLevel = "low" | "medium" | "high";

export interface ParsedEntry {
    title: string;
    description: string;
    category: Category;
    urgency_level?: UrgencyLevel;   // present when type === "request"
    is_pickup_allowed?: boolean;    // present when type === "offer"
    location: string;               // WKT: "POINT(lng lat)"
    embedding?: number[];           // 384-dim vector, only when category === "other"
    status: "open" | "available";
}

interface ParseAidResponse {
    entries: ParsedEntry[];
}

/**
 * Parse a natural language aid description into structured database-ready entries.
 *
 * @param text    - Raw user input, e.g. "Urgently need 10kg rice and clothes"
 * @param type    - "request" (needs help) or "offer" (providing help)
 * @param coords  - [latitude, longitude] selected by the user on the map
 * @returns       Array of ParsedEntry objects, one per detected category
 *
 * @example
 * // Single category
 * const entries = await parseAidInput("Need clean water", "request", [3.13, 101.68]);
 * // entries.length === 1
 *
 * @example
 * // Multiple categories → multiple entries
 * const entries = await parseAidInput("Need rice and medicine urgently", "request", [3.13, 101.68]);
 * // entries.length === 2  (food_water + medical)
 */
export async function parseAidInput(
    text: string,
    type: AidType,
    coords: [number, number]
): Promise<ParsedEntry[]> {
    const response = await fetch("/api/parse-aid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, type, coords }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(error.error ?? `Request failed with status ${response.status}`);
    }

    const data: ParseAidResponse = await response.json();
    return data.entries;
}