import { useState, useEffect, useCallback } from "react";
import { supabase } from "../services/supabase";
import { type Database } from "../types/database.types";
import { OFFER_STATUS, type OfferStatus } from "../constants/enums";
import { useAuth } from "./useAuth";

type Offer = Database["public"]["Tables"]["offers"]["Row"];
type NewOffer = Database["public"]["Tables"]["offers"]["Insert"];
export type NewOfferPayload = Omit<NewOffer, "id" | "created_at" | "user_id" | "status">;

export function useOffers() {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    // FETCH ALL AVAILABLE OFFERS
    const fetchOffers = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const { data, error } = await supabase
                .from("offers")
                .select("*")
                .eq("status", OFFER_STATUS.AVAILABLE)
                .order("created_at", { ascending: false });

            if (error) throw error;
            setOffers(data || []);
        } catch (err) {
            console.error("Error fetching offers:", err);
            setError((err as Error).message || "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOffers();

        const subscription = supabase
            .channel("public:offers")
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "offers" },
                (payload) => {
                    console.log("Real-time offer update!", payload);
                    fetchOffers();
                },
            )
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [fetchOffers]);

    // GET SINGLE OFFER BY ID
    const getOffer = useCallback(async (id: string) => {
        const { data, error } = await supabase
            .from("offers")
            .select(`*, profiles:user_id (full_name, phone_number)`)
            .eq("id", id)
            .single();

        if (error) throw error;
        return data;
    }, []);

    // 4CREATE
    const createOffer = useCallback(
        async (payload: NewOfferPayload) => {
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
                return { success: true, data };
            } catch (err) {
                console.error("Error creating offer:", err);
                return {
                    success: false,
                    error: (err as Error).message || "Failed to create offer",
                };
            }
        },
        [user],
    );

    // UPDATE
    const updateOfferStatus = useCallback(async (id: string, status: OfferStatus) => {
        const { error } = await supabase.from("offers").update({ status }).eq("id", id);

        if (error) throw error;
    }, []);

    return {
        offers,
        loading,
        error,
        fetchOffers,
        getOffer,
        createOffer,
        updateOfferStatus,
    };
}
