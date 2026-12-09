export const houseOfFadesTemplate = {
  id: "house-of-fades",
  version: "1.0.0",
  name: "House of Fades",
  displayName: "House of Fades",
  description: "Modern barbershop website template.",
  category: "barbershop",

  branding: {
    colors: {
      primary: "#111111",
      secondary: "#FFFFFF",
      accent: "#FFE15A",
      muted: "#858585",
    },

    fonts: {
      body: "DM Sans",
      heading: "Playfair Display",
    },
  },

  pages: [
    {
      id: "home",
      name: "Home",
      path: "/",
      editable: true,
    },
    {
      id: "booking",
      name: "Online afspraken",
      path: "/booking",
      editable: true,
    },
  ],

  sections: [
    "announcement",
    "header",
    "hero",
    "intro",
    "services",
    "about",
    "gallery",
    "booking-banner",
    "footer",
  ],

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

export type HouseOfFadesTemplate =
  typeof houseOfFadesTemplate;