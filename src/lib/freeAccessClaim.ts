import { FUNCTIONS_REGION, FIREBASE_PROJECT_ID } from "@/lib/config";

const CLAIM_URL = `https://${FUNCTIONS_REGION}-${FIREBASE_PROJECT_ID}.cloudfunctions.net/claimFreeAccessEmail`;

export type ClaimFreeAccessResponse = {
  success: true;
  alreadyClaimed: boolean;
  email: string;
  memberId: string;
  limitedAccessEndsAt: string | null;
  offerDurationDays: number;
};

export type ClaimFreeAccessError = {
  error: string;
  message?: string;
};

export async function claimFreeAccessFromToken(
  token: string
): Promise<ClaimFreeAccessResponse> {
  const response = await fetch(CLAIM_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });

  const data = (await response.json()) as
    | ClaimFreeAccessResponse
    | ClaimFreeAccessError;

  if (!response.ok || !("success" in data) || !data.success) {
    const err = data as ClaimFreeAccessError;
    throw new Error(err.message || err.error || "claim_failed");
  }

  return data;
}

/** Conserva utm_* y otros query params al navegar. */
export function preserveUtmQuery(search: string): string {
  const incoming = new URLSearchParams(search);
  const out = new URLSearchParams();
  for (const [key, value] of incoming.entries()) {
    if (key === "t" || key === "token") continue;
    if (key.startsWith("utm_") || key === "campaign") {
      out.set(key, value);
    }
  }
  const qs = out.toString();
  return qs ? `?${qs}` : "";
}
