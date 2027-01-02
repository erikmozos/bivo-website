import { isAnalyticsEnabled } from "@/lib/cookieUtils";
import {
  captureMetaAttribution,
  resolveFbc,
} from "@/lib/metaAttribution";

export const META_PIXEL_ID = "1468942101048411";
export const META_CONSENT_EVENT = "bivo-cookie-preferences-changed";

type FbqFunction = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  loaded: boolean;
  version: string;
  push: FbqFunction;
};

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

let pixelInitialized = false;

export function hasMetaAdsConsent(): boolean {
  return isAnalyticsEnabled();
}

function loadPixelScript(): void {
  if (typeof window === "undefined" || window.fbq) return;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) {
      fbq.callMethod(...args);
    } else {
      fbq.queue.push(args);
    }
  } as FbqFunction;

  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  const first = document.getElementsByTagName("script")[0];
  first?.parentNode?.insertBefore(script, first);
}

function writeFbcCookie(): void {
  if (typeof document === "undefined") return;
  if (document.cookie.includes("_fbc=")) return;
  const fbc = resolveFbc();
  if (!fbc) return;
  const maxAge = 90 * 24 * 60 * 60;
  document.cookie = `_fbc=${encodeURIComponent(fbc)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function initMetaPixelIfConsented(): void {
  if (typeof window === "undefined") return;
  captureMetaAttribution();
  if (!hasMetaAdsConsent()) return;

  writeFbcCookie();
  loadPixelScript();
  if (!window.fbq) return;

  if (!pixelInitialized) {
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
    pixelInitialized = true;
  }
}

export function notifyMetaConsentChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(META_CONSENT_EVENT));
  if (hasMetaAdsConsent()) {
    initMetaPixelIfConsented();
  }
}
