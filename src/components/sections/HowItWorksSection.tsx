import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/hooks/useLocale";
import { getSectionId } from "@/lib/sectionIds";
import { trackMetaEvent } from "@/lib/metaPixel";

// Capturas reales de la app (iPhone), en el orden de howItWorks.steps
const stepImages = [
  "/img2/flow/iphone/01-valora.jpg",
  "/img2/flow/iphone/02-entrenamiento.jpg",
  "/img2/flow/iphone/03-estadisticas.jpg",
  "/img2/flow/iphone/04-calendario.jpg",
  "/img2/flow/iphone/05-dolores.jpg",
];

const HowItWorksSection = () => {
  const { t } = useTranslation();
  const { localePath, lang } = useLocale();

  const stepsData = t("howItWorks.steps", { returnObjects: true }) as {
    title: string;
    description: string;
  }[];

  const steps = stepsData.map((step, index) => ({
    number: index + 1,
    title: step.title,
    description: step.description,
    image: stepImages[index],
  }));

  return (
    <section id={getSectionId(lang, "howItWorks")} className="py-20 bg-black text-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="font-round text-3xl font-bold mb-4">
            {t("howItWorks.heading")}
          </h2>
          <p className="text-white/80 max-w-3xl mx-auto">
            {t("howItWorks.description")}
          </p>
        </div>

        <div className="flex justify-center mb-10">
          <Link
            to={localePath("/registro")}
            onClick={() => trackMetaEvent("Lead", { content_name: "home_how_it_works_cta" })}
            className="inline-flex items-center justify-center bg-bivo-green text-black px-8 py-3.5 rounded-xl font-extrabold text-base sm:text-lg uppercase tracking-wide hover:bg-opacity-90 transition-all transform hover:scale-[1.02] shadow-[0_8px_32px_rgba(57,255,20,0.25)]"
          >
            {t("howItWorks.cta")}
          </Link>
        </div>

        <ol className="mt-12 -mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:px-0">
          {steps.map((step) => (
            <li
              key={step.number}
              className="flow-step relative flex w-[68%] shrink-0 snap-center flex-col items-center text-center sm:w-[42%] lg:w-auto"
            >
              <h3 className="mb-4 flex min-h-[3rem] w-full max-w-[250px] items-center gap-3 text-left font-round text-base font-extrabold leading-tight text-white">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-bivo-green text-base font-extrabold text-black shadow-[0_6px_18px_rgba(57,255,20,0.45)]"
                  aria-hidden
                >
                  {step.number}
                </span>
                <span>
                  <span className="sr-only">{step.number}. </span>
                  {step.title}
                </span>
              </h3>
              <div className="relative w-full max-w-[250px]">
                <div className="relative aspect-[1179/2556] overflow-hidden rounded-[2.4rem] border-[8px] border-[#1c1c1e] bg-black shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15 transition-transform duration-300">
                  <img
                    src={step.image}
                    alt={step.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
              </div>
              <p className="mt-4 max-w-[250px] text-sm leading-relaxed text-white/80">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <style>{`
        .flow-step:hover > div > div { transform: translateY(-6px); }
        @media (prefers-reduced-motion: reduce) { .flow-step:hover > div > div { transform: none; } }
      `}</style>
    </section>
  );
};

export default HowItWorksSection;
