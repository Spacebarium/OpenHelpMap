import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        // --- Auth ---
        const authHeader = req.headers.get("Authorization");
        if (!authHeader) {
            return json({ error: "Missing authorization header" }, 401);
        }

        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_ANON_KEY")!,
            { global: { headers: { Authorization: authHeader } } },
        );

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return json({ error: "Unauthorized" }, 401);
        }

        // --- Parse body ---
        const body = await req.json();
        const { request_id, offer_id } = body ?? {};

        if ((!request_id && !offer_id) || (request_id && offer_id)) {
            return json({ error: "Provide exactly one of request_id or offer_id" }, 400);
        }

        // --- Service role client for privileged operations ---
        const serviceClient = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        );

        // --- Ownership guard ---
        if (request_id) {
            const { data: request, error } = await serviceClient
                .from("requests")
                .select("user_id, status")
                .eq("id", request_id)
                .single();

            if (error || !request) return json({ error: "Request not found" }, 404);
            if (request.user_id === user.id)
                return json({ error: "Cannot respond to your own request" }, 403);
            if (request.status !== "open") return json({ error: "Request is no longer open" }, 409);
        } else {
            const { data: offer, error } = await serviceClient
                .from("offers")
                .select("user_id, status")
                .eq("id", offer_id)
                .single();

            if (error || !offer) return json({ error: "Offer not found" }, 404);
            if (offer.user_id === user.id)
                return json({ error: "Cannot claim your own offer" }, 403);
            if (offer.status !== "available")
                return json({ error: "Offer is no longer available" }, 409);
        }

        // --- Create task atomically via RPC ---
        const rpcName = request_id ? "create_task_for_request" : "create_task_for_offer";
        const rpcArgs = request_id
            ? { p_request_id: request_id, p_responder_id: user.id }
            : { p_offer_id: offer_id, p_responder_id: user.id };

        const { data: taskId, error: rpcError } = await serviceClient.rpc(rpcName, rpcArgs);

        if (rpcError) throw rpcError;

        // --- Fetch created task to return full record ---
        const { data: task, error: fetchError } = await serviceClient
            .from("tasks")
            .select("*")
            .eq("id", taskId)
            .single();

        if (fetchError) throw fetchError;

        return json({ task }, 201);
    } catch (err) {
        console.error("create-task error:", err);
        return json({ error: (err as Error).message ?? "Unexpected error" }, 500);
    }
});

function json(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}
