import { httpsCallable } from "firebase/functions";
import { doc, getDoc, onSnapshot, type Unsubscribe } from "firebase/firestore";
import { db, functions } from "./firebase";
import {
  COLLECTION_MEMBERS,
  FN_GET_SUBSCRIPTION_STATUS,
  FN_REDEEM_PROMO_CODE,
  FN_REPORT_PAYWALL_VIEWED,
  FN_SYNC_MY_WEB_SUBSCRIPTION,
} from "./config";
import type { MemberDoc, SubscriptionStatusResponse } from "@/types/member";

export type RedeemPromoResult = {
  success: boolean;
  type?: "free_access" | "subscription_discount";
  code?: string;
  discountPercent?: number;
  message?: string;
};

export async function redeemPromoCode(code: string): Promise<RedeemPromoResult> {
  const callable = httpsCallable<{ code: string }, RedeemPromoResult>(
    functions,
    FN_REDEEM_PROMO_CODE
  );
  const result = await callable({ code: code.trim().toUpperCase() });
  return result.data;
}

export function promoCallableErrorCode(err: unknown): string {
  if (typeof err === "object" && err && "code" in err) {
    return String((err as { code: string }).code);
  }
  return "";
}

/** SendPulse PaywallViewed + token de activación 7 días. Best-effort. */
export async function reportPaywallViewed(): Promise<void> {
  const callable = httpsCallable<Record<string, never>, { success?: boolean }>(
    functions,
    FN_REPORT_PAYWALL_VIEWED
  );
  await callable({});
}

/** Si Stripe cobró pero RC no activó, importa la sub en RevenueCat. */
export async function syncMyWebSubscription() {
  const callable = httpsCallable<
    Record<string, never>,
    { success: boolean; synced?: boolean; alreadyActive?: boolean; message?: string }
  >(functions, FN_SYNC_MY_WEB_SUBSCRIPTION);
  const result = await callable({});
  return result.data;
}

export async function getSubscriptionStatus(): Promise<SubscriptionStatusResponse> {
  const callable = httpsCallable<Record<string, never>, SubscriptionStatusResponse>(
    functions,
    FN_GET_SUBSCRIPTION_STATUS
  );
  const result = await callable({});
  return result.data;
}

function isPremiumMember(data: MemberDoc | undefined): boolean {
  return data?.entitlementActive === true || data?.isDev === true;
}

/**
 * Espera a que el webhook de RevenueCat actualice `members/{uid}.entitlementActive`.
 * Hace polling de `getSubscriptionStatus` como fallback (handoff backend).
 * Si agota el timeout, intenta `syncMyWebSubscription` (Stripe → RC) y espera un poco más.
 */
export function waitForEntitlementActive(
  uid: string,
  timeoutMs = 30000
): Promise<MemberDoc> {
  return new Promise((resolve, reject) => {
    const ref = doc(db, COLLECTION_MEMBERS, uid);
    let settled = false;
    let unsubscribe: Unsubscribe | null = null;
    let pollInterval: ReturnType<typeof setInterval> | null = null;
    let healAttempted = false;

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      if (pollInterval) clearInterval(pollInterval);
      unsubscribe?.();
    };

    const finish = (data: MemberDoc) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(data);
    };

    const fail = (error: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };

    const pollStatus = async () => {
      try {
        const status = await getSubscriptionStatus();
        if (status.entitlementActive || status.isDev) {
          const snap = await getDoc(ref);
          const data = (snap.data() as MemberDoc | undefined) ?? {
            entitlementActive: status.entitlementActive,
            isDev: status.isDev,
            subscriptionStatus: status.subscriptionStatus,
            isTrial: status.isTrial,
          };
          finish(data);
        }
      } catch {
        // Ignorar errores transitorios del callable
      }
    };

    const tryHealFromStripe = async () => {
      if (healAttempted || settled) return;
      healAttempted = true;
      try {
        await syncMyWebSubscription();
        // Dar tiempo al webhook RC → Firestore tras el import
        for (let i = 0; i < 10 && !settled; i++) {
          await new Promise((r) => setTimeout(r, 1500));
          await pollStatus();
          if (settled) return;
          const snap = await getDoc(ref);
          if (isPremiumMember(snap.data() as MemberDoc | undefined)) {
            finish(snap.data() as MemberDoc);
            return;
          }
        }
      } catch {
        // Si no hay sub en Stripe o falla el sync, cae al timeout normal
      }
    };

    const timeoutId = window.setTimeout(async () => {
      await pollStatus();
      if (settled) return;
      await tryHealFromStripe();
      if (!settled) {
        fail(new Error("Timeout waiting for premium activation"));
      }
    }, timeoutMs);

    unsubscribe = onSnapshot(
      ref,
      (snap) => {
        const data = snap.data() as MemberDoc | undefined;
        if (isPremiumMember(data)) {
          finish(data!);
        }
      },
      (error) => fail(error)
    );

    pollInterval = setInterval(pollStatus, 3000);
  });
}
