import { isAnalyticsEnabled } from "@/lib/cookieUtils";

/**
 * Eventos estándar del píxel de Meta que usa la web.
 * - Lead: el usuario pulsa un botón para empezar su entrenamiento / registro.
 * - CompleteRegistration: se crea una cuenta nueva.
 * - Contact: el usuario abre el chat de WhatsApp.
 */
type MetaStandardEvent = "Lead" | "CompleteRegistration" | "Contact";

type Fbq = (command: "track", event: MetaStandardEvent, params?: Record<string, unknown>) => void;

/**
 * Envía un evento al píxel de Meta solo si el usuario ha aceptado las cookies analíticas
 * y el píxel está cargado. Nunca lanza errores: un fallo de medición no puede romper la web.
 */
export function trackMetaEvent(event: MetaStandardEvent, params?: Record<string, unknown>): void {
  try {
    if (!isAnalyticsEnabled()) return;
    const fbq = (window as unknown as { fbq?: Fbq }).fbq;
    if (typeof fbq !== "function") return;
    fbq("track", event, params);
  } catch {
    /* la medición nunca debe interrumpir la navegación */
  }
}
