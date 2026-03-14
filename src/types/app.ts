import type { Database } from "./database.types";
import type { AidCategory, RequestUrgency } from "@/constants/enums";
import { AID_CATEGORY } from "@/constants/enums";

export interface GeoJSONPoint {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
}

type RequestRow = Database["public"]["Tables"]["requests"]["Row"];
type RequestInsert = Database["public"]["Tables"]["requests"]["Insert"];

export type Request = Omit<RequestRow, "location"> & {
    location: GeoJSONPoint;
    profiles: { full_name: string } | null;
};

export type NewRequest = Omit<
    RequestInsert,
    "id" | "created_at" | "deleted_at" | "user_id" | "status" | "embedding"
> & {
    location: GeoJSONPoint;
};

export type RequestWithContact = Omit<RequestRow, "location"> & {
    location: GeoJSONPoint;
    profiles: { full_name: string; phone_number: string | null } | null;
};

type OfferRow = Database["public"]["Tables"]["offers"]["Row"];
type OfferInsert = Database["public"]["Tables"]["offers"]["Insert"];

export type Offer = Omit<OfferRow, "location"> & {
    location: GeoJSONPoint;
    profiles: { full_name: string } | null;
};

export type NewOffer = Omit<
    OfferInsert,
    "id" | "created_at" | "deleted_at" | "user_id" | "status" | "embedding"
> & {
    location: GeoJSONPoint;
};

export type OfferWithContact = Omit<OfferRow, "location"> & {
    location: GeoJSONPoint;
    profiles: { full_name: string; phone_number: string | null } | null;
};

type TaskRow = Database["public"]["Tables"]["tasks"]["Row"];
export type Task = TaskRow;

type LinkedRequest = Pick<
    Request,
    "id" | "title" | "category" | "urgency_level" | "location" | "user_id"
> & {
    profiles: { full_name: string; phone_number: string | null } | null;
};

type LinkedOffer = Pick<Offer, "id" | "title" | "category" | "location" | "user_id"> & {
    profiles: { full_name: string; phone_number: string | null } | null;
};

export type ActivityTask = TaskRow & {
    request: LinkedRequest | null;
    offer: LinkedOffer | null;
    responder: { full_name: string; phone_number: string | null } | null;
};

type NotificationRow = Database["public"]["Tables"]["notifications"]["Row"];
export type Notification = NotificationRow;

export type AidType = "request" | "offer";

export interface ParsedEntry {
    title: string;
    description: string;
    category: AidCategory;
    urgency_level?: RequestUrgency;
    is_pickup_allowed?: boolean;
    embedding?: number[];
}

export interface DraftEntry {
    title: string;
    description: string;
    category: AidCategory;
    urgency_level: "low" | "medium" | "high";
    is_pickup_allowed: boolean;
    embedding?: number[];
}

export function emptyDraftEntry(): DraftEntry {
    return {
        title: "",
        description: "",
        category: AID_CATEGORY.FOOD_WATER,
        urgency_level: "medium",
        is_pickup_allowed: false,
    };
}

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export type Profile = ProfileRow;

export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];