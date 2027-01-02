import { httpsCallable } from "firebase/functions";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db, functions } from "@/lib/firebase";
import { COLLECTION_MEMBERS, FN_SEND_META_WEB_CONVERSION } from "@/lib/config";
import {
  attributionForMember,
  resolveFbc,
  resolveFbp,
} from "@/lib/metaAttribution";
import {
  hasMetaAdsConsent,
  initMetaPixelIfConsented,
  META_CONSENT_EVENT,
  notifyMetaConsentChanged as notifyBrowserConsent,
} from "@/lib/metaPixelBrowser";

export { META_PIXEL_ID, META_CONSENT_EVENT, hasMetaAdsConsent, initMetaPixelIfConsented } from "@/lib/metaPixelBrowser";

export type MetaBrowserEvent = "Lead" | "Contact";
export type MetaStandardEvent =
  | "CompleteRegistration"
  | "InitiateCheckout"
  | "StartTrial"
  | "Subscribe";

const PIXEL_EVENTS_REQUIRING_SERVER: ReadonlySet<MetaStandardEvent> = new Set([
  "StartTrial",
  "Subscribe",
]);

const EVENT_ID_FIELDS: Record<MetaStandardEvent, string> = {
  CompleteRegistration: "metaCompleteRegistrationEventId",
  InitiateCheckout: "metaInitiateCheckoutEventId",
  StartTrial: "metaStartTrialEventId",
  Subscribe: "metaSubscribeEventId",
};

const EVENT_SENT_FIELDS: Record<MetaStandardEvent, string> = {
  CompleteRegistration: "metaCompleteRegistrationSentAt",
  InitiateCheckout: "metaInitiateCheckoutSentAt",
  StartTrial: "metaStartTrialSentAt",
  Subscribe: "metaSubscribeSentAt",
};

function sentStorageKey(uid: string, eventName: MetaStandardEvent): string {
  return `bivo_meta_sent_${uid}_${eventName}`;
}

function eventIdStorageKey(uid: string, eventName: MetaStandardEvent): string {
  return `bivo_meta_eid_${uid}_${eventName}`;
}

function createEventId(eventName: MetaStandardEvent): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${eventName}_${random}`;
}

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

export function notifyMetaConsentChanged(): void {
  notifyBrowserConsent();
  if (hasMetaAdsConsent()) {
    void persistMetaContextForCurrentUser();
  }
}

/** Eventos de navegación ya usados en la home: Lead y Contact. */
export function trackMetaEvent(
  event: MetaBrowserEvent,
  params?: Record<string, unknown>
): void;
export function trackMetaEvent(params: {
  eventName: MetaStandardEvent;
  uid: string;
  customData?: Record<string, unknown>;
}): Promise<void>;
export function trackMetaEvent(
  eventOrParams:
    | MetaBrowserEvent
    | {
        eventName: MetaStandardEvent;
        uid: string;
        customData?: Record<string, unknown>;
      },
  params?: Record<string, unknown>
): void | Promise<void> {
  if (typeof eventOrParams === "string") {
    try {
      if (!hasMetaAdsConsent()) return;
      initMetaPixelIfConsented();
      if (typeof window.fbq !== "function") return;
      window.fbq("track", eventOrParams, params);
    } catch {
      /* la medición nunca debe interrumpir la navegación */
    }
    return;
  }

  return trackConversionEvent(eventOrParams);
}

export async function persistMetaContextForCurrentUser(): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;

  const attribution = attributionForMember();
  if (!hasMetaAdsConsent()) {
    delete attribution.metaFbp;
    delete attribution.metaFbc;
  }

  const payload = {
    ...attribution,
    metaAdsConsent: hasMetaAdsConsent(),
    updatedAt: new Date(),
  };

  try {
    await setDoc(doc(db, COLLECTION_MEMBERS, user.uid), payload, { merge: true });
  } catch (error) {
    console.warn("[meta] persist attribution failed", error);
  }
}

async function readMemberMeta(uid: string): Promise<Record<string, unknown>> {
  try {
    const snap = await getDoc(doc(db, COLLECTION_MEMBERS, uid));
    return (snap.data() as Record<string, unknown> | undefined) ?? {};
  } catch {
    return {};
  }
}

async function resolveEventId(
  uid: string,
  eventName: MetaStandardEvent
): Promise<string> {
  const member = await readMemberMeta(uid);
  const field = EVENT_ID_FIELDS[eventName];
  const fromMember = typeof member[field] === "string" ? String(member[field]) : "";
  if (fromMember) {
    writeLocal(eventIdStorageKey(uid, eventName), fromMember);
    return fromMember;
  }

  const local = readLocal(eventIdStorageKey(uid, eventName));
  const eventId = local || createEventId(eventName);
  writeLocal(eventIdStorageKey(uid, eventName), eventId);

  try {
    await setDoc(
      doc(db, COLLECTION_MEMBERS, uid),
      { [field]: eventId },
      { merge: true }
    );
  } catch (error) {
    console.warn("[meta] persist event_id failed", error);
  }

  return eventId;
}

function alreadySentLocally(uid: string, eventName: MetaStandardEvent): boolean {
  return readLocal(sentStorageKey(uid, eventName)) === "1";
}

function markSentLocally(uid: string, eventName: MetaStandardEvent): void {
  writeLocal(sentStorageKey(uid, eventName), "1");
}

async function sendServerConversion(params: {
  eventName: MetaStandardEvent;
  eventId: string;
  customData?: Record<string, unknown>;
}): Promise<void> {
  const callable = httpsCallable<
    {
      eventName: MetaStandardEvent;
      eventId: string;
      eventSourceUrl?: string;
      fbp?: string | null;
      fbc?: string | null;
      customData?: Record<string, unknown>;
    },
    { success?: boolean }
  >(functions, FN_SEND_META_WEB_CONVERSION);

  await callable({
    eventName: params.eventName,
    eventId: params.eventId,
    eventSourceUrl:
      typeof window !== "undefined" ? window.location.href.slice(0, 1000) : undefined,
    fbp: resolveFbp(),
    fbc: resolveFbc(),
    customData: params.customData,
  });
}

async function trackConversionEvent(params: {
  eventName: MetaStandardEvent;
  uid: string;
  customData?: Record<string, unknown>;
}): Promise<void> {
  const { eventName, uid, customData } = params;
  if (!uid) return;

  await persistMetaContextForCurrentUser();

  if (!hasMetaAdsConsent()) {
    return;
  }

  const member = await readMemberMeta(uid);
  const sentField = EVENT_SENT_FIELDS[eventName];
  const pixelAlreadySent = alreadySentLocally(uid, eventName);
  const serverAlreadySent =
    PIXEL_EVENTS_REQUIRING_SERVER.has(eventName) && member[sentField] != null;
  const clientOnlyAlreadySent =
    !PIXEL_EVENTS_REQUIRING_SERVER.has(eventName) &&
    (member[sentField] != null || pixelAlreadySent);

  if (clientOnlyAlreadySent) {
    markSentLocally(uid, eventName);
    return;
  }

  const eventId = await resolveEventId(uid, eventName);

  if (!pixelAlreadySent) {
    initMetaPixelIfConsented();
    if (window.fbq) {
      window.fbq("track", eventName, customData ?? {}, { eventID: eventId });
    }
    markSentLocally(uid, eventName);
  }

  if (PIXEL_EVENTS_REQUIRING_SERVER.has(eventName) && !serverAlreadySent) {
    try {
      await sendServerConversion({ eventName, eventId, customData });
    } catch (error) {
      console.warn("[meta] CAPI failed", eventName, error);
    }
  }

  if (!PIXEL_EVENTS_REQUIRING_SERVER.has(eventName)) {
    markSentLocally(uid, eventName);
    try {
      await setDoc(
        doc(db, COLLECTION_MEMBERS, uid),
        { [sentField]: new Date() },
        { merge: true }
      );
    } catch (error) {
      console.warn("[meta] persist sent flag failed", error);
    }
  }
}

export async function prepareCheckoutMetaEventIds(uid: string): Promise<void> {
  await persistMetaContextForCurrentUser();
  await resolveEventId(uid, "StartTrial");
  await resolveEventId(uid, "Subscribe");
}

export function subscribePriceEur(value: number): {
  value: number;
  currency: "EUR";
} {
  const amount = Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
  return { value: amount, currency: "EUR" };
}
