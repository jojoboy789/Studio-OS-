export const atelierNovaTemplate = {
  id: "atelier-nova",
  version: "1.0.0",
  name: "Atelier Nova",
  displayName: "Atelier Nova",
  description: "Een uitgesproken editorial salonsite met architecturale composities, grote typografie en een rustige premium uitstraling.",
  category: "unisex-salon",
  branding: {
    colors: { primary: "#202321", secondary: "#F0EEE8", accent: "#C7D0B8", muted: "#74766E" },
    fonts: { body: "Manrope", heading: "DM Serif Display" },
  },
  pages: [
    { id: "home", name: "Home", path: "/", editable: true },
    { id: "booking", name: "Online afspraken", path: "/booking", editable: true },
  ],
  sections: ["announcement", "editorial-navigation", "split-hero", "services", "studio-story", "selected-work", "booking-banner", "opening-hours", "footer"],
  features: {
    onlineBooking: true,
    serviceManagement: true,
    photoGallery: true,
    responsiveDesign: true,
    animations: true,
    seo: true,
    customDomain: true,
  },
  booking: {
    enabled: true,
    requiresCustomerDetails: true,
    supportsMultiplePeople: true,
    emailConfirmation: true,
  },
  status: "active",
} as const;

export type AtelierNovaTemplate = typeof atelierNovaTemplate;
