
import type { SalonWebsiteData } from "./template.types";

export const houseOfFadesDefaultData: SalonWebsiteData = {
  business: {
    name: "House of Fades",
    description:
      "More than a haircut. It's the details, the atmosphere and the confidence when you walk out.",
    address: "Kerkstraat 43",
    postalCode: "9290",
    city: "Berlare",
    phone: "",
    email: "",
    instagram: "https://www.instagram.com/houseoffades.berlare/",
  },

  branding: {
  logo: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=160&q=80",
  heroImage: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=2200&q=90",
  aboutImage: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1300&q=90",
  primaryColor: "#111111",
  secondaryColor: "#FFFFFF",
  accentColor: "#FFE15A",
  bodyFont: "DM Sans",
  headingFont: "Playfair Display",
},

  services: [
    {
      id: "the-fade",
      name: "The Fade",
      description: "A clean fade, finished with precision.",
      price: 30,
      duration: 30,
      category: "hair",
      active: true,
    },
    {
      id: "hair-and-beard",
      name: "Hair & Beard",
      description: "Your style, shaped to perfection.",
      price: 35,
      duration: 45,
      category: "combo",
      active: true,
    },
    {
      id: "quick-trim",
      name: "Quick Trim",
      description: "Sharp lines. Clean details.",
      price: 18,
      duration: 20,
      category: "hair",
      active: true,
    },
    {
      id: "kids",
      name: "Kids",
      description: "The complete House of Fades experience.",
      price: 15,
      duration: 30,
      category: "hair",
      active: true,
    },
    {
      id: "nose-eyebrows",
      name: "Nose / Eyebrows",
      description: "The perfect finish.",
      price: 15,
      duration: 15,
      category: "hair",
      active: true,
    },
    {
      id: "beard",
      name: "Beard",
      description: "The master beard trim.",
      price: 15,
      duration: 20,
      category: "beard",
      active: true,
    },
    {
      id: "hot-towel-shave",
      name: "Hot Towel Shave",
      description: "The complete House of Fades experience.",
      price: 35,
      duration: 30,
      category: "beard",
      active: true,
    },
  ],

  gallery: [
    {
      id: "gallery-1",
      url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=85",
      alt: "House of Fades 1",
      active: true,
    },
    {
      id: "gallery-2",
      url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=85",
      alt: "House of Fades 2",
      active: true,
    },
    {
      id: "gallery-3",
      url: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=85",
      alt: "House of Fades 3",
      active: true,
    },
    {
      id: "gallery-4",
      url: "https://images.unsplash.com/photo-1593702295094-aea8c7c9f1d4?auto=format&fit=crop&w=900&q=85",
      alt: "House of Fades 4",
      active: true,
    },
    {
      id: "gallery-5",
      url: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=85",
      alt: "House of Fades 5",
      active: true,
    },
  ],
};