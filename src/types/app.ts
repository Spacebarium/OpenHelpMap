import type { Database } from "./database.types";

export interface GeoJSONPoint {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
}

type RequestRow = Database["public"]["Tables"]["requests"]["Row"];
type RequestInsert = Database["public"]["Tables"]["requests"]["Insert"];

export type Request = Omit<RequestRow, "location"> & {
    location: GeoJSONPoint;
};

export type NewRequest = Omit<RequestInsert, "id" | "created_at" | "user_id" | "status"> & {
    location: GeoJSONPoint;
};

export type NewRequestPayload = Omit<NewRequest, "id" | "created_at" | "user_id" | "status">;


type OfferRow = Database["public"]["Tables"]["offers"]["Row"];
type OfferInsert = Database["public"]["Tables"]["offers"]["Insert"];

export type Offer = Omit<OfferRow, "location"> & {
    location: GeoJSONPoint;
};

export type NewOffer = Omit<OfferInsert, "id" | "created_at" | "user_id"> & {
    location: GeoJSONPoint;
};

export type NewOfferPayload = Omit<NewOffer, "id" | "created_at" | "user_id" | "status">;

// 1. Get the raw Row type from your database schema
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

// 2. Export it as a clean "Profile" type for your components to use
export type Profile = ProfileRow;

// 3. Optional: If you need a type for updating profiles later
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];