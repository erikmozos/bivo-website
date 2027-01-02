import { APP_STORE_URL, GOOGLE_PLAY_URL } from "./storeLinks";

export const RC_API_KEY = import.meta.env.VITE_REVENUECAT_API_KEY ?? "";
export const RC_OFFERING_ID = "default";
/** Offering Basic −25% para afiliados `affiliateOfferType === 'discount'`. */
export const RC_OFFERING_AFFILIATE_DISCOUNT = "affiliate_discount";
/** Offering afiliado Basic híbrido −15% (+ comisión coach). */
export const RC_OFFERING_AFFILIATE_HYBRID = "affiliate_hybrid";
export const RC_ENTITLEMENT_ID = "premium";

export const RC_PACKAGES = {
  monthly: "$rc_monthly",
  quarterly: "$rc_three_month",
  annual: "$rc_annual",
} as const;

export const PRODUCT_IDS = {
  monthly: "bivo_monthly",
  quarterly: "bivo_quarterly",
  annual: "bivo_yearly",
} as const;

export const FIREBASE_PROJECT_ID =
  import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "bivo-6b26a";
export const FUNCTIONS_REGION = "europe-west1";

export const FN_GET_SUBSCRIPTION_STATUS = "getSubscriptionStatus";
export const FN_REDEEM_PROMO_CODE = "redeemPromoCode";
/** Reconcilia compra Stripe huérfana → RevenueCat (auto-heal paywall web). */
export const FN_SYNC_MY_WEB_SUBSCRIPTION = "syncMyWebSubscription";
/** Dispara evento SendPulse PaywallViewed + token 7 días. */
export const FN_REPORT_PAYWALL_VIEWED = "reportPaywallViewed";
export const FN_GENERATE_PLAN = "generatePlan";
/** Vincula invites de coach pending por email (igual que la app). */
export const FN_CLAIM_PENDING_COACH_INVITES = "claimPendingCoachInvites";
export const FN_SEND_META_WEB_CONVERSION = "sendMetaWebConversion";

export const COLLECTION_MEMBERS = "members";

export const TRIAL_DAYS = 7;

export { APP_STORE_URL, GOOGLE_PLAY_URL };

export type PlanKey = keyof typeof RC_PACKAGES;
