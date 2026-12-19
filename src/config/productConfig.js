export const productConfig = {
  name: "Merson Gel",
  tagline: "A more considered personal-care routine.",
  description:
    "Explore Merson Gel, review the product information, and choose a discreet cash-on-delivery order.",
  currency: "EGP",
  locale: "en-EG",
  // Demo values only. Replace with confirmed retail prices before launch.
  unitPrice: 100,
  offers: [
    { quantity: 1, discountPercent: 0 },
    { quantity: 2, discountPercent: 10 },
    { quantity: 3, discountPercent: 15 },
    { quantity: 4, discountPercent: 20 },
    { quantity: 5, discountPercent: 25 },
  ],
  popularQuantity: 3,
  // Keep empty until the deployed Apps Script Web App URL is available.
  googleSheetsEndpoint: "",
  // Use digits only, including the country code, e.g. 201001234567.
  whatsappNumber: "",
  imagePath: "/merson-gel-hero.jpg",
  imageAlt: "Merson Gel product packaging.",
};
