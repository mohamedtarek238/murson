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
  const finalTotal = offer.totalPrice;
  const discountAmount = originalTotal - finalTotal;
  const discountPercent = Math.round(
    (discountAmount / originalTotal) * 10000,
  ) / 100;

  return {
    quantity,
    originalTotal,
    discountPercent,
    discountAmount,
    finalTotal,
    unitAfterDiscount: offer.unitPrice,
  };
}

export function formatPrice(amount, language = "en", minimumFractionDigits = 0) {
  return new Intl.NumberFormat(language === "ar" ? "ar-EG" : productConfig.locale, {
    style: "currency",
    currency: productConfig.currency,
    currencyDisplay: "code",
    minimumFractionDigits,
    maximumFractionDigits: 2,
  }).format(amount);
}
