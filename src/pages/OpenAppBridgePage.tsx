import { useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { preserveUtmQuery } from "@/lib/freeAccessClaim";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/storeLinks";

const ANDROID_PACKAGE = "com.bivotraining.app";

// The app has no custom scheme / universal links yet: Android launches it via
// intent (falls back to Play Store); iOS opens the App Store page ("Open" if installed).
function androidLaunchUrl(): string {
  const fallback = encodeURIComponent(GOOGLE_PLAY_URL);
  return `intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${ANDROID_PACKAGE};S.browser_fallback_url=${fallback};end`;
}

function detectPlatform(): "ios" | "android" | "other" {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent || "";
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return "ios";
  return "other";
}

const OpenAppBridgePage = () => {
  const { i18n } = useTranslation();
  const [params] = useSearchParams();
  const utmSuffix = useMemo(
    () => preserveUtmQuery(params.toString() ? `?${params.toString()}` : ""),
    [params]
  );
  const isEn = (i18n.language || "es").startsWith("en");
  const lang = isEn ? "en" : "es";
  const platform = useMemo(detectPlatform, []);

  useEffect(() => {
    if (platform === "android") {
      window.location.href = androidLaunchUrl();
    } else if (platform === "ios") {
      window.location.href = APP_STORE_URL;
    }
  }, [platform]);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg text-center">
        <p className="font-round text-bivo-green text-sm tracking-wide mb-3">
          BIVO TRAINING
        </p>
        <h1 className="font-round text-3xl font-bold mb-3">
          {isEn ? "Open the Bivo app" : "Abre la app Bivo"}
        </h1>
        <p className="text-white/80 mb-3 leading-relaxed">
          {isEn
            ? "Sign in with the same email where you received this message to see today's training."
            : "Entra con el mismo email donde recibiste este correo para ver el entrenamiento de hoy."}
        </p>
        <p className="font-round text-bivo-green text-xl font-bold mb-8">
          {isEn ? "7 days completely free" : "7 días totalmente gratis"}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
          {platform === "android" && (
            <a
              href={androidLaunchUrl()}
              className="rounded-xl bg-bivo-green text-black font-semibold px-5 py-3"
            >
              {isEn ? "Open Bivo" : "Abrir Bivo"}
            </a>
          )}
          <a
            href={APP_STORE_URL}
            className={
              platform === "android"
                ? "rounded-xl border border-bivo-green text-bivo-green font-semibold px-5 py-3"
                : "rounded-xl bg-bivo-green text-black font-semibold px-5 py-3"
            }
          >
            App Store
          </a>
          <a
            href={GOOGLE_PLAY_URL}
            className="rounded-xl border border-bivo-green text-bivo-green font-semibold px-5 py-3"
          >
            Google Play
          </a>
        </div>
        <Link
          to={`/${lang}/paywall${utmSuffix}`}
          className="text-white/60 underline text-sm"
        >
          {isEn ? "View subscription plans" : "Ver planes de suscripción"}
        </Link>
      </div>
    </div>
  );
};

export default OpenAppBridgePage;
