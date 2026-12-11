import { useTranslation } from "react-i18next";
import { useLocale } from "@/hooks/useLocale";
import { getSectionId } from "@/lib/sectionIds";

// Mismo orden que alliances.partners en las traducciones (se usa el nombre como texto alternativo)
const partnerImages = [
  "/img2/alliances/fpib.png",
  "/img2/alliances/febab.png",
  "/img2/alliances/ftib.png",
  "/img2/alliances/logosalle-1.png",
  "/img2/alliances/sabadell-pickleball.png",
  "/img2/alliances/mqc-logo.png",
  "/img2/alliances/pdpadel-logo.png",
  "/img2/alliances/emprenbit.png",
  "/img2/alliances/canarias-badminton.png",
];

const logoClass = (src: string) =>
  src.includes("logosalle")
    ? "scale-[1.25]"
    : src.includes("sabadell")
      ? "scale-[1.15]"
      : "";

const AlliancesSection = () => {
  const { t } = useTranslation();
  const { lang } = useLocale();

  const partnersData = t("alliances.partners", { returnObjects: true }) as { name: string }[];
  const partners = partnersData
    .map((partner, index) => ({ name: partner.name, src: partnerImages[index] }))
    .filter((partner) => Boolean(partner.src));

  // La fila se duplica para que el desplazamiento sea continuo
  const row = [...partners, ...partners];

  return (
    <section
      id={getSectionId(lang, "alliances")}
      className="bg-black py-16 text-white overflow-hidden"
    >
      <div className="container mx-auto px-4 text-center">
        <h2 className="font-round text-3xl md:text-4xl font-bold uppercase leading-tight">
          <span className="text-bivo-green">{t("alliances.statNumber")}</span>{" "}
          {t("alliances.statLabel")}
        </h2>
        <p className="mt-4 text-xs md:text-sm font-semibold uppercase tracking-[0.25em] text-gray-400">
          {t("alliances.heading")}
        </p>
      </div>

      <div
        className="group relative mt-10"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
        }}
      >
        <ul className="flex w-max gap-4 animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row.map((partner, index) => (
            <li
              key={`${partner.name}-${index}`}
              aria-hidden={index >= partners.length}
              className="flex h-24 w-40 md:w-44 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-4"
            >
              <img
                src={partner.src}
                alt={index < partners.length ? partner.name : ""}
                loading="lazy"
                className={`max-h-full max-w-full object-contain ${logoClass(partner.src)}`}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default AlliancesSection;
