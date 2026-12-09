"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Camera, MapPin, Menu, X } from "lucide-react";
import type { CSSProperties } from "react";
import type { SalonWebsiteData } from "./config/template.types";
import { atelierNovaDefaultData } from "./config/default-data";
import OpeningHoursSection from "../shared/OpeningHoursSection";

type Props = { websiteData?: SalonWebsiteData; bookingUrl?: string };

export default function AtelierNova({ websiteData = atelierNovaDefaultData, bookingUrl = "/booking" }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const copy = websiteData.copy ?? {};
  const t = (key: string, fallback: string) => copy[key]?.trim() || fallback;
  const services = websiteData.services.filter((service) => service.active);
  const groups = Array.from(new Set(services.map((service) => service.categoryId || service.category || "hair"))).map((id) => ({
    id,
    name: services.find((service) => (service.categoryId || service.category || "hair") === id)?.categoryName || (id === "beard" ? "Baard" : id === "combo" ? "Combinatie" : "Diensten"),
    items: services.filter((service) => (service.categoryId || service.category || "hair") === id),
  }));
  const gallery = websiteData.gallery.filter((image) => image.active);
  const brandStyle = {
    "--nova-ink": websiteData.branding.primaryColor,
    "--nova-paper": websiteData.branding.secondaryColor,
    "--nova-accent": websiteData.branding.accentColor,
    "--nova-text": websiteData.branding.textColor ?? websiteData.branding.primaryColor,
    "--nova-heading": websiteData.branding.headingColor ?? websiteData.branding.primaryColor,
    "--nova-muted": websiteData.branding.mutedTextColor ?? "#74766E",
    "--nova-heading-font": `"${websiteData.branding.headingFont}", Georgia, serif`,
    "--nova-body-font": `"${websiteData.branding.bodyFont}", Arial, sans-serif`,
  } as CSSProperties;

  useEffect(() => {
    const families = [websiteData.branding.headingFont, websiteData.branding.bodyFont]
      .filter((font, index, all) => all.indexOf(font) === index)
      .map((font) => `family=${encodeURIComponent(font).replace(/%20/g, "+")}:wght@400;500;600;700;800`);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
    link.dataset.atelierNovaFonts = "true";
    document.head.querySelectorAll('link[data-atelier-nova-fonts="true"]').forEach((item) => item.remove());
    document.head.appendChild(link);
    return () => link.remove();
  }, [websiteData.branding.headingFont, websiteData.branding.bodyFont]);

  return (
    <main className="atelier-nova" style={brandStyle}>
      <div className="nova-utility">
        <span>{[websiteData.business.city, "BELGIUM"].filter(Boolean).join(" / ").toUpperCase()}</span>
        <span>{t("announcement", "AN EXPRESSION OF YOUR OWN")}</span>
        <a href={bookingUrl}>{t("utilityBook", "BOOK A VISIT")} <ArrowUpRight size={13} /></a>
      </div>

      <header className="nova-header">
        <a href="#home" className="nova-brand" aria-label={`${websiteData.business.name} home`}>
          {websiteData.branding.logo?.trim() ? <Image src={websiteData.branding.logo} alt={`${websiteData.business.name} logo`} width={52} height={52} unoptimized /> : null}
          <span>{websiteData.business.name || "Atelier Nova"}</span>
        </a>
        <nav className="nova-desktop-nav" aria-label="Hoofdnavigatie">
          <a href="#services">{t("navServices", "DIENSTEN")}</a>
          <a href="#about">{t("navAbout", "DE STUDIO")}</a>
          <a href="#gallery">{t("navGallery", "ONS WERK")}</a>
          <a href="#contact">{t("navContact", "CONTACT")}</a>
        </nav>
        <a className="nova-header-cta" href={bookingUrl}>{t("headerButton", "RESERVEER JE MOMENT")} <ArrowUpRight size={15} /></a>
        <button type="button" className="nova-menu-button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Menu sluiten" : "Menu openen"} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>
      </header>
      <AnimatePresence>
        {menuOpen && <motion.nav className="nova-mobile-nav" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
          <a href="#services" onClick={() => setMenuOpen(false)}>{t("navServices", "DIENSTEN")}</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>{t("navAbout", "DE STUDIO")}</a>
          <a href="#gallery" onClick={() => setMenuOpen(false)}>{t("navGallery", "ONS WERK")}</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>{t("navContact", "CONTACT")}</a>
          <a href={bookingUrl} onClick={() => setMenuOpen(false)}>{t("headerButton", "RESERVEER JE MOMENT")} <ArrowUpRight size={15} /></a>
        </motion.nav>}
      </AnimatePresence>

      <section className="nova-hero-full" id="home">
        <Image src={websiteData.branding.heroImage} alt={`${websiteData.business.name} salon`} fill priority unoptimized sizes="100vw" />
        <div className="nova-hero-shade" />
        <div className="nova-hero-topline"><span>01 / 04</span><span>{t("heroEyebrow", "A SPACE TO REDEFINE YOURSELF")}</span></div>
        <div className="nova-hero-overlay">
          <span className="nova-kicker"><i /> {websiteData.business.city || "YOUR CITY"} / EST. {new Date().getFullYear()}</span>
          <h1>{t("heroTitleFirst", "Beauty, with")}<br /><em>{t("heroTitleSecond", "a point of view.")}</em></h1>
          <div className="nova-hero-bottom">
            <p>{t("heroDescription", "Een moderne salonervaring, gevormd rond jouw persoonlijkheid, zorgvuldig vakmanschap en de details die jouw look uniek maken.")}</p>
            <a href={bookingUrl} className="nova-hero-button">{t("heroPrimaryButton", "ONTDEK DE STUDIO")} <ArrowUpRight size={17} /></a>
          </div>
        </div>
        <a className="nova-hero-scroll" href="#intro"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></a>
        <span className="nova-hero-caption">CAMPAIGN 01 / {websiteData.business.name.toUpperCase()}</span>
      </section>

      <section className="nova-intro" id="intro">
        <div className="nova-intro-index">A DIFFERENT KIND OF SALON</div>
        <div className="nova-intro-main">
          <span className="nova-kicker"><i /> {t("introLeft", "NIET ZOMAAR EEN LOOK.")}</span>
          <h2>{t("introRight", "Een look die bij jou past.")}</h2>
          <div className="nova-intro-foot">
            <span>CRAFTED WITH INTENTION<br />MADE TO BE YOURS</span>
            <a href="#services">DISCOVER OUR APPROACH <ArrowDown size={14} /></a>
          </div>
        </div>
        <div className="nova-intro-stamp">N<span>✳</span>A</div>
      </section>

      <section className="nova-about" id="about">
        <div className="nova-about-image">
          <Image src={websiteData.branding.aboutImage} alt={websiteData.business.name} fill unoptimized sizes="(max-width: 760px) 100vw, 56vw" />
          <span className="nova-photo-number">02 / THE STUDIO</span>
        </div>
        <div className="nova-about-copy">
          <span className="nova-kicker"><i /> {t("aboutEyebrow", "ONS VERHAAL")}</span>
          <h2>{t("aboutTitleFirst", "AANDACHT VOOR")}<br /><em>{t("aboutTitleSecond", "ELK DETAIL.")}</em></h2>
          <p>{websiteData.business.description}</p>
          <p>{t("aboutSecondDescription", "Neem plaats, kom tot rust en laat ons samen jouw volgende look creëren.")}</p>
          <a className="nova-underlined-link" href={bookingUrl}>{t("aboutButton", "ONTDEK ONS VERHAAL")} <ArrowUpRight size={16} /></a>
          <span className="nova-about-aside">GOOD HAIR IS A FEELING.</span>
        </div>
      </section>

      <section className="nova-services" id="services">
        <div className="nova-services-heading">
          <div><span className="nova-kicker"><i /> {t("servicesEyebrow", "ONZE EXPERTISE")}</span><h2>{t("servicesTitleFirst", "The service")}<br /><em>{t("servicesTitleSecond", "edit.")}</em></h2></div>
          <p>{t("servicesDescription", "Een doordachte selectie van knip-, kleur- en verzorgingsbehandelingen. Helemaal rond jou opgebouwd.")}</p>
          <span className="nova-section-count">03 — SERVICES</span>
        </div>
        {services.length === 0 ? <p className="nova-empty-services">Onze diensten worden binnenkort toegevoegd.</p> : (
          <div className="nova-price-editorial">
            {groups.map((group, groupIndex) => <section className="nova-price-group" key={group.id}>
              <div className="nova-price-category"><span>0{groupIndex + 1}</span><h3>{group.name}</h3><span>{String(group.items.length).padStart(2, "0")} SERVICES</span></div>
              <div className="nova-price-items">
                {group.items.map((service) => <a href={bookingUrl} className="nova-price-row" key={service.id}>
                  <span className="nova-price-name"><strong>{service.name}</strong><small>{service.description}</small></span>
                  <span className="nova-price-duration">{service.duration} MIN</span>
                  <strong className="nova-price-value">€{service.price.toLocaleString("nl-BE", {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong>
                  <ArrowUpRight className="nova-price-arrow" size={17} />
                </a>)}
              </div>
            </section>)}
          </div>
        )}
        <a href={bookingUrl} className="nova-all-services">{t("bookingButton", "RESERVEER JE MOMENT")} <ArrowUpRight size={16} /></a>
      </section>

      <section className="nova-gallery" id="gallery">
        <div className="nova-gallery-heading">
          <div><span className="nova-kicker"><i /> {t("galleryEyebrow", "GECUREERD WERK")}</span><h2>{t("galleryTitleFirst", "Selected")}<br /><em>{t("galleryTitleSecond", "work.")}</em></h2></div>
          <p>{t("galleryDescription", "Een selectie van recente looks en creatieve expressies uit onze studio.")}</p>
          <span className="nova-section-count">04 — VISUAL DIARY</span>
        </div>
        {gallery.length > 0 && <div className="nova-gallery-grid">
          {gallery.map((image, index) => <a href={bookingUrl} className={`nova-gallery-item nova-gallery-item-${index % 5}`} key={image.id}>
            <Image src={image.url} alt={image.alt} fill unoptimized sizes="(max-width: 760px) 50vw, 40vw" />
            <span>{String(index + 1).padStart(2, "0")} / {image.alt}</span>
          </a>)}
        </div>}
      </section>

      <section className="nova-booking-banner">
        <div className="nova-booking-number">05</div>
        <div className="nova-booking-copy">
          <span className="nova-kicker"><i /> {t("bookingEyebrow", "JOUW MOMENT BEGINT HIER")}</span>
          <h2>{t("bookingTitleFirst", "Your next chapter")}<br /><em>{t("bookingTitleSecond", "starts here.")}</em></h2>
          <p>{t("bookingDescription", "Kies je behandeling en reserveer het moment dat bij jou past.")}</p>
        </div>
        <a href={bookingUrl}>{t("bookingButton", "RESERVEER JE MOMENT")} <ArrowUpRight size={20} /></a>
        <span className="nova-booking-watermark">NOVA</span>
      </section>

      <OpeningHoursSection openingHours={websiteData.openingHours} timeOff={websiteData.timeOff} />

      <footer className="nova-footer" id="contact">
        <div className="nova-footer-top">
          <div><strong>{websiteData.business.name}</strong><span>{t("footerTagline", "AN EXPRESSION OF YOUR OWN.")}</span></div>
          <div className="nova-footer-cta"><span>{t("footerCtaLabel", "KLAAR VOOR EEN NIEUWE LOOK?")}</span><a href={bookingUrl}>{t("footerCtaButton", "MAAK EEN AFSPRAAK")} <ArrowUpRight size={15} /></a></div>
        </div>
        <div className="nova-footer-bottom">
          <span>© {new Date().getFullYear()} {websiteData.business.name.toUpperCase()}</span>
          {(websiteData.business.address || websiteData.business.city) && <span><MapPin size={13} /> {[websiteData.business.address, websiteData.business.postalCode, websiteData.business.city].filter(Boolean).join(", ")}</span>}
          {websiteData.business.phone && <a href={`tel:${websiteData.business.phone}`}>{websiteData.business.phone}</a>}
          {websiteData.business.email && <a href={`mailto:${websiteData.business.email}`}>{websiteData.business.email}</a>}
          {websiteData.business.instagram && <a href={websiteData.business.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Camera size={15} /></a>}
          <span>{t("footerBottomNote", "MET AANDACHT GEMAAKT.")}</span>
        </div>
      </footer>
    </main>
  );
}
