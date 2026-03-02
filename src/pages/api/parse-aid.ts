// app/api/parse-aid/route.ts
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { pipeline } from "@xenova/transformers";

// ── Types ────────────────────────────────────────────────────────────────────

type AidType = "request" | "offer";

type Category =
    | "food_water"
    | "medical"
    | "hygiene"
    | "clothing_bedding"
    | "other";

type UrgencyLevel = "low" | "medium" | "high";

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
    status: "open" | "available";
}

// ── Embedding (lazy-loaded, cached across requests in dev) ───────────────────

let embedder: Awaited<ReturnType<typeof pipeline>> | null = null;

async function getEmbedding(text: string): Promise<number[]> {
    if (!embedder) {
        embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    }
    const output = await embedder(text, { pooling: "mean", normalize: true });
    return Array.from(output.data as Float32Array);
}

// ── Gemini prompt ────────────────────────────────────────────────────────────

function buildPrompt(userText: string, aidType: AidType): string {
    const isRequest = aidType === "request";

    const specificField = isRequest
        ? `"urgency_level": "low" | "medium" | "high"  // infer from tone and keywords`
        : `"is_pickup_allowed": true | false  // true if user implies others can come collect`;

    return `You are a disaster relief assistant. A user is creating one or more ${aidType.toUpperCase()}S.

User input: "${userText}"

Your job:
1. Identify every distinct item or need mentioned.
2. Group them by category — create ONE entry per category.
3. If multiple items share a category, combine them into one entry.

For each entry, return:
- "category": exactly one of ["food_water", "medical", "hygiene", "clothing_bedding", "other"]
- "title": short 5–8 word title specific to this category's items
- "description": detailed description of only this category's items (include quantities, details from the input)
- ${specificField}

Return ONLY a valid JSON object — no markdown, no extra text:
{
  "entries": [
    {
      "category": "...",
      "title": "...",
      "description": "...",
      ${isRequest ? '"urgency_level": "..."' : '"is_pickup_allowed": ...'}
    }
  ]
}`;
}

// ── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { text, type, coords } = body as {
            text: string;
            type: AidType;
            coords: [number, number]; // [lat, lng]
        };

        // Validate
        if (!text || !type || !coords) {
            return NextResponse.json(
                { error: "Missing required fields: text, type, coords" },
                { status: 400 }
            );
        }
        if (type !== "request" && type !== "offer") {
            return NextResponse.json(
                { error: "type must be 'request' or 'offer'" },
                { status: 400 }
            );
        }

        // ── Gemini extraction ──────────────────────────────────────────────
        const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
        const model = gemini.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = buildPrompt(text, type);
        const result = await model.generateContent(prompt);
        const rawText = result.response.text().trim();

        // Strip markdown fences if Gemini adds them
        const cleaned = rawText
            .replace(/^```(?:json)?/, "")
            .replace(/```$/, "")
            .trim();

        const parsed: GeminiResponse = JSON.parse(cleaned);

        // ── Build WKT point ────────────────────────────────────────────────
        const [lat, lng] = coords;
        const wktPoint = `POINT(${lng} ${lat})`;

        // ── Assemble final entries ─────────────────────────────────────────
        const entries: ParsedEntry[] = await Promise.all(
            parsed.entries.map(async (entry) => {
                const base: ParsedEntry = {
                    title: entry.title,
                    description: entry.description,
                    category: entry.category,
                    location: wktPoint,
                    status: type === "request" ? "open" : "available",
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

        return NextResponse.json({ entries });
    } catch (err) {
        console.error("[parse-aid] Error:", err);
        return NextResponse.json(
            { error: "Failed to parse input" },
            { status: 500 }
        );
    }
}