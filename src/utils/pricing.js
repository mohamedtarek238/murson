import { productConfig } from "../config/productConfig.js";

export function getOffer(quantity) {
  return productConfig.offers.find((offer) => offer.quantity === quantity);
}

export function getPricing(quantity) {
  const offer = getOffer(quantity);
  if (!offer) {
    throw new RangeError(`Unsupported quantity: ${quantity}`);
  }

  const originalTotal = productConfig.unitPrice * quantity;
  const discountAmount = Math.round(
    (originalTotal * offer.discountPercent) / 100,
  );
  const finalTotal = originalTotal - discountAmount;

  return {
    quantity,
    originalTotal,
    discountPercent: offer.discountPercent,
    discountAmount,
    finalTotal,
    unitAfterDiscount: finalTotal / quantity,
  };
}

export function formatPrice(amount, language = "en") {
  return new Intl.NumberFormat(language === "ar" ? "ar-EG" : productConfig.locale, {
    style: "currency",
    currency: productConfig.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
