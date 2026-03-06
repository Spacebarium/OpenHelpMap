export const REQUEST_STATUS = {
    OPEN: "open",
    IN_PROGRESS: "in_progress",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
} as const;

export type RequestStatus = (typeof REQUEST_STATUS)[keyof typeof REQUEST_STATUS];

export const REQUEST_URGENCY = {
    LOW: "low",
    MEDIUM: "medium",
    HIGH: "high",
} as const;

export type RequestUrgency = (typeof REQUEST_URGENCY)[keyof typeof REQUEST_URGENCY];

export const OFFER_STATUS = {
    AVAILABLE: "available",
    CLAIMED: "claimed",
    COLLECTED: "collected",
    ARCHIVED: "archived",
} as const;

export type OfferStatus = (typeof OFFER_STATUS)[keyof typeof OFFER_STATUS];

export const TASK_STATUS = {
    ACTIVE: "active",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

export const AID_CATEGORY = {
    FOOD_WATER: "food_water",
    MEDICAL: "medical",
    HYGIENE: "hygiene",
    CLOTHING_BEDDING: "clothing_bedding",
    OTHER: "other",
} as const;

export type AidCategory = (typeof AID_CATEGORY)[keyof typeof AID_CATEGORY];
