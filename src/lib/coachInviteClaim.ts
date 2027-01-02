import { httpsCallable } from "firebase/functions";
import { FN_CLAIM_PENDING_COACH_INVITES } from "@/lib/config";
import { functions } from "@/lib/firebase";

export type CoachInviteClaimResult = {
  claimed: number;
  emailBackfilled?: boolean;
  abandonedDuplicate?: boolean;
};

let claimedForUid: string | null = null;
let claimPromise: Promise<CoachInviteClaimResult> | null = null;

export function resetCoachInviteClaim() {
  claimedForUid = null;
  claimPromise = null;
}

/** Llama a la Cloud Function que la app usa en AuthWrapper. */
export async function claimPendingCoachInvites(): Promise<CoachInviteClaimResult> {
  const callable = httpsCallable<Record<string, never>, CoachInviteClaimResult>(
    functions,
    FN_CLAIM_PENDING_COACH_INVITES
  );
  const result = await callable({});
  return {
    claimed: typeof result.data?.claimed === "number" ? result.data.claimed : 0,
    emailBackfilled: result.data?.emailBackfilled === true,
    abandonedDuplicate: result.data?.abandonedDuplicate === true,
  };
}

/**
 * Un claim por sesión/uid. Comparte la misma promesa si el registro y
 * onAuthStateChanged lo piden a la vez.
 */
export function ensureCoachInvitesClaimed(
  uid: string
): Promise<CoachInviteClaimResult> {
  if (claimedForUid === uid && claimPromise) return claimPromise;

  claimedForUid = uid;
  claimPromise = claimPendingCoachInvites().catch((err) => {
    claimedForUid = null;
    claimPromise = null;
    throw err;
  });
  return claimPromise;
}
