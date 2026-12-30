import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  claimFreeAccessFromToken,
  preserveUtmQuery,
} from "@/lib/freeAccessClaim";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/storeLinks";

type Status = "loading" | "success" | "error";

const ActivateFreeAccessPage = () => {
  const { i18n } = useTranslation();
  const [params] = useSearchParams();
  const token = (params.get("t") || params.get("token") || "").trim();
  const utmSuffix = useMemo(
    () => preserveUtmQuery(params.toString() ? `?${params.toString()}` : ""),
    [params]
  );
  const lang = (i18n.language || "es").startsWith("en") ? "en" : "es";

  const [status, setStatus] = useState<Status>(token ? "loading" : "error");
  const [email, setEmail] = useState<string | null>(null);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    token
      ? ""
      : lang === "en"
        ? "This link is incomplete or invalid."
        : "Este enlace está incompleto o no es válido."
  );

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    (async () => {
      try {
        const result = await claimFreeAccessFromToken(token);
        if (cancelled) return;
        setEmail(result.email);
        setAlreadyClaimed(result.alreadyClaimed);
        setStatus("success");
      } catch (e) {
        if (cancelled) return;
        setStatus("error");
        setErrorMessage(
          e instanceof Error
            ? e.message
            : lang === "en"
              ? "Could not activate free access."
              : "No se pudo activar el acceso gratis."
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, lang]);

  const isEn = lang === "en";

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg text-center">
        <p className="font-round text-bivo-green text-sm tracking-wide mb-3">
          BIVO TRAINING
        </p>

        {status === "loading" && (
          <>
            <h1 className="font-round text-3xl font-bold mb-3">
              {isEn ? "Activating your 7 free days…" : "Activando tus 7 días gratis…"}
            </h1>
            <p className="text-white/70">
              {isEn ? "Just a moment." : "Un momento, por favor."}
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <h1 className="font-round text-3xl font-bold mb-3">
              {alreadyClaimed
                ? isEn
                  ? "Your free access is already active"
                  : "Tu acceso gratis ya está activo"
                : isEn
                  ? "7 free days activated"
                  : "7 días gratis activados"}
            </h1>
            <p className="text-white/80 mb-8 leading-relaxed">
              {isEn
                ? `Open the Bivo app and sign in with ${email ?? "the email where you received this message"}. No card required.`
                : `Abre la app Bivo e inicia sesión con ${email ?? "el email donde recibiste este correo"}. Sin tarjeta.`}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
              <a
                href={APP_STORE_URL}
                className="rounded-xl bg-bivo-green text-black font-semibold px-5 py-3"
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
              to={`/a/abrir${utmSuffix}`}
              className="text-white/60 underline text-sm"
            >
              {isEn ? "Open app help" : "Ayuda para abrir la app"}
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="font-round text-3xl font-bold mb-3">
              {isEn ? "We couldn't activate access" : "No pudimos activar el acceso"}
            </h1>
            <p className="text-white/70 mb-8">{errorMessage}</p>
            <Link
              to={`/${lang}/paywall${utmSuffix}`}
              className="inline-block rounded-xl bg-bivo-green text-black font-semibold px-5 py-3"
            >
              {isEn ? "Go to plans" : "Ver planes"}
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default ActivateFreeAccessPage;
