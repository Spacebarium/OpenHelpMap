import { GoogleGenerativeAI } from "npm:@google/generative-ai";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type AidType = "request" | "offer";
type Category = "food_water" | "medical" | "hygiene" | "clothing_bedding" | "other";
type UrgencyLevel = "low" | "medium" | "high";

interface GeminiEntry {
    title: string;
    description: string;
    category: Category;
    urgency_level?: UrgencyLevel;
    is_pickup_allowed?: boolean;
}

interface GeminiResponse {
    entries: GeminiEntry[];
}

export interface ParsedEntry {
    title: string;
    description: string;
    category: Category;
    urgency_level?: UrgencyLevel;
    is_pickup_allowed?: boolean;
    embedding?: number[];
}

function buildPrompt(userText: string, aidType: AidType): string {
    const specificField =
        aidType === "request"
            ? `"urgency_level": "low" | "medium" | "high"  // infer from tone`
            : `"is_pickup_allowed": true | false  // true if user implies others can directly collect from their location`;

    return `You are a disaster relief assistant. A user is creating one or more ${aidType.toUpperCase()}S.

User input: "${userText}"

Your job:
1. Identify every distinct item or need mentioned.
2. Group them by category — create ONE entry per category.
3. If multiple items share a category, combine them into one entry.

For each entry, return:
- "category": exactly one of ["food_water", "medical", "hygiene", "clothing_bedding", "other"]
- "title": 5–8 words maximum, no filler words
- "description": 1 sentence maximum, only the essential details, keep it concise
- ${specificField}

Return a valid JSON object with an "entries" array.`;
}

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { text, type } = await req.json();

        if (!text || !type) {
            return json({ error: "Missing text or type" }, 400);
        }

        if (text.length > 500) {
            return json({ error: "Input too long" }, 400);
        }

        // --- Gemini ---
        const apiKey = Deno.env.get("GEMINI_API_KEY");
        if (!apiKey) throw new Error("Missing GEMINI_API_KEY secret");

        const gemini = new GoogleGenerativeAI(apiKey);
        const model = gemini.getGenerativeModel({
            model: "gemini-3.1-flash-lite-preview",
            generationConfig: { responseMimeType: "application/json" },
        });

        const result = await model.generateContent(buildPrompt(text, type));
        const rawText = result.response.text().trim();

        let parsed: GeminiResponse;
        try {
            const cleaned = rawText.replace(/^```json\s*|```$/g, "").trim();
            parsed = JSON.parse(cleaned);
        } catch {
            throw new Error("AI returned invalid JSON");
        }

        if (!parsed || !Array.isArray(parsed.entries)) {
            throw new Error("AI did not return an entries array");
        }

        // --- Embeddings (only for "other" category) ---
        const session = new Supabase.ai.Session("gte-small");

        const entries: ParsedEntry[] = await Promise.all(
            parsed.entries.map(async (entry) => {
                const base: ParsedEntry = {
                    title: entry.title,
                    description: entry.description,
                    category: entry.category,
                };

                if (type === "request") {
                    base.urgency_level = entry.urgency_level ?? "medium";
                } else {
                    base.is_pickup_allowed = entry.is_pickup_allowed ?? false;
                }

                if (entry.category === "other") {
                    base.embedding = (await session.run(`${entry.title} ${entry.description}`, {
                        mean_pool: true,
                        normalize: true,
                    })) as number[];
                }

                return base;
            }),
        );

        return json({ entries }, 200);
    } catch (err) {
        console.error("parse-post error:", err);
        return json({ error: (err as Error).message ?? "Unexpected error" }, 500);
    }
});

function json(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}
