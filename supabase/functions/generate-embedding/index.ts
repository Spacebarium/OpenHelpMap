import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type PostType = "request" | "offer";

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { post_id, type } = await req.json();

        if (!post_id || !type) {
            return json({ error: "Missing post_id or type" }, 400);
        }

        const serviceClient = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        );

        // --- Fetch post ---
        const table = (type as PostType) === "request" ? "requests" : "offers";
        const { data: post, error: fetchError } = await serviceClient
            .from(table)
            .select("title, description")
            .eq("id", post_id)
            .single();

        if (fetchError || !post) return json({ error: "Post not found" }, 404);

        // --- Generate embedding ---
        const session = new Supabase.ai.Session("gte-small");
        const embedding = (await session.run(`${post.title} ${post.description}`, {
            mean_pool: true,
            normalize: true,
        })) as number[];

        // --- Store embedding ---
        const { error: updateError } = await serviceClient
            .from(table)
            .update({ embedding: JSON.stringify(embedding) })
            .eq("id", post_id);

        if (updateError) throw updateError;

        return json({ success: true }, 200);
    } catch (err) {
        console.error("generate-embedding error:", err);
        return json({ error: (err as Error).message ?? "Unexpected error" }, 500);
    }
});

function json(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}
