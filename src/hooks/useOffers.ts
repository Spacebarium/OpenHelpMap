import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/services/supabase";
import { OFFER_STATUS, type OfferStatus } from "@/constants/enums";
import { useAuth } from "./useAuth";
import type { NewOffer, Offer, OfferWithContact } from "@/types/app";

export function useOffers() {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    // FETCH ALL AVAILABLE OFFERS (with respective username)
    const fetchOffers = useCallback(async (showLoading = true) => {
        try {
            if (showLoading) setLoading(true);
            setError(null);

            const { data, error } = await supabase
                .from("visible_offers") // uses view, excludes soft-deleted
                .select("*, profiles:user_id (full_name)")
                .eq("status", OFFER_STATUS.AVAILABLE)
                .order("created_at", { ascending: false });

            if (error) throw error;
            setOffers((data as Offer[]) || []);
        } catch (err) {
            console.error("Error fetching offers:", err);
            setError((err as Error).message || "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOffers();

        let subscription: ReturnType<typeof supabase.channel>;

        const subscribe = () => {
            subscription = supabase
                .channel(`realtime:public:offers:${Date.now()}`)
                .on("postgres_changes", { event: "*", schema: "public", table: "offers" }, () => {
                    fetchOffers(false);
                })
                .subscribe((status) => {
                    if (status === "CLOSED" || status === "CHANNEL_ERROR") {
                        setTimeout(subscribe, 2000);
                    }
                });
        };

        subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [fetchOffers]);

    // FETCH SINGLE OFFER BY ID (joins profile for contact info display)
    const fetchOffer = useCallback(async (id: string): Promise<OfferWithContact | null> => {
        const { data, error } = await supabase
            .from("visible_offers")
            .select("*, profiles:user_id (full_name, phone_number)")
            .eq("id", id)
            .single();

        if (error) throw error;
        return data as OfferWithContact;
    }, []);

    // FETCH ALL OFFERS CREATED BY USER
    const fetchUserOffers = useCallback(async (user_id: string) => {
        const { data, error } = await supabase
            .from("visible_offers")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", { ascending: false });

        if (error) throw error;
        return data as Offer[];
    }, []);

    // CREATE
    const createOffer = useCallback(
        async (payload: NewOffer) => {
            try {
                if (!user) throw new Error("You must be logged in.");

                const { data, error } = await supabase
                    .from("offers")
                    .insert([
                        {
                            ...payload,
                            user_id: user.id,
                            status: OFFER_STATUS.AVAILABLE,
                        },
                    ])
                    .select()
                    .single();

                if (error) throw error;

                if (data?.id) {
                    supabase.functions.invoke("generate-embedding", {
                        body: { post_id: data.id, type: "offer" },
                    });
                }

                return { success: true, data };
            } catch (err) {
                console.error("Error creating offer:", err);
                return {
                    success: false,
                    error: (err as Error).message || "An unexpected error occurred",
                };
            }
        },
        [user],
    );

    // UPDATE STATUS
    const updateOfferStatus = useCallback(async (id: string, status: OfferStatus) => {
        const { error } = await supabase.from("offers").update({ status }).eq("id", id);

        if (error) throw error;
    }, []);

    // SOFT DELETE
    const deleteOffer = useCallback(async (id: string) => {
        const { error } = await supabase
            .from("offers")
            .update({
                deleted_at: new Date().toISOString(),
                status: OFFER_STATUS.ARCHIVED,
            })
            .eq("id", id);

        if (error) throw error;
    }, []);

    return {
        offers,
        loading,
        error,
        fetchOffers,
        fetchOffer,
        fetchUserOffers,
        createOffer,
        updateOfferStatus,
        deleteOffer,
    };
}
