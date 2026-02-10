import { AID_CATEGORY, REQUEST_URGENCY, type RequestUrgency, type AidCategory } from "./enums";

export const CATEGORY_LABELS: Record<AidCategory, string> = {
    [AID_CATEGORY.FOOD_WATER]: "Food & Water",
    [AID_CATEGORY.MEDICAL]: "Medical Supplies",
    [AID_CATEGORY.HYGIENE]: "Hygiene & Sanitation",
    [AID_CATEGORY.CLOTHING_BEDDING]: "Clothing & Bedding",
    [AID_CATEGORY.EQUIPMENT]: "Tools & Equipment",
    [AID_CATEGORY.CLEANING]: "Cleanup Supplies",
    [AID_CATEGORY.TRANSPORT]: "Transport & Fuel",
    [AID_CATEGORY.RESCUE]: "Rescue & Evacuation",
    [AID_CATEGORY.OTHER]: "Other",
};

// pill colours (temp)
export const URGENCY_COLOURS: Record<RequestUrgency, string> = {
    [REQUEST_URGENCY.LOW]: "bg-blue-100 text-blue-800",
    [REQUEST_URGENCY.MEDIUM]: "bg-yellow-100 text-yellow-800",
    [REQUEST_URGENCY.HIGH]: "bg-red-100 text-red-800",
};
