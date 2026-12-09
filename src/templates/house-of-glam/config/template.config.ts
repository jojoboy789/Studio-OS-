export const houseOfGlamTemplate = {
  id: "house-of-glam",
  version: "1.1.0",
  name: "House of Glam",
  displayName: "House of Glam",
  description: "Een vrouwelijke, elegante salonsite met zachte nude- en rosétinten, editorial typografie en premium fotografie.",
  category: "hair-salon",
  branding: {
    colors: { primary: "#342B2B", secondary: "#FBF8F5", accent: "#D7AEB0", muted: "#8C7C78" },
    fonts: { body: "DM Sans", heading: "Cormorant Garamond" },
  },
  pages: [
    { id: "home", name: "Home", path: "/", editable: true },
    { id: "booking", name: "Online afspraken", path: "/booking", editable: true },
  ],
  sections: ["announcement", "header", "hero", "intro", "services", "about", "gallery", "booking-banner", "footer"],
  features: { onlineBooking: true, serviceManagement: true, photoGallery: true, responsiveDesign: true, animations: true, seo: true, customDomain: true },
  booking: { enabled: true, requiresCustomerDetails: true, supportsMultiplePeople: true, emailConfirmation: true },
  status: "active",
} as const;
export type HouseOfGlamTemplate = typeof houseOfGlamTemplate;
