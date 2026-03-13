import { GoogleGenerativeAI } from "@google/generative-ai";
import { pipeline } from "@xenova/transformers";

// ── Types ────────────────────────────────────────────────────────────────────

export type AidType = "request" | "offer";

export type Category =
    | "food_water"
    | "medical"
    | "hygiene"
    | "clothing_bedding"
    | "other";

export type UrgencyLevel = "low" | "medium" | "high";

interface GeminiEntry {
    category: Category;
    title: string;
    description: string;
    urgency_level?: UrgencyLevel; // requests only
    is_pickup_allowed?: boolean;  // offers only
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
    location: string;             // WKT e.g. "POINT(101.6869 3.1319)"
    embedding?: number[];         // 384-dim, only when category === "other"
}

// ── Embedding (lazy-loaded in the browser) ───────────────────────────────────

// Fix: Use a promise-based guard to prevent race conditions when multiple
// "other" category entries trigger getEmbedding concurrently.
let embedderPromise: Promise<any> | null = null;

async function getEmbedderInstance(): Promise<any> {
    if (!embedderPromise) {
        embedderPromise = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    }
    return embedderPromise;
}

async function getEmbedding(text: string): Promise<number[]> {
    const embedder = await getEmbedderInstance();
    const output = await embedder(text, { pooling: "mean", normalize: true });
    return Array.from(output.data as Float32Array);
}

// ── Gemini Prompt Builder ────────────────────────────────────────────────────

function buildPrompt(userText: string, aidType: AidType): string {
    const isRequest = aidType === "request";

    const specificField = isRequest
        ? `"urgency_level": "low" | "medium" | "high"  // infer from tone`
        : `"is_pickup_allowed": true | false  // true if user implies others can collect`;

    return `You are a disaster relief assistant. A user is creating one or more ${aidType.toUpperCase()}S.

User input: "${userText}"

Your job:
1. Identify every distinct item or need mentioned.
2. Group them by category — create ONE entry per category.
3. If multiple items share a category, combine them into one entry.

For each entry, return:
- "category": exactly one of ["food_water", "medical", "hygiene", "clothing_bedding", "other"]
- "title": 5–8 words maximum, no filler words
- "description": 1 sentences maximum, only the essential details, keep it concise
- ${specificField}

Return a valid JSON object with an "entries" array.`;
}

// ── Main Function ────────────────────────────────────────────────────────────

export async function parseAidInput(
    text: string,
    type: AidType,
    coords: [number, number]
): Promise<ParsedEntry[]> {

    // 1. Get the API key from Vite environment variables (Safe local method)
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("Missing VITE_GEMINI_API_KEY in the .env file. Please check your setup.");
    }

    // 2. Setup Gemini AI in JSON mode
    const gemini = new GoogleGenerativeAI(apiKey);
    const model = gemini.getGenerativeModel({
        model: "gemini-3-flash-preview",
        generationConfig: { responseMimeType: "application/json" }
    });

    // 3. Send data to AI and wait for the answer
    const prompt = buildPrompt(text, type);
    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();

    // 4. Check if the AI returned proper data
    // Fix: strip possible markdown code fences before parsing
    let parsed: GeminiResponse;
    try {
        const cleaned = rawText.replace(/^```json\s*|```$/g, "").trim();
        parsed = JSON.parse(cleaned);
    } catch (error) {
        console.error("Failed to parse JSON:", rawText);
        throw new Error("AI returned invalid data format");
    }

    if (!parsed || !Array.isArray(parsed.entries)) {
        throw new Error("AI did not return an array of entries");
    }

    // 5. Build the final data objects ready for the Supabase database
    const [lat, lng] = coords;
    const wktPoint = `POINT(${lng} ${lat})`;

    const entries: ParsedEntry[] = await Promise.all(
        parsed.entries.map(async (entry) => {
            const base: ParsedEntry = {
                title: entry.title,
                description: entry.description,
                category: entry.category,
                location: wktPoint,
            };

            if (type === "request") {
                base.urgency_level = entry.urgency_level ?? "medium";
            } else {
                base.is_pickup_allowed = entry.is_pickup_allowed ?? false;
            }

            // Only generate embedding when category is "other"
            if (entry.category === "other") {
                base.embedding = await getEmbedding(
                    `${entry.title} ${entry.description}`
                );
            }

            return base;
        })
    );

    return entries;
}