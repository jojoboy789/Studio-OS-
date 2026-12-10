"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Camera,
  MapPin,
  Menu,
  Scissors,
  X,
} from "lucide-react";
import { useRef } from "react";
import type { SalonWebsiteData } from "./config/template.types";
import OpeningHoursSection from "../shared/OpeningHoursSection";
import { houseOfFadesDefaultData } from "./config/default-data";
import type { CSSProperties } from "react";

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 34,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  },
};

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.16 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

function ParallaxImage({
  image,
}: {
  image: string;
}) {
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    ["-12%", "12%"]
  );

  return (
    <div ref={ref} className="parallax-wrapper">
      <motion.div
        className="parallax-image"
        style={{
          backgroundImage: `url("${image}")`,
          y,
        }}
      />
    </div>
  );
}


function GalleryScrollCard({
  item,
  index,
}: {
  item: {
  label: string;
  className: string;
  image: string;
};
  index: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const scale = useTransform(scrollYProgress, [0, 0.35, 0.7, 1], [0.92, 1, 1, 0.94]);

  return (
    <motion.div
      ref={ref}
      className={`gallery-item ${item.className}`}
      style={{ y, scale }}
    >
      <motion.div
        className="gallery-image"
        style={{ backgroundImage: `url("${item.image}")` }}
        whileHover={{ scale: 1.07 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      />
      <span className="gallery-label">{item.label}</span>
      <span className="gallery-index">0{index + 1}</span>
    </motion.div>
  );
}

type HomeProps = {
  websiteData?: SalonWebsiteData;
  bookingUrl?: string;
};

export default function Home({
  websiteData = houseOfFadesDefaultData,
  bookingUrl = "/booking",
}: HomeProps) {
  const BOOKING_URL = bookingUrl;
  const copy = websiteData.copy ?? {};
  const t = (key: string, fallback: string) => copy[key]?.trim() || fallback;

  const services = websiteData.services
    .filter((service) => service.active)
    .map((service, index) => ({
      number: String(index + 1).padStart(2, "0"),
      name: service.name,
      description: service.description,
      price: `€${service.price}`,
      categoryId: service.categoryId || service.category || "hair",
      categoryName: service.categoryName || (service.category === "beard" ? "Baard" : service.category === "combo" ? "Combinatie" : "Haar"),
    }));
  const serviceGroups = Array.from(new Set(services.map((service) => service.categoryId)))
    .map((id) => ({ id, name: services.find((service) => service.categoryId === id)?.categoryName ?? "Diensten", services: services.filter((service) => service.categoryId === id) }));

  const gallery = websiteData.gallery
    .filter((image) => image.active)
    .map((image) => ({
      label: image.alt,
      className: "",
      image: image.url,
    }));
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
  const params = new URLSearchParams();

  params.append("family", websiteData.branding.headingFont);
  params.append("family", websiteData.branding.bodyFont);
  params.append("display", "swap");

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?${params.toString()}`;

  document.head
    .querySelectorAll('link[data-studioos-template-fonts="true"]')
    .forEach((existingLink) => existingLink.remove());

  link.dataset.studioosTemplateFonts = "true";
  document.head.appendChild(link);

  return () => {
    link.remove();
  };
}, [
  websiteData.branding.headingFont,
  websiteData.branding.bodyFont,
]);
  const heroRef = useRef<HTMLElement | null>(null);

  // Cinematic transforms tied directly to the hero section's scroll position.
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageScale = useTransform(heroProgress, [0, 1], [1, 1.28]);
  const heroImageY = useTransform(heroProgress, [0, 1], ["0%", "18%"]);
  const heroTextY = useTransform(heroProgress, [0, 1], ["0%", "48%"]);
  const heroTextOpacity = useTransform(heroProgress, [0, 0.72, 1], [1, 0.25, 0]);
  const heroTextScale = useTransform(heroProgress, [0, 1], [1, 0.88]);

  // Tracks the visitor's full-page scroll position for the progress bar.
  const { scrollYProgress } = useScroll();
  const scrollProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main
  style={{
    "--black": websiteData.branding.primaryColor,
    "--white": websiteData.branding.secondaryColor,
    "--yellow": websiteData.branding.accentColor,
    "--text": websiteData.branding.textColor ?? websiteData.branding.primaryColor,
    "--heading": websiteData.branding.headingColor ?? websiteData.branding.primaryColor,
    "--muted": websiteData.branding.mutedTextColor ?? "#777777",
    "--font-heading": `"${websiteData.branding.headingFont}", serif`,
    "--font-body": `"${websiteData.branding.bodyFont}", sans-serif`,
  } as CSSProperties}
>
      <motion.div
        className="scroll-progress"
        style={{ scaleX: scrollProgress }}
        aria-hidden="true"
      />
      <div className="announcement">
  <span>{websiteData.business.name.toUpperCase()}</span>
  <span className="announcement-right">
    {websiteData.business.city.toUpperCase()}
    <span className="tiny-dot" />
    {t("announcement", "EST. WITH PRECISION")}
  </span>
</div>
      <header className="site-header">
        <a href="#home" className="brand" aria-label={`${websiteData.business.name} home`}>
          <Image
            src={websiteData.branding.logo}
            alt={`${websiteData.business.name} logo`}
            width={76}
            height={76}
            priority
            className="brand-logo"
            unoptimized
          />
          <span className="brand-name">{websiteData.business.name}</span>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#services">{t("navServices", "SERVICES")}</a>
          <a href="#about">{t("navAbout", "THE HOUSE")}</a>
          <a href="#gallery">{t("navGallery", "GALLERY")}</a>
          <a href="#contact">{t("navContact", "CONTACT")}</a>
        </nav>

        <a className="header-book button-dark" href={BOOKING_URL}>
          BOOK AN APPOINTMENT <ArrowRight size={15} />
        </a>

        <button className="mobile-menu-button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav className="mobile-nav" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}>
            <a href="#services" onClick={closeMenu}>{t("navServices", "SERVICES")}</a>
            <a href="#about" onClick={closeMenu}>{t("navAbout", "THE HOUSE")}</a>
            <a href="#gallery" onClick={closeMenu}>{t("navGallery", "GALLERY")}</a>
            <a href="#contact" onClick={closeMenu}>{t("navContact", "CONTACT")}</a>
            <a href={BOOKING_URL} onClick={closeMenu} className="mobile-book">BOOK AN APPOINTMENT <ArrowRight size={16} /></a>
          </motion.nav>
        )}
      </AnimatePresence>

      <section ref={heroRef} className="hero" id="home">
        <motion.div
          className="hero-image"
          style={{ scale: heroImageScale, y: heroImageY, transformOrigin: "center center" }}
        >
          <ParallaxImage image={websiteData.branding.heroImage} />
        </motion.div>
        <div className="hero-shade" />
        <motion.div
          className="hero-content"
          style={{ y: heroTextY, opacity: heroTextOpacity, scale: heroTextScale }}
        >
          <motion.div className="eyebrow hero-eyebrow" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <span className="eyebrow-line" /> {t("heroEyebrow", "THE ART OF THE CUT")}
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.3 }}>
            {t("heroTitleFirst", "YOUR STYLE.")}<br /><em>{t("heroTitleSecond", "OUR CRAFT.")}</em>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }}>
            {t("heroDescription", "More than a haircut. It’s the details, the atmosphere and the confidence when you walk out.")}
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
            <a href={BOOKING_URL} className="button-yellow">{t("heroPrimaryButton", "BOOK YOUR CHAIR")} <ArrowRight size={17} /></a>
            <a href="#services" className="text-link">{t("heroSecondaryButton", "EXPLORE OUR SERVICES")} <ArrowDown size={15} /></a>
          </motion.div>
        </motion.div>
        <div className="hero-side-note">{t("heroSideNote", "CUT WITH INTENTION · FINISHED WITH PRECISION")}</div>
        <div className="hero-bottom">
  <span>{t("heroBottomLabel", `${websiteData.business.name.toUpperCase()} — BARBER EXPERIENCE`)}</span>
  <span>{t("scrollLabel", "SCROLL TO EXPLORE")} <ArrowDown size={13} /></span>
</div>
      </section>

      <section className="intro-strip">
        <p>{t("introLeft", "NOT JUST A CUT. A STATEMENT.")}</p>
        <div className="intro-mark"><Scissors size={23} strokeWidth={1.5} /></div>
        <p>{t("introRight", "BUILT ON PRECISION.")}</p>
      </section>

      <section className="section services-section" id="services">
        <Reveal className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> {t("servicesEyebrow", "WHAT WE DO")}</div>
            <h2>{t("servicesTitleFirst", "THE RIGHT CUT.")}<br /><em>{t("servicesTitleSecond", "EVERY TIME.")}</em></h2>
          </div>
          <p className="section-intro">{t("servicesDescription", "Good grooming starts with the right details. Find your service and let’s get you looking sharp.")}</p>
        </Reveal>

        <div className="services-list">
          {serviceGroups.map((group) => (
            <div key={group.id} className="service-category-group">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[.2em] opacity-70">{group.name}</h3>
              {group.services.map((service, index) => (
                <Reveal key={service.number} delay={index * 0.06}>
                  <a className="service-row" href={BOOKING_URL}>
                    <span className="service-number">{service.number}</span>
                    <span className="service-info"><strong>{service.name}</strong><small>{service.description}</small></span>
                    <span className="service-price">{service.price}</span>
                    <span className="service-arrow"><ArrowUpRightIcon /></span>
                  </a>
                </Reveal>
              ))}
            </div>
          ))}
        </div>
        <div className="services-foot">
          <span>{t("servicesFootnote", "ALL SERVICES ARE BOOKED ONLINE")}</span>
          <a href={BOOKING_URL} className="underlined-link">{t("servicesLink", "VIEW AVAILABILITY")} <ArrowRight size={15} /></a>
        </div>
      </section>

      <section className="about-section" id="about">
  <div className="about-photo">
    <ParallaxImage image={websiteData.branding.aboutImage} />
    <div className="about-photo-label">{t("aboutPhotoLabel", "THE CRAFT / THE EXPERIENCE")}</div>
  </div>

  <div className="about-copy">
    <Reveal>
      <div className="eyebrow">
      <span className="eyebrow-line" /> {t("aboutEyebrow", "GET TO KNOW US")}
    </div>

      <h2>{t("aboutTitleFirst", "DETAILS MAKE")}<br />{t("aboutTitleSecond", "THE DIFFERENCE.")}</h2>

      <p>{websiteData.business.description}</p>

      <p>{t("aboutSecondDescription", "Discover our services, meet our team and experience the difference.")}</p>

      <a href={BOOKING_URL} className="button-yellow">
        {t("aboutButton", "COME THROUGH")} <ArrowRight size={16} />
      </a>
    </Reveal>

    <div className="about-stamp">
      <span>{websiteData.business.name.toUpperCase()}</span>
      <i>✳</i>
    </div>
  </div>
</section>

      <section className="section gallery-section" id="gallery">
        <Reveal className="section-heading gallery-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> {t("galleryEyebrow", "FRESH FROM THE CHAIR")}</div>
            <h2>{t("galleryTitleFirst", "THE WORK")}<br /><em>{t("galleryTitleSecond", "SPEAKS.")}</em></h2>
          </div>
          <p className="section-intro">{t("galleryDescription", "A little look at the craft. Follow along for more cuts, details and fresh looks.")}</p>
        </Reveal>
        <div className="gallery-grid">
          {gallery.map((item, index) => (
            <Reveal key={item.label} delay={index * 0.08}>
              <GalleryScrollCard item={item} index={index} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="booking-banner">
        <div className="booking-banner-inner">
          <div className="eyebrow"><span className="eyebrow-line" /> {t("bookingEyebrow", "YOUR CHAIR IS WAITING")}</div>
          <h2>{t("bookingTitleFirst", "READY FOR A")}<br /><em>{t("bookingTitleSecond", "FRESH START?")}</em></h2>
          <p>{t("bookingDescription", "Pick your service. Choose your moment. We’ll take care of the rest.")}</p>
          <a href={BOOKING_URL} className="button-dark">{t("bookingButton", "BOOK YOUR APPOINTMENT")} <ArrowRight size={17} /></a>
          <span className="banner-star">✳</span>
        </div>
      </section>

      <OpeningHoursSection openingHours={websiteData.openingHours} timeOff={websiteData.timeOff} />

      <footer className="footer" id="contact" data-footer-name={websiteData.business.name}>
        <div className="footer-top">
          <div className="footer-brand">
            <Image
              src={websiteData.branding.logo}
              alt={`${websiteData.business.name} logo`}
              width={70}
              height={70}
              className="footer-logo"
              unoptimized
            />
            <div>
              <strong>{websiteData.business.name}</strong>
              <small>{t("footerTagline", "THE ART OF THE CUT.")}</small>
            </div>
          </div>

          <div className="footer-cta">
            <span>{t("footerCtaLabel", "DON’T WAIT FOR A GOOD HAIR DAY.")}</span>
            <a href={BOOKING_URL}>
              {t("footerCtaButton", "MAKE ONE HAPPEN")} <ArrowRight size={16} />
            </a>
          </div>
        </div>
        <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {websiteData.business.name.toUpperCase()}. ALL RIGHTS RESERVED.
        </span>

        {(websiteData.business.address || websiteData.business.city) && (
  <span className="footer-location">
    <MapPin size={14} />
    {[
      websiteData.business.address,
      websiteData.business.postalCode,
      websiteData.business.city,
    ].filter(Boolean).join(", ")}
  </span>
)}

{websiteData.business.phone && (
  <a href={`tel:${websiteData.business.phone}`} className="footer-contact">
    {websiteData.business.phone}
  </a>
)}

{websiteData.business.email && (
  <a href={`mailto:${websiteData.business.email}`} className="footer-contact">
    {websiteData.business.email}
  </a>
)}

        <div className="footer-socials" aria-label="Instagram accounts">
          <a
            href="https://www.instagram.com/captured_by_jonas?knvt=MWUyZXQzaWE2OG1heg=="
            target="_blank"
            rel="noopener noreferrer"
            className="footer-social-button"
            aria-label="Instagram van Jonas"
          >
            <Camera size={16} />
            <span><small>JONAS</small>@captured_by_jonas</span>
            <ArrowRight size={14} className="footer-social-arrow" />
          </a>
          <a
            href="https://www.instagram.com/houseoffades.berlare?hvrq=N25qOXNob29qMXI="
            target="_blank"
            rel="noopener noreferrer"
            className="footer-social-button"
            aria-label="Instagram van Nado"
          >
            <Camera size={16} />
            <span><small>NADO</small>@houseoffades.berlare</span>
            <ArrowRight size={14} className="footer-social-arrow" />
          </a>
        </div>

        <span>{t("footerBottomNote", "MADE FOR GOOD HAIR DAYS.")}</span>
      </div>
      </footer>
    </main>
  );
}

function ArrowUpRightIcon() {
  return <ArrowRight size={18} className="diagonal-arrow" />;
}
