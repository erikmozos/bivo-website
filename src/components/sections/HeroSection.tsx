import { ArrowDown, Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useLocale } from "@/hooks/useLocale";
import { getSectionId } from "@/lib/sectionIds";
import { whatsappUrl, WhatsAppIcon } from "@/lib/contact";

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
  const [isMuted, setIsMuted] = useState(true);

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

            <div className="mb-10 flex flex-col items-start gap-4 max-w-xl">
              <Link
                to={localePath("/onboarding")}
                className="inline-flex items-center justify-center text-center bg-bivo-green text-black px-8 py-3 rounded-lg font-extrabold text-lg leading-snug max-w-xl hover:bg-opacity-90 transition-all transform hover:scale-105"
              >
                {t("hero.cta")}
              </Link>
              <p className="-mt-2 text-sm text-white/80">{t("hero.ctaNote")}</p>
              <p className="text-base italic text-bivo-green">{t("hero.subtitle")}</p>
              <a
                href={whatsappUrl(lang)}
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

            <div className="mt-8 flex justify-center lg:justify-start">
              <a
                href={`#${getSectionId(lang, "alliances")}`}
                aria-label={t("hero.scrollDown")}
                className="animate-bounce"
              >
                <ArrowDown size={32} className="text-bivo-green" />
              </a>
            </div>
          </div>

          <div className="lg:w-1/2 flex flex-col items-center">
            <div className="relative w-[260px] sm:w-[280px] md:w-[300px]">
              <div className="relative rounded-[2.5rem] border-[6px] border-gray-800 bg-black shadow-2xl overflow-hidden aspect-[9/16]">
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
                  className="absolute bottom-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:text-bivo-green"
                >
                  {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
