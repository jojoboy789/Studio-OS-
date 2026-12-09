export const studioCollectiveTemplate = {
  id: "studio-collective",
  version: "1.0.0",
  name: "Studio Collective",
  displayName: "Studio Collective",
  description: "Een unisex collective-studio template met een modulaire directory-layout, typografische masthead en asymmetrische beeldcomposities.",
  category: "unisex-salon",
  branding: {
    colors: { primary: "#20231F", secondary: "#F3F0E8", accent: "#B6B99A", muted: "#77796F" },
    fonts: { body: "Manrope", heading: "DM Serif Display" },
  },
  pages: [
    { id: "home", name: "Home", path: "/", editable: true },
    { id: "booking", name: "Online afspraken", path: "/booking", editable: true },
  ],
  sections: ["studio-rail", "collective-masthead", "image-collage", "manifesto", "service-directory", "visual-journal", "booking-panel", "contact-directory"],
  features: { onlineBooking: true, serviceManagement: true, photoGallery: true, responsiveDesign: true, animations: true, seo: true, customDomain: true },
  booking: { enabled: true, requiresCustomerDetails: true, supportsMultiplePeople: true, emailConfirmation: true },
  status: "active",
} as const;
export type StudioCollectiveTemplate = typeof studioCollectiveTemplate;
