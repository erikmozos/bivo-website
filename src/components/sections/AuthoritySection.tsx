import { useTranslation } from "react-i18next";

/** Franja de autoridad: quién está detrás del método de Bivo. */
const AuthoritySection = () => {
  const { t } = useTranslation();

  return (
    <section className="bg-black text-white py-14 border-y border-white/10">
      <div className="container mx-auto px-4">
        <figure className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center md:flex-row md:gap-10 md:text-left">
          <img
            src="/img2/team/Toni.png"
            alt={t("authority.photoAlt")}
            loading="lazy"
            className="h-28 w-28 shrink-0 rounded-full object-cover object-top ring-2 ring-bivo-green ring-offset-4 ring-offset-black md:h-36 md:w-36"
          />
          <div>
            <blockquote className="font-round text-xl md:text-2xl font-bold leading-snug">
              “{t("authority.quote")}”
            </blockquote>
            <figcaption className="mt-4">
              <span className="block font-semibold text-bivo-green">{t("authority.name")}</span>
              <span className="block text-sm text-white/70">{t("authority.role")}</span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
};

export default AuthoritySection;
