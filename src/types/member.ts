import type { FlowSession } from "@/lib/flowSession";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "expired"
  | "none"
  | string;

export interface MemberDoc {
  onboardingCompleted?: boolean;
  entitlementActive?: boolean;
  isDev?: boolean;
  subscriptionStatus?: SubscriptionStatus;
  isTrial?: boolean;
  /** Ya usó los 7 días gratis sin tarjeta (email SendPulse). */
  freeAccessClaimedAt?: { seconds: number; nanoseconds: number } | Date | string | null;
  /** Ya se envió PaywallViewed a SendPulse (idempotencia). */
  sendpulsePaywallViewedAt?: { seconds: number; nanoseconds: number } | Date | string | null;
  hasStartedTrial?: boolean;
  currentPeriodEndsAt?: { seconds: number; nanoseconds: number } | Date | string;
  email?: string;
  promoDiscountCode?: string;
  promoDiscountPercent?: number;
  displayName?: string;
  birthDate?: string;
  age?: number;
  primarySport?: string;
  sport?: string;
  sportType?: string;
  skillLevel?: string;
  gender?: string;
  currentPlanRefs?: string[];
  /** Afiliado Basic: `commission` | `discount` | `hybrid`. */
  affiliateOfferType?: string | null;
  /** % de descuento en app (p. ej. 25). */
  affiliateDiscountPercent?: number | null;
  createdAt?: { seconds: number; nanoseconds: number } | Date | string;
  updatedAt?: { seconds: number; nanoseconds: number } | Date | string;
}

export interface SubscriptionStatusResponse {
  entitlementActive: boolean;
  isDev: boolean;
  subscriptionStatus?: SubscriptionStatus;
  productId?: string;
  store?: string;
  isTrial?: boolean;
  currentPeriodEndsAt?: string;
}

export type AppFlowStep =
  | "onboarding"
  | "training"
  | "auth"
  | "paywall"
  | "download";

export function getAppFlowStep(
  member: MemberDoc | null | undefined,
  session: FlowSession,
  isAuthenticated: boolean
): AppFlowStep {
  if (!isAuthenticated) {
    return "auth";
  }

  if (member?.entitlementActive === true || member?.isDev === true) {
    return "download";
  }

  const onboardingDone =
    member?.onboardingCompleted === true || session.questionnaireCompleted === true;

  if (!onboardingDone) {
    return "onboarding";
  }

  if (!session.trainingViewed) {
    return "training";
  }

  if (shouldShowPaywall(member)) {
    return "paywall";
  }

  return "paywall";
}

export function shouldShowPaywall(member: MemberDoc | null | undefined): boolean {
  return (
    member?.onboardingCompleted === true &&
    member?.entitlementActive !== true &&
    member?.isDev !== true
  );
}
