"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import FaqAccordion from "./FaqAccordion";
import ApplicationWizard from "./ApplicationWizard";
import NewsletterPopup from "./NewsletterPopup";
import FooterNewsletter from "./FooterNewsletter";
import {
  ArrowRight, CalendarDays, ChartLine, Check, ChevronDown,
  Globe2, Package, Sparkles, Users, WalletCards,
  Menu, Instagram
} from "lucide-react";


function formatPrice(price: number) {
  return new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price);
}

function formatPeriod(period: string) {
  if (period === "yearly" || period === "annual") return "/ jaar";
  if (period === "one_time" || period === "once") return "eenmalig";
  return "/ maand";
}

function readableModule(value: string) {
  const labels: Record<string, string> = {
    appointments: "Afsprakenbeheer",
    customers: "Klantenbeheer",
    dashboard: "Dashboard",
    website_basic: "Basis websitebeheer",
    products: "Productenbeheer",
    statistics: "Statistieken",
    analytics: "Statistieken",
    team: "Teambeheer",
    team_management: "Teambeheer",
    marketing: "Marketing",
    advanced_analytics: "Geavanceerde statistieken",
    advanced_website: "Geavanceerd websitebeheer",
    custom_domain: "Eigen domeinnaam",
    cash_register: "Kassa",
    inventory: "Voorraadbeheer",
    invoices: "Facturatie",
  };
  return labels[value] || value.replace(/[_-]+/g, " ").replace(/\\b\\w/g, (letter) => letter.toUpperCase());
}

type SubscriptionPlan = {id:string;name:string;description:string;price:number;billingPeriod:string;employees:number|string;modules:string[];sortOrder:number};
type PricingAddon = {id:string;name:string;description:string;category:string;price:number;billingPeriod:string;sortOrder:number};
type PricingResponse = {plans?:unknown;addons?:unknown;diagnosticId?:string;details?:string;error?:string};
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null; }
function isPlan(value: unknown): value is SubscriptionPlan {
  return isRecord(value) && typeof value.id === "string" && typeof value.name === "string" && typeof value.description === "string" && typeof value.price === "number" && typeof value.billingPeriod === "string" && (typeof value.employees === "string" || typeof value.employees === "number") && Array.isArray(value.modules) && value.modules.every((module) => typeof module === "string") && typeof value.sortOrder === "number";
}
function isAddon(value: unknown): value is PricingAddon {
  return isRecord(value) && typeof value.id === "string" && typeof value.name === "string" && typeof value.description === "string" && typeof value.category === "string" && typeof value.price === "number" && typeof value.billingPeriod === "string" && typeof value.sortOrder === "number";
}

function PricingCatalog() {
  const [catalog, setCatalog] = useState<{plans: SubscriptionPlan[]; addons: PricingAddon[]} | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/pricing", { cache: "no-store" })
      .then(async (response) => {
        const rawBody = await response.text();
        let data: PricingResponse = {};
        try {
          data = rawBody ? JSON.parse(rawBody) as PricingResponse : {};
        } catch {
          console.error("Studio OS pricing API gaf geen JSON terug:", {
            status: response.status,
            contentType: response.headers.get("content-type"),
            responsePreview: rawBody.slice(0, 400),
          });
          throw new Error(`Prijscatalogus gaf HTTP ${response.status} en geen geldige JSON terug.`);
        }
        if (!response.ok) {
          console.error("Studio OS prijscatalogus API-fout:", {
            status: response.status,
            diagnosticId: data.diagnosticId,
            details: data.details || data.error,
          });
          throw new Error(data.details || data.error || `Prijscatalogus gaf HTTP ${response.status} terug.`);
        }
        return data;
      })
      .then((data) => {
        if (active) {
          setCatalog({
            plans: Array.isArray(data.plans) ? data.plans.filter(isPlan) : [],
            addons: Array.isArray(data.addons) ? data.addons.filter(isAddon) : [],
          });
          setError(false);
        }
      })
      .catch((fetchError) => {
        console.error("Studio OS prijzen konden niet worden geladen:", fetchError);
        if (active) setError(true);
      });
    return () => { active = false; };
  }, []);

  if (!catalog && !error) {
    return <div className="pricing-loading" role="status">Abonnementen en prijzen laden…</div>;
  }
  if (error || !catalog) {
    return <div className="pricing-error" role="alert">De actuele abonnementen konden niet worden geladen. Probeer de pagina opnieuw te laden.</div>;
  }

  const plans = catalog.plans;
  const addons = catalog.addons;
  return (
    <>
      {plans.length > 0 ? (
        <div className="pricing-grid">
          {plans.map((plan, index) => {
            const color = ["starter", "professional", "premium"][index] || "starter";
            const employeeText = typeof plan.employees === "number"
              ? (plan.employees <= 0 ? "Onbeperkt medewerkers" : `Maximaal ${plan.employees} medewerkers`)
              : plan.employees;
            return (
              <article className={`plan-card ${color}`} key={plan.id}>
                <div className="plan-top"><div><h3>{plan.name}</h3><p>{plan.description}</p></div><span className="plan-crown">♕</span></div>
                <div className="plan-price"><strong>{formatPrice(plan.price)}</strong><span>{formatPeriod(plan.billingPeriod)}</span></div>
                <p className="plan-team">{employeeText}</p>
                <div className="plan-divider"/>
                <span className="plan-label">INBEGREPEN MOGELIJKHEDEN</span>
                {plan.modules.length > 0 ? (
                  <ul>{plan.modules.map((module) => <li key={module}><Check size={15}/><span>{readableModule(module)}</span></li>)}</ul>
                ) : <p className="pricing-empty-modules">De mogelijkheden worden binnenkort aangevuld.</p>}
              </article>
            );
          })}
        </div>
      ) : <p className="pricing-empty">Er zijn momenteel geen actieve abonnementen beschikbaar.</p>}

      <div className="addons-heading">
        <div><span className="eyebrow">BREID UIT WANNEER JIJ ER KLAAR VOOR BENT</span><h3>Extra mogelijkheden <em>met add-ons.</em></h3><p>Voeg optionele uitbreidingen toe aan je abonnement. De onderstaande bedragen komen boven op de prijs van je gekozen abonnement.</p></div>
        <span className="addons-tag"><Sparkles size={14}/> Optioneel</span>
      </div>
      {addons.length > 0 ? (
        <div className="addons-grid">
          {addons.map((addon) => {
            const isEmployee = /employee|medewerker/i.test(addon.id + " " + addon.name);
            const quantity = addon.id.match(/(5|10|20)/)?.[0];
            const category = addon.category ? readableModule(addon.category) : "Extra module";
            const description = addon.description || (isEmployee && quantity ? `Breid het aantal toegestane accounts uit met ${quantity}.` : "Voeg deze uitbreiding toe aan je abonnement.");
            return (
              <article className="addon-card" key={addon.id}>
                <div className="addon-icon">{isEmployee ? <Users size={19}/> : <Globe2 size={19}/>}</div>
                <div className="addon-content">
                  <h4>{addon.name}</h4>
                  <span>{category}</span>
                  <p>{description}</p>
                  <div className="addon-bottom"><strong>{formatPrice(addon.price)} <small>{formatPeriod(addon.billingPeriod)}</small></strong><span>{isEmployee && quantity ? `+ ${quantity} medewerkers` : "Extra module"}</span></div>
                </div>
              </article>
            );
          })}
        </div>
      ) : <p className="pricing-empty">Er zijn momenteel geen actieve uitbreidingen beschikbaar.</p>}
    </>
  );
}

const features = [
  { icon: CalendarDays, title: "Slimme planning", text: "Beheer afspraken, beschikbaarheid en je team vanuit één overzichtelijke agenda.", tone: "lime" },
  { icon: Users, title: "Klanten die je kent", text: "Bewaar klantgegevens, historiek en voorkeuren. Zo voelt elk bezoek persoonlijk.", tone: "mint" },
  { icon: WalletCards, title: "Kassa zonder omwegen", text: "Reken afspraken en producten af en hou betalingen netjes bij.", tone: "blue" },
  { icon: Package, title: "Producten & voorraad", text: "Volg je producten en voorraad zonder losse lijstjes of dubbel werk.", tone: "peach" },
  { icon: ChartLine, title: "Inzicht in je cijfers", text: "Krijg grip op omzet en prestaties met heldere rapporten.", tone: "mint" },
  { icon: Globe2, title: "Je eigen salonwebsite", text: "Geef klanten een professionele plek om je salon te ontdekken en afspraken te boeken.", tone: "blue" },
];

const templates = [
  { id: "house-of-fades", name: "House of Fades", image: "/House%20of%20fades.png", alt: "Website template House of Fades", type: "Tijdloos & verfijnd", number: "01" },
  { id: "studio-collective", name: "Studio Collective", image: "/Studio%20Collective.png", alt: "Website template Studio Collective", type: "Warm & natuurlijk", number: "02" },
  { id: "house-of-glam", name: "House of Glam", image: "/House%20of%20Glam.png", alt: "Website template House of Glam", type: "Modern & uitgesproken", number: "03" },
  { id: "atelier-nova", name: "Atelier Nova", image: "/Atelier%20Nova.png", alt: "Website template Atelier Nova", type: "Een nieuwe template", number: "04" },
];

const steps = [
  ["01", "Richt je salon in", "Voeg je diensten, team, openingsuren en producten toe."],
  ["02", "Kies je uitstraling", "Selecteer een websitetemplate die bij jouw salon past."],
  ["03", "Werk vanuit één plek", "Beheer afspraken, klanten, verkopen en je dagelijkse werking."],
];

function Brand() {
  return <a className="brand" href="#" aria-label="Studio OS home"><span className="brand-mark"><img src="/logo.png" alt="" /></span><span className="brand-name">studio<span>OS</span></span></a>;
}

function Button({ children, secondary = false, href = "#platform" }: { children: React.ReactNode; secondary?: boolean; href?: string }) {
  return <a className={`button ${secondary ? "button-secondary" : "button-primary"}`} href={href}>{children}</a>;
}

function DashboardMockup() {
  return (
    <div className="dashboard-image-wrap">
      <img
        src="/StudioOS-Salon.png"
        alt="Studio OS salon dashboard"
        className="dashboard-image"
      />
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main>
      <div className="announcement"><Sparkles size={14}/> <span>Alles voor jouw salon, eindelijk op één plek.</span> <a href="#platform">Ontdek Studio OS <ArrowRight size={13}/></a></div>
      <header className="site-header"><div className="container nav-wrap"><Brand/><nav id="mobile-navigation" className={`desktop-nav${mobileMenuOpen ? " mobile-nav-open" : ""}`}><a href="#platform" onClick={() => setMobileMenuOpen(false)}>Platform</a><a href="#hoe-werkt-het" onClick={() => setMobileMenuOpen(false)}>Hoe werkt het?</a><a href="#templates" onClick={() => setMobileMenuOpen(false)}>Templates</a><a href="#abonnementen" onClick={() => setMobileMenuOpen(false)}>Abonnementen</a><a href="#faq" onClick={() => setMobileMenuOpen(false)}>Veelgestelde vragen</a><a className="mobile-nav-login" href="https://capturedcode.com/" onClick={() => setMobileMenuOpen(false)}>Inloggen</a><a className="mobile-nav-cta" href="#aanvraag" onClick={() => setMobileMenuOpen(false)}>Vraag Studio OS aan <ArrowRight size={15}/></a></nav><div className="nav-actions"><a className="login-link" href="https://capturedcode.com/">Inloggen</a><Button href="#aanvraag">Vraag Studio OS aan <ArrowRight size={15}/></Button><button type="button" className="mobile-menu" aria-label={mobileMenuOpen ? "Menu sluiten" : "Menu openen"} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation" onClick={() => setMobileMenuOpen((open) => !open)}><Menu/></button></div></div></header>
      <section className="hero"><div className="hero-glow"/><div className="container hero-inner"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> HET COMPLETE SALONPLATFORM</div><h1>Meer tijd voor je salon.<em> Minder gedoe</em> achter de schermen.</h1><p className="hero-lead">Van afspraken en klanten tot kassa en je eigen website. Studio OS brengt alles samen in één helder platform, zodat jij kunt doen waar je goed in bent.</p><div className="hero-actions"><Button>Ontdek hoe het werkt <ArrowRight size={16}/></Button><Button secondary href="#templates">Bekijk de templates <span className="play-icon">↗</span></Button></div><div className="hero-note"><span className="avatar-stack"><i>S</i><i>O</i><i>+</i></span><span>Gemaakt voor de dagelijkse realiteit van salons.</span></div></div><div className="hero-visual"><div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/><div className="float-card float-calendar"><span className="float-icon"><CalendarDays size={16}/></span><span><b>Nieuwe afspraak</b><small>Vandaag om 14:30</small></span><Check size={16} className="float-check"/></div><div className="float-card float-payment"><span className="payment-icon"><WalletCards size={17}/></span><span><small>Betaling ontvangen</small><b>€ 48,00</b></span><span className="payment-check"><Check size={12}/></span></div><DashboardMockup/></div></div><div className="container hero-bottom"><span>ÉÉN PLATFORM VOOR JE HELE SALON</span><div><span><CalendarDays/> Planning</span><span><Users/> Klanten</span><span><WalletCards/> Kassa</span><span><ChartLine/> Inzicht</span><span><Globe2/> Website</span></div></div></section>
      <section className="intro section-pad" id="platform"><div className="container"><div className="section-heading centered"><span className="eyebrow">MINDER LOSSE TOOLS</span><h2>Jij runt je salon.<br/><em>Studio OS regelt de rest.</em></h2><p>Geen versnipperde systemen of eindeloos schakelen. De belangrijkste onderdelen van je salon werken samen vanuit één centrale plek.</p></div><div className="feature-grid">{features.map(({icon:Icon,title,text,tone},i)=><article className="feature-card" key={title}><div className={`feature-icon ${tone}`}><Icon size={21}/></div><span className="feature-index">0{i+1}</span><h3>{title}</h3><p>{text}</p><a href="#hoe-werkt-het" aria-label={`Meer over ${title}`}>Ontdek de mogelijkheden <ArrowRight size={14}/></a></article>)}</div></div></section>
      <section className="workflow section-pad" id="hoe-werkt-het"><div className="container workflow-layout"><div className="workflow-copy"><span className="eyebrow">EENVOUDIG STARTEN</span><h2>Van eerste setup<br/>naar <em>rust in je hoofd.</em></h2><p>Studio OS is opgezet rond hoe een salon écht werkt. Je richt je omgeving in en hebt daarna je dagelijkse werking overzichtelijk bij elkaar.</p><div className="workflow-list">{steps.map(([n,title,desc])=><div className="workflow-step" key={n}><span>{n}</span><div><h3>{title}</h3><p>{desc}</p></div><Check size={17}/></div>)}</div><Button>Ontdek Studio OS <ArrowRight size={15}/></Button></div><div className="workflow-art">
            <div className="workflow-image-wrap">
              <img src="/Agenda.png" alt="Studio OS agenda en salonoverzicht" className="workflow-image" />
            </div>
          </div></div></section>
      <section className="pricing section-pad" id="abonnementen">
        <div className="container">
          <div className="section-heading centered">
            <span className="eyebrow">KIES WAT BIJ JE SALON PAST</span>
            <h2>Jouw salon. Jouw tempo.<br/><em>Een plan dat meegroeit.</em></h2>
            <p>Start met de mogelijkheden die je nodig hebt. Breid later uit wanneer je salon groeit.</p>
          </div>
          <PricingCatalog/>
        </div>
      </section>
      <section className="templates section-pad" id="templates"><div className="container"><div className="templates-head"><div><span className="eyebrow">JOUW SALON, JOUW STIJL</span><h2>Een website die voelt<br/><em>als jouw salon.</em></h2><p>Ontdek de verschillende websiteontwerpen en kies de uitstraling die bij jouw salon past.</p></div></div><div className="template-grid">{templates.map(t=><button type="button" className="template-card template-card-button" key={t.id} onClick={() => router.push(`/template-preview/${t.id}`)} aria-label={`Bekijk voorbeeld van ${t.name}`}><div className="template-preview"><img src={t.image} alt={t.alt} className="template-preview-image" loading="lazy"/><span className="template-number">{t.number}</span><span className="template-view-hint">Bekijk voorbeeld <ArrowRight size={14}/></span></div><div className="template-info"><div><h3>{t.name}</h3><p>{t.type}</p></div><span className="template-arrow"><ArrowRight size={18}/></span></div></button>)}</div><div className="template-footnote"><span><Sparkles size={15}/> Meer templates volgen.</span><span>Alle ontwerpen zijn aanpasbaar aan jouw salon.</span></div></div></section>
      <section className="closing-cta" id="contact"><div className="container closing-inner"><div><span className="eyebrow">KLAAR VOOR DE VOLGENDE STAP?</span><h2>Geef je salon de ruimte<br/>om <em>te groeien.</em></h2><p>Ontdek hoe Studio OS jouw dagelijkse werking eenvoudiger maakt.</p></div><Button href="#aanvraag">Vraag Studio OS aan <ArrowRight size={16}/></Button><div className="cta-orb"/></div></section>
      <NewsletterPopup/>
      <ApplicationWizard/>
      <section className="faq section-pad" id="faq"><div className="container faq-layout"><div><span className="eyebrow">GOEDE VRAAG</span><h2>Veelgestelde<br/><em>vragen.</em></h2><p>Een eerste kennismaking met Studio OS.</p></div><FaqAccordion/></div></section>
      <section className="founders section-pad" id="founders">
        <div className="container">
          <div className="founders-heading">
            <span className="eyebrow">DE MENSEN ACHTER STUDIO OS</span>
            <h2>Een sterk idee.<br/><em>Twee mensen, één visie.</em></h2>
            <p>Studio OS groeit uit een gedeelde passie om salons slimmer te laten werken. Maak kennis met de gezichten achter het platform.</p>
          </div>
          <div className="founders-grid">
            <article className="founder-card">
              <div className="founder-portrait founder-portrait-jonas">
                <img src="/Jonas.png" alt="Jonas, co-founder en webdeveloper van Studio OS" className="founder-photo" />
              </div>
              <div className="founder-details">
                <span className="founder-role">CO-FOUNDER · TECHNOLOGIE</span>
                <h3>Jonas</h3>
                <p>Webdeveloper en de technische kracht achter Studio OS. Bouwt aan een gebruiksvriendelijk platform dat de dagelijkse werking van salons eenvoudiger maakt.</p>
                <a className="founder-instagram" href="https://www.instagram.com/captured_by_jonas?knvt=MWUyZXQzaWE2OG1heg==" target="_blank" rel="noopener noreferrer" aria-label="Volg Jonas op Instagram"><Instagram size={16}/><span>Volg op Instagram</span><strong>@captured_by_jonas</strong><ArrowRight size={14}/></a>
              </div>
            </article>
            <article className="founder-card">
              <div className="founder-portrait founder-portrait-nado">
                <img src="/Nado.png" alt="Nado, co-founder en verantwoordelijk voor salonrelaties bij Studio OS" className="founder-photo" />
              </div>
              <div className="founder-details">
                <span className="founder-role">CO-FOUNDER · SALONRELATIES</span>
                <h3>Nado</h3>
                <p>Denkt mee over de visie en ontwikkeling van Studio OS en brengt het platform naar salons. Legt contact met salonhouders, luistert naar hun noden en helpt hen ontdekken wat Studio OS kan betekenen.</p>
                <a className="founder-instagram" href="https://www.instagram.com/houseoffades.berlare?hvrq=N25qOXNob29qMXI=" target="_blank" rel="noopener noreferrer" aria-label="Volg Nado op Instagram"><Instagram size={16}/><span>Volg op Instagram</span><strong>@houseoffades.berlare</strong><ArrowRight size={14}/></a>
              </div>
            </article>
          </div>
        </div>
      </section>
      <footer className="site-footer"><div className="container footer-main"><div><Brand/><p>Meer tijd voor je salon.<br/>Minder gedoe achter de schermen.</p></div><div className="footer-links"><a href="#platform">Platform</a><a href="#hoe-werkt-het">Hoe werkt het?</a><a href="#templates">Templates</a><a href="#abonnementen">Abonnementen</a><Link href="/faq">FAQ</Link><Link href="/algemene-voorwaarden">Algemene voorwaarden</Link><Link href="/privacybeleid">Privacybeleid</Link><Link href="/cookiebeleid">Cookiebeleid</Link><button type="button" className="footer-cookie-link" onClick={() => window.dispatchEvent(new Event("studio-os-open-cookie-settings"))}>Cookie-instellingen</button></div></div><FooterNewsletter/><div className="container footer-bottom"><span>© {new Date().getFullYear()} Studio OS. Alle rechten voorbehouden.</span><span>Met aandacht gemaakt voor salons.</span></div></footer>
    </main>
  );
}
