import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { preserveUtmQuery } from "@/lib/freeAccessClaim";

/**
 * Puente de email → paywall web, conservando UTMs.
 */
const SubscriptionBridgePage = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const utmSuffix = useMemo(
    () => preserveUtmQuery(params.toString() ? `?${params.toString()}` : ""),
    [params]
  );
  const lang = (i18n.language || "es").startsWith("en") ? "en" : "es";

  useEffect(() => {
    navigate(`/${lang}/paywall${utmSuffix}`, { replace: true });
  }, [navigate, lang, utmSuffix]);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">
      <p className="text-white/70">
        {lang === "en" ? "Opening plans…" : "Abriendo planes…"}
      </p>
    </div>
  );
};

export default SubscriptionBridgePage;
