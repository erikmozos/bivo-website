const STORAGE_KEY = "bivo_meta_attribution";

export const META_ATTRIBUTION_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
] as const;

export type MetaAttributionParam = (typeof META_ATTRIBUTION_PARAMS)[number];

export type MetaAttribution = Partial<Record<MetaAttributionParam, string>> & {
  capturedAt?: number;
  landingUrl?: string;
};

function readStored(): MetaAttribution {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as MetaAttribution;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeStored(value: MetaAttribution): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // El almacenamiento puede estar bloqueado; la URL actual sigue siendo usable.
  }
}

function cleanParam(value: string | null): string {
  return (value ?? "").trim().slice(0, 500);
}

/** Lee UTM/fbclid de la URL y los conserva aunque el usuario cambie de página. */
export function captureMetaAttribution(
  search = typeof window === "undefined" ? "" : window.location.search
): MetaAttribution {
  if (typeof window === "undefined") return {};

  const incoming = new URLSearchParams(search);
  const stored = readStored();
  const next: MetaAttribution = { ...stored };
  let changed = false;

  for (const key of META_ATTRIBUTION_PARAMS) {
    const value = cleanParam(incoming.get(key));
    if (value && next[key] !== value) {
      next[key] = value;
      changed = true;
    }
  }

  if (!next.capturedAt) {
    next.capturedAt = Date.now();
    changed = true;
  }
  if (!next.landingUrl) {
    next.landingUrl = window.location.href.slice(0, 1000);
    changed = true;
  }

  if (changed) writeStored(next);
  return next;
}

export function readMetaAttribution(): MetaAttribution {
  if (typeof window === "undefined") return {};
  return { ...readStored(), ...captureMetaAttribution() };
}

export function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";").map((part) => part.trim());
  for (const part of parts) {
    if (part.startsWith(`${name}=`)) {
      return decodeURIComponent(part.slice(name.length + 1));
    }
  }
  return null;
}

/** Cookie _fbc de Meta, o reconstrucción a partir del fbclid persistido. */
export function resolveFbc(): string | null {
  const cookie = readCookie("_fbc");
  if (cookie) return cookie;
  const attribution = readMetaAttribution();
  if (!attribution.fbclid) return null;
  const ts = attribution.capturedAt ?? Date.now();
  return `fb.1.${ts}.${attribution.fbclid}`;
}

export function resolveFbp(): string | null {
  return readCookie("_fbp");
}

export function attributionForMember(): Record<string, string | number | boolean> {
  const attribution = readMetaAttribution();
  const payload: Record<string, string | number | boolean> = {};
  if (attribution.utm_source) payload.metaUtmSource = attribution.utm_source;
  if (attribution.utm_medium) payload.metaUtmMedium = attribution.utm_medium;
  if (attribution.utm_campaign) payload.metaUtmCampaign = attribution.utm_campaign;
  if (attribution.utm_content) payload.metaUtmContent = attribution.utm_content;
  if (attribution.utm_term) payload.metaUtmTerm = attribution.utm_term;
  if (attribution.fbclid) payload.metaFbclid = attribution.fbclid;
  if (attribution.landingUrl) payload.metaLandingUrl = attribution.landingUrl;
  const fbp = resolveFbp();
  const fbc = resolveFbc();
  if (fbp) payload.metaFbp = fbp;
  if (fbc) payload.metaFbc = fbc;
  if (typeof window !== "undefined") {
    payload.metaEventSourceUrl = window.location.href.slice(0, 1000);
  }
  return payload;
}
