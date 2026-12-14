/** Shared marketing stats — keep identical across main site, sport landings and the coach landing (bivo-coach). */
export const BIVO_ATHLETES_COUNT = 1000;

/** Count with thousands separator per language: "1.000" (es) / "1,000" (en). */
export const formatAthletesCount = (lang: string) =>
  String(BIVO_ATHLETES_COUNT).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : ".");
