import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useLocale } from "@/hooks/useLocale";
import { whatsappUrl, WhatsAppIcon } from "@/lib/contact";
import { trackMetaEvent } from "@/lib/metaPixel";

const HERO_IMAGES = [
  "Fitness-dona.jpg",
  "Fitness-home.jpg",
  "padel.jpg",
  "Pickleball.jpg",
  "Tenis.jpg",
];

// El vídeo demo arranca unos segundos después de que el usuario entre en la web
const VIDEO_START_DELAY_MS = 2000;

const HeroSection = () => {
  const { t } = useTranslation();
  const { localePath, lang } = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  const whatsappRef = useRef<HTMLAnchorElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [showFloatingWhatsapp, setShowFloatingWhatsapp] = useState(false);

  // Cuando el botón de WhatsApp del hero sale de pantalla, aparece el círculo flotante
  useEffect(() => {
    const target = whatsappRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setShowFloatingWhatsapp(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const randomImage = useMemo(() => {
    const idx = Math.floor(Math.random() * HERO_IMAGES.length);
    return `/img2/${HERO_IMAGES[idx]}`;
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = true;
      void video.play().catch(() => {
        /* el navegador puede bloquear el autoplay: se queda el póster */
      });
    }, VIDEO_START_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    if (video.paused) void video.play().catch(() => undefined);
  };

  return (
    <section className="relative min-h-screen flex items-center bg-white py-20 pt-28 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-black/40" />
        <div
          className="h-full w-full bg-cover bg-center"
          style={{
            backgroundImage: `url('${randomImage}')`,
            backgroundPosition: "center 40%",
          }}
        />
      </div>

      <div className="container mx-auto px-4 z-10 text-white">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-8">
          <div className="lg:w-1/2 max-w-3xl">
            <h1 className="font-round text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              {t("hero.title")}
              <br />
              <span className="text-bivo-green">{t("hero.titleAccent")}</span>
            </h1>
            <p className="text-xl mb-8 text-white/90 max-w-xl">
              {t("hero.description")}
            </p>

            <div className="flex flex-col items-start gap-4 max-w-xl">
              <Link
                to={localePath("/onboarding")}
                onClick={() => trackMetaEvent("Lead", { content_name: "home_hero_cta" })}
                className="inline-flex items-center justify-center text-center bg-bivo-green text-black px-8 py-3 rounded-lg font-extrabold text-lg leading-snug max-w-xl hover:bg-opacity-90 transition-all transform hover:scale-105"
              >
                {t("hero.cta")}
              </Link>
              <p className="-mt-2 text-sm text-white/80">{t("hero.ctaNote")}</p>
              <p className="text-lg md:text-xl italic text-bivo-green">{t("hero.subtitle")}</p>
              <a
                ref={whatsappRef}
                href={whatsappUrl(lang)}
                onClick={() => trackMetaEvent("Contact", { content_name: "whatsapp_hero" })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-black/70 py-2 pl-2 pr-5 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:border-[#25D366]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <WhatsAppIcon size={22} />
                </span>
                {t("hero.whatsapp")}
              </a>
            </div>

          </div>

          <div className="lg:w-1/2 flex flex-col items-center">
            <div className="relative w-[290px] sm:w-[320px] lg:w-[360px]">
              <div className="relative aspect-[9/16] rounded-[3rem] border-[10px] border-[#1c1c1e] bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/15 overflow-hidden">
                <video
                  ref={videoRef}
                  src="/video/hero-demo.mp4"
                  poster="/video/hero-demo-poster.jpg"
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={t("hero.video.alt")}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={isMuted ? t("hero.video.unmute") : t("hero.video.mute")}
                  className="absolute bottom-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:text-bivo-green"
                >
                  {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Cifra de jugadores: centrada bajo el hero y cruzada por una línea */}
        <div className="mt-12 flex items-center gap-4 md:gap-6">
          <span aria-hidden className="h-px min-w-[28px] flex-1 bg-gradient-to-r from-transparent to-bivo-green/70" />
          <p className="font-round text-center text-lg md:text-2xl font-bold uppercase leading-tight tracking-wide">
            <span className="text-bivo-green text-2xl md:text-4xl">{t("alliances.statNumber")}</span>{" "}
            {t("alliances.statLabel")}
          </p>
          <span aria-hidden className="h-px min-w-[28px] flex-1 bg-gradient-to-l from-transparent to-bivo-green/70" />
        </div>
      </div>
      {/* Botón fijo de prueba gratis: centrado abajo y visible desde el principio */}
      <Link
        to={localePath("/registro")}
        onClick={() => trackMetaEvent("Lead", { content_name: "home_floating_cta" })}
        className="fixed bottom-5 left-1/2 z-40 flex h-16 -translate-x-1/2 items-center whitespace-nowrap rounded-full bg-bivo-green px-9 text-lg font-bold text-black shadow-[0_10px_30px_-6px_rgba(57,255,20,0.55)] transition-transform hover:scale-105 md:h-[4.25rem] md:px-11 md:text-xl"
      >
        {t("hero.floatingCta")}
      </Link>

      {/* WhatsApp flotante con bocadillo: aparece al pasar el WhatsApp del hero; en móvil va encima del botón de prueba */}
      <a
        href={whatsappUrl(lang)}
        onClick={() => trackMetaEvent("Contact", { content_name: "whatsapp_floating" })}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={showFloatingWhatsapp ? 0 : -1}
        aria-hidden={!showFloatingWhatsapp}
        className={`group fixed bottom-[6.5rem] left-4 z-40 flex items-center gap-3 transition-all duration-300 md:bottom-5 md:left-5 ${
          showFloatingWhatsapp ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 translate-y-4"
        }`}
      >
        <span className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/30 transition-transform group-hover:scale-105">
          <WhatsAppIcon size={30} />
        </span>
        <span className="relative rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold leading-snug text-black shadow-lg shadow-black/30 before:absolute before:left-[-6px] before:top-1/2 before:h-3 before:w-3 before:-translate-y-1/2 before:rotate-45 before:bg-white before:content-['']">
          {t("hero.whatsappBubble")}
        </span>
      </a>
    </section>
  );
};

export default HeroSection;
