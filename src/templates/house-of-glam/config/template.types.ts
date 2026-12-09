export interface TemplateService {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  categoryId?: string;
  categoryName?: string;
  active: boolean;
}

export interface TemplateGalleryImage {
  id: string;
  url: string;
  alt: string;
  active: boolean;
}

export interface TemplateBusinessInfo {
  name: string;
  description: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  email: string;
  instagram: string;
}

export interface TemplateBranding {
  logo: string;
  heroImage: string;
  aboutImage: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor?: string;
  headingColor?: string;
  mutedTextColor?: string;
  bodyFont: string;
  headingFont: string;
}

export interface TemplateOpeningHoursDay {
  open: string;
  close: string;
  closed: boolean;
  breakEnabled?: boolean;
  breakStart?: string;
  breakEnd?: string;
}

export interface TemplateTimeOff {
  startDate: string;
  endDate: string;
}

export interface SalonWebsiteData {
  openingHours?: Record<string, TemplateOpeningHoursDay | null> | null;
  timeOff?: TemplateTimeOff[];
  business: TemplateBusinessInfo;
  branding: TemplateBranding;
  services: TemplateService[];
  gallery: TemplateGalleryImage[];
  copy?: Record<string, string>;
}