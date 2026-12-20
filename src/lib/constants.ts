export const SITE_NAME = "RANAJI";
export const SITE_NAME_HI = "राणाजी";
export const SITE_TAGLINE = "A taste born in Mewar.";
export const SITE_TAGLINE_HI = "मेवाड़ का गुलाब शरबत";
export const ORIGIN_LOCATION = "Nathdwara · Mewar, Rajasthan";

export const ORDER_STATUSES = [
  "PendingPayment",
  "Paid",
  "Processing",
  "Dispatched",
  "Delivered",
  "PaymentFailed",
  "Cancelled",
  "RefundPending",
  "Refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PendingPayment: ["Paid", "PaymentFailed", "Cancelled"],
  Paid: ["Processing", "RefundPending", "Cancelled"],
  Processing: ["Dispatched", "RefundPending", "Cancelled"],
  Dispatched: ["Delivered", "RefundPending"],
  Delivered: ["RefundPending"],
  PaymentFailed: ["Cancelled"],
  Cancelled: [],
  RefundPending: ["Refunded"],
  Refunded: [],
};

export const USER_ROLES = [
  "CUSTOMER",
  "WHOLESALER",
  "MARKETER",
  "COMPLIANCE",
  "OPERATOR",
  "ADMIN",
] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ADMIN_ROLES: UserRole[] = ["ADMIN", "OPERATOR", "MARKETER", "COMPLIANCE"];

export const HOSPITALITY_STATUSES = [
  "NEW",
  "CONTACTED",
  "SAMPLE_SENT",
  "TASTING",
  "TRIAL",
  "CONVERTED",
  "CLOSED",
] as const;

export type HospitalityStatus = (typeof HOSPITALITY_STATUSES)[number];

export const BATCH_STATUSES = [
  "DRAFT",
  "RELEASED",
  "QUARANTINED",
  "RECALLED",
] as const;

export type BatchStatus = (typeof BATCH_STATUSES)[number];

// Cookie names
export const COOKIE_ACCESS_TOKEN = "ranaji_at";
export const COOKIE_REFRESH_TOKEN = "ranaji_rt";
export const COOKIE_CART_SESSION = "ranaji_cart";
export const COOKIE_CHAT_SESSION = "ranaji_chat";
export const COOKIE_LOCALE = "ranaji_locale";
export const COOKIE_MARKET = "ranaji_market";
export const COOKIE_CONSENT = "ranaji_consent";

// Token lifetimes
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_TTL_DAYS = 14; // 14 days

// Shipping policy (pilot, configurable)
export const FREE_SHIPPING_THRESHOLD_PAISE = 150000; // ₹1,500
export const STANDARD_SHIPPING_FEE_PAISE = 9900; // ₹99

// Monthly pilot production capacity note (PRD constraint)
export const MONTHLY_CAPACITY_LITRES = 100;
