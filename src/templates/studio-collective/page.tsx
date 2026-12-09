"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Camera, Menu, X } from "lucide-react";
import type { SalonWebsiteData } from "../house-of-fades/config/template.types";
import OpeningHoursSection from "../shared/OpeningHoursSection";
import { studioCollectiveDefaultData } from "./config/default-data";

export default function StudioCollective({ websiteData = studioCollectiveDefaultData, bookingUrl = "/booking" }: { websiteData?: SalonWebsiteData; bookingUrl?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState("services");
  useEffect(() => {
    const collapseOnScroll = () => setRailCollapsed(window.scrollY > 80);
    window.addEventListener("scroll", collapseOnScroll, { passive: true });
    collapseOnScroll();
    return () => window.removeEventListener("scroll", collapseOnScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ["about", "services", "gallery", "next-chapter", "contact"];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter((section): section is HTMLElement => section !== null);
    if (!("IntersectionObserver" in window) || sections.length === 0) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, { rootMargin: "-18% 0px -58% 0px", threshold: [0, 0.1, 0.25, 0.5] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const copy = websiteData.copy ?? {};
  const t = (key: string, fallback: string) => copy[key]?.trim() || fallback;
  const salonName = websiteData.business.name?.trim() || "Studio Collective";
  const initials = salonName.replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/[\s-]+/).filter(Boolean).slice(0, 2).map((part) => Array.from(part)[0]?.toLocaleUpperCase()).join("") || "SC";
  const services = websiteData.services.filter((item) => item.active);
  const groups = Array.from(new Set(services.map((item) => item.categoryId || item.category || "other"))).map((id) => ({
    id,
    name: services.find((item) => (item.categoryId || item.category || "other") === id)?.categoryName || "Diensten",
    items: services.filter((item) => (item.categoryId || item.category || "other") === id),
  }));
  const gallery = websiteData.gallery.filter((item) => item.active);
  const style = {
    "--sc-ink": websiteData.branding.primaryColor,
    "--sc-paper": websiteData.branding.secondaryColor,
    "--sc-accent": websiteData.branding.accentColor,
    "--sc-text-color": websiteData.branding.textColor || websiteData.branding.primaryColor,
    "--sc-heading-color": websiteData.branding.headingColor || websiteData.branding.primaryColor,
    "--sc-muted": websiteData.branding.mutedTextColor || "#77796F",
    "--sc-heading": `"${websiteData.branding.headingFont}", Georgia, serif`,
    "--sc-body": `"${websiteData.branding.bodyFont}", Arial, sans-serif`,
  } as CSSProperties;

  useEffect(() => {
    const fonts = [websiteData.branding.headingFont, websiteData.branding.bodyFont].filter((font, index, all) => all.indexOf(font) === index);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.dataset.studioCollectiveFonts = "true";
    link.href = `https://fonts.googleapis.com/css2?${fonts.map((font) => `family=${encodeURIComponent(font).replace(/%20/g, "+")}:wght@400;500;600;700;800`).join("&")}&display=swap`;
    document.head.querySelectorAll('link[data-studio-collective-fonts="true"]').forEach((node) => node.remove());
    document.head.appendChild(link);
    return () => link.remove();
  }, [websiteData.branding.headingFont, websiteData.branding.bodyFont]);

  return (
    <main className={`studio-collective${railCollapsed ? " sc-rail-collapsed" : ""}`} style={style}>
      <aside className="sc-rail">
        <button className="sc-rail-toggle" type="button" onClick={() => setRailCollapsed((collapsed) => !collapsed)} aria-label={railCollapsed ? "Navigatie openen" : "Navigatie inklappen"} aria-expanded={!railCollapsed}><Menu size={18}/><span>MENU</span></button>
        <a href="#home" className="sc-rail-mark" aria-label={salonName}>{websiteData.branding.logo?.trim() ? <Image src={websiteData.branding.logo} alt={salonName} width={42} height={42} unoptimized /> : <span>{initials}</span>}</a>
        <span className="sc-rail-label">THE COLLECTIVE / {new Date().getFullYear()}</span>
        <nav aria-label="Hoofdnavigatie">
          <a href="#about" className={activeSection === "about" ? "is-active" : undefined} aria-current={activeSection === "about" ? "location" : undefined} onClick={() => setActiveSection("about")}><b>01</b><span>{t("navAbout", "OVER ONS")}</span></a>
          <a href="#services" className={activeSection === "services" ? "is-active" : undefined} aria-current={activeSection === "services" ? "location" : undefined} onClick={() => setActiveSection("services")}><b>02</b><span>{t("navServices", "DIENSTEN")}</span></a>
          <a href="#gallery" className={activeSection === "gallery" ? "is-active" : undefined} aria-current={activeSection === "gallery" ? "location" : undefined} onClick={() => setActiveSection("gallery")}><b>03</b><span>{t("navGallery", "STUDIO")}</span></a>
          <a href="#next-chapter" className={activeSection === "next-chapter" ? "is-active" : undefined} aria-current={activeSection === "next-chapter" ? "location" : undefined} onClick={() => setActiveSection("next-chapter")}><b>04</b><span>{t("navBooking", "YOUR NEXT CHAPTER")}</span></a>
          <a href="#contact" className={activeSection === "contact" ? "is-active" : undefined} aria-current={activeSection === "contact" ? "location" : undefined} onClick={() => setActiveSection("contact")}><b>05</b><span>{t("navContact", "CONTACT / OPENINGSUREN")}</span></a>
        </nav>
        <span className="sc-rail-bottom">{websiteData.business.city || "YOUR CITY"}</span>
      </aside>

      <div className="sc-main">
        <div className="sc-topline"><span>{t("announcement", "A SPACE FOR EVERY STYLE")}</span><span>{websiteData.business.city || "YOUR CITY"} · BELGIUM</span><span>EST. {new Date().getFullYear()}</span></div>
        <header className="sc-mobile-header">
          <a href="#home">{websiteData.business.name}</a>
          <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Menu sluiten" : "Menu openen"} aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button>
        </header>
        {menuOpen && <nav className="sc-mobile-nav"><a href="#services" onClick={() => setMenuOpen(false)}>{t("navServices", "Diensten")}</a><a href="#about" onClick={() => setMenuOpen(false)}>{t("navAbout", "Over ons")}</a><a href="#gallery" onClick={() => setMenuOpen(false)}>{t("navGallery", "Studio")}</a><a href="#contact" onClick={() => setMenuOpen(false)}>{t("navContact", "Contact")}</a><a href={bookingUrl}>{t("heroPrimaryButton", "Boek je afspraak")} <ArrowUpRight size={15}/></a></nav>}

        <section className="sc-hero" id="home">
          <div className="sc-hero-heading">
            <div className="sc-hero-overline"><span className="sc-index">01 / THE COLLECTIVE</span><span>{t("heroEyebrow", "GOOD HAIR HAS NO LABELS")}</span></div>
            <h1>{t("heroTitleFirst", "A PLACE TO")} <em>{t("heroTitleSecond", "BELONG.")}</em></h1>
            <div className="sc-hero-subline"><p>{t("heroDescription", "Een moderne salon voor iedereen. Persoonlijke aandacht, sterke skills en ruimte om helemaal jezelf te zijn.")}</p><a href="#services">{t("heroSecondaryButton", "ONTDEK DE STUDIO")} <ArrowDownRight size={17}/></a></div>
          </div>
          <div className="sc-collage">
            <div className="sc-collage-main"><Image src={websiteData.branding.heroImage} alt={salonName} fill priority unoptimized sizes="(max-width: 760px) 100vw, 65vw"/><span className="sc-collage-tag">CUT / COLOUR / CARE</span><span className="sc-collage-number">FIG. 01</span></div>
            <div className="sc-collage-note"><span className="sc-kicker">MORE THAN A SALON</span><strong>{t("heroSideNote", "A COLLECTIVE OF INDIVIDUALS.")}</strong><p>{t("introDescription", "Different styles. Shared standards. A space made for everyone.")}</p><a href={bookingUrl}>{t("heroPrimaryButton", "BOEK JE AFSPRAAK")} <ArrowUpRight size={16}/></a></div>
            <div className="sc-collage-secondary"><Image src={websiteData.branding.aboutImage} alt={t("aboutPhotoLabel", "Een blik in de studio")} fill unoptimized sizes="(max-width: 760px) 50vw, 22vw"/><span>INSIDE THE COLLECTIVE</span></div>
          </div>
          <div className="sc-hero-footer"><span>HAIR / BEAUTY / BARBER / YOU</span><span>SCROLL TO EXPLORE <ArrowDown size={13}/></span></div>
        </section>

        <section className="sc-manifesto" id="about">
          <div className="sc-manifesto-index"><span>01</span><span>OUR POINT OF VIEW</span></div>
          <div className="sc-manifesto-copy"><span className="sc-kicker">{t("aboutEyebrow", "THE STUDIO PHILOSOPHY")}</span><h2>{t("aboutTitleFirst", "EVERYONE")}<br/><em>{t("aboutTitleSecond", "BELONGS HERE.")}</em></h2><p>{websiteData.business.description}</p><p>{t("aboutSecondDescription", "Geen vaste regels of hokjes. Gewoon goed advies, vakmanschap en een behandeling die bij jou past.")}</p><a href={bookingUrl}>{t("aboutButton", "ONTMOET ONS IN DE STUDIO")} <ArrowUpRight size={16}/></a></div>
          <div className="sc-manifesto-graphic" aria-hidden="true"><span>{initials}</span><i>✳</i></div>
        </section>

        <section className="sc-services" id="services">
          <div className="sc-services-head"><div><span className="sc-kicker">{t("servicesEyebrow", "03 / THE MENU")}</span><h2>{t("servicesTitleFirst", "THE")} <em>{t("servicesTitleSecond", "LINE-UP.")}</em></h2></div><p>{t("servicesDescription", "Van een frisse coupe tot kleur, styling en baardverzorging. Ontdek alle behandelingen en kies wat bij je past.")}</p><span className="sc-section-count">{services.length.toString().padStart(2, "0")} SERVICES</span></div>
          {groups.length ? <div className="sc-service-index">{groups.map((group, groupIndex) => <div className="sc-service-group" key={group.id}><div className="sc-service-group-title"><span>0{groupIndex + 1}</span><h3>{group.name}</h3><span>{group.items.length.toString().padStart(2, "0")} ITEMS</span></div><div className="sc-service-list">{group.items.map((item, index) => <a href={bookingUrl} className="sc-service-row" key={item.id}><span className="sc-service-no">{String(index + 1).padStart(2, "0")}</span><span className="sc-service-name"><strong>{item.name}</strong><small>{item.description}</small></span><span className="sc-service-duration">{item.duration} MIN</span><strong className="sc-service-price">€{item.price.toLocaleString("nl-BE", {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong><ArrowUpRight className="sc-service-arrow" size={17}/></a>)}</div></div>)}</div> : <p className="sc-empty">De diensten worden binnenkort toegevoegd.</p>}
          <div className="sc-services-bottom"><span>{t("servicesFootnote", "ALLE PRIJZEN INCLUSIEF BTW.")}</span><a href={bookingUrl}>{t("servicesLink", "BEKIJK ALLE DIENSTEN EN BOEK")} <ArrowRight size={16}/></a></div>
        </section>

        <section className="sc-gallery" id="gallery">
          <div className="sc-gallery-head"><div><span className="sc-kicker">{t("galleryEyebrow", "04 / VISUAL JOURNAL")}</span><h2>{t("galleryTitleFirst", "THE")} <em>{t("galleryTitleSecond", "COLLECTIVE.")}</em></h2></div><p>{t("galleryDescription", "Een sfeerimpressie van onze studio en het werk waar we trots op zijn.")}</p></div>
          <div className="sc-gallery-mosaic">{gallery.map((item, index) => <figure className={`sc-gallery-item sc-gallery-item-${index % 4}`} key={item.id}><div><Image src={item.url} alt={item.alt} fill unoptimized sizes="(max-width:760px) 50vw, 40vw"/></div><figcaption><span>0{index + 1}</span>{item.alt}</figcaption></figure>)}</div>
        </section>

        <section className="sc-booking" id="next-chapter">
          <div className="sc-booking-index"><span>04</span><span>YOUR NEXT CHAPTER</span></div><div className="sc-booking-content"><span className="sc-kicker">{t("bookingEyebrow", "YOUR NEXT LOOK STARTS HERE")}</span><h2>{t("bookingTitleFirst", "COME AS")}<br/><em>{t("bookingTitleSecond", "YOU ARE.")}</em></h2><p>{t("bookingDescription", "Kies je behandeling en plan eenvoudig online je moment in.")}</p><a href={bookingUrl}>{t("bookingButton", "PLAN JE AFSPRAAK")} <ArrowUpRight size={19}/></a></div><span className="sc-booking-watermark">{initials}</span>
        </section>

        <div id="contact">
          <OpeningHoursSection openingHours={websiteData.openingHours} timeOff={websiteData.timeOff}/>
        </div>

        <footer className="sc-footer">
          <div className="sc-footer-top"><div><span className="sc-kicker">THE COLLECTIVE / {new Date().getFullYear()}</span><strong>{websiteData.business.name}</strong><small>{t("footerTagline", "GOOD HAIR. GOOD ENERGY.")}</small></div><div className="sc-footer-action"><span className="sc-footer-cta-label">{t("footerCtaLabel", "LET’S FIND YOUR NEXT LOOK.")}</span><a className="sc-footer-book" href={bookingUrl}>{t("footerCtaButton", "BOEK JE AFSPRAAK")} <ArrowUpRight size={17}/></a></div></div>
          <div className="sc-footer-details"><div><span>FIND US</span><p>{[websiteData.business.address, websiteData.business.postalCode, websiteData.business.city].filter(Boolean).join(", ") || websiteData.business.city}</p></div><div><span>SAY HELLO</span>{websiteData.business.phone && <a href={`tel:${websiteData.business.phone}`}>{websiteData.business.phone}</a>}{websiteData.business.email && <a href={`mailto:${websiteData.business.email}`}>{websiteData.business.email}</a>}</div><div><span>FOLLOW ALONG</span>{websiteData.business.instagram && <a href={websiteData.business.instagram} target="_blank" rel="noreferrer"><Camera size={14}/> INSTAGRAM</a>}</div></div>
          <div className="sc-footer-bottom"><span>© {new Date().getFullYear()} {websiteData.business.name.toUpperCase()}</span><span>{t("footerBottomNote", "MADE FOR EVERY YOU.")}</span><a href="#home">BACK TO TOP ↑</a></div>
        </footer>
      </div>
    </main>
  );
}
