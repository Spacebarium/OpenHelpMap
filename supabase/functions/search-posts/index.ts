import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type PostType = "request" | "offer";

const session = new Supabase.ai.Session("gte-small");

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { query, type } = await req.json();

        if (!query || !type) {
            return json({ error: "Missing query or type" }, 400);
        }

        if (query.length > 200) {
            return json({ error: "Query too long" }, 400);
        }

        // --- Generate embedding for the query ---
        const embedding = (await session.run(query, {
            mean_pool: true,
            normalize: true,
        })) as number[];

        // --- Search by cosine similarity ---
        const serviceClient = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        );

        const table = (type as PostType) === "request" ? "visible_requests" : "visible_offers";
        const statusFilter = type === "request" ? "open" : "available";

        const { data, error } = await serviceClient.rpc("match_posts", {
            p_table: table,
            p_embedding: JSON.stringify(embedding),
            p_match_count: 20,
            p_status: statusFilter,
        });

        if (error) throw error;

        return json({ ids: (data ?? []).map((r: { id: string }) => r.id) }, 200);
    } catch (err) {
        console.error("search-posts error:", err);
        return json({ error: (err as Error).message ?? "Unexpected error" }, 500);
    }
});

function json(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}
