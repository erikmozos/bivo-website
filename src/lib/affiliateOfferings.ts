import {
  RC_OFFERING_AFFILIATE_DISCOUNT,
  RC_OFFERING_AFFILIATE_HYBRID,
  RC_OFFERING_ID,
} from "@/lib/config";
import type { MemberDoc } from "@/types/member";

/**
 * Offering RevenueCat para el paywall web según atribución afiliado Basic.
 * Mismo criterio que la app móvil (`RevenueCatConfig.preferredAffiliateOfferingId`).
 *
 * Si hay `promoDiscountCode` (p. ej. FTIB15), el −15% va por discountCode / ofertas
 * de tienda: no usar offering afiliado para no apilar dos descuentos.
 */
export function preferredAffiliateOfferingId(
  member: MemberDoc | null | undefined
): string {
  if (!member) return RC_OFFERING_ID;

  const promoCode = String(member.promoDiscountCode || "").trim();
  if (promoCode) return RC_OFFERING_ID;

  const offerType = String(member.affiliateOfferType || "")
    .trim()
    .toLowerCase();
  if (offerType === "discount") return RC_OFFERING_AFFILIATE_DISCOUNT;
  if (offerType === "hybrid") return RC_OFFERING_AFFILIATE_HYBRID;

  const percent = member.affiliateDiscountPercent;
  if (typeof percent === "number") {
    if (percent >= 25) return RC_OFFERING_AFFILIATE_DISCOUNT;
    if (percent >= 10 && percent < 25) return RC_OFFERING_AFFILIATE_HYBRID;
  }

  return RC_OFFERING_ID;
}
