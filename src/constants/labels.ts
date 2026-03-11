import { AID_CATEGORY, type RequestUrgency, type AidCategory } from "./enums";

export const CATEGORY_LABELS: Record<AidCategory, string> = {
    [AID_CATEGORY.FOOD_WATER]: "Food & Water",
    [AID_CATEGORY.MEDICAL]: "Medical Supplies",
    [AID_CATEGORY.HYGIENE]: "Hygiene & Sanitation",
    [AID_CATEGORY.CLOTHING_BEDDING]: "Clothing & Bedding",
    [AID_CATEGORY.OTHER]: "Other",
};

export const URGENCY_COLOURS: Record<RequestUrgency, string> = {
    low: "#eab308",
    medium: "#f97316",
    high: "#ef4444",
};

export const URGENCY_LABELS: Record<RequestUrgency, string> = {
    low: "Low",
    medium: "Medium",
    high: "Urgent",
};
