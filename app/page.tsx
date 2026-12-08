import {
  ArrowRight, CalendarDays, ChartLine, Check, ChevronDown,
  Globe2, Package, Sparkles, Users, WalletCards,
  Menu
} from "lucide-react";

const features = [
  { icon: CalendarDays, title: "Slimme planning", text: "Beheer afspraken, beschikbaarheid en je team vanuit één overzichtelijke agenda.", tone: "lime" },
  { icon: Users, title: "Klanten die je kent", text: "Bewaar klantgegevens, historiek en voorkeuren. Zo voelt elk bezoek persoonlijk.", tone: "mint" },
  { icon: WalletCards, title: "Kassa zonder omwegen", text: "Reken afspraken en producten af en hou betalingen netjes bij.", tone: "blue" },
  { icon: Package, title: "Producten & voorraad", text: "Volg je producten en voorraad zonder losse lijstjes of dubbel werk.", tone: "peach" },
  { icon: ChartLine, title: "Inzicht in je cijfers", text: "Krijg grip op omzet en prestaties met heldere rapporten.", tone: "mint" },
  { icon: Globe2, title: "Je eigen salonwebsite", text: "Geef klanten een professionele plek om je salon te ontdekken en afspraken te boeken.", tone: "blue" },
];

const templates = [
  { name: "The Minimalist", type: "Tijdloos & verfijnd", tone: "sand", number: "01" },
  { name: "The Studio", type: "Warm & natuurlijk", tone: "sage", number: "02" },
  { name: "The Bold", type: "Modern & uitgesproken", tone: "rose", number: "03" },
];

const steps = [
  ["01", "Richt je salon in", "Voeg je diensten, team, openingsuren en producten toe."],
  ["02", "Kies je uitstraling", "Selecteer een websitetemplate die bij jouw salon past."],
  ["03", "Werk vanuit één plek", "Beheer afspraken, klanten, verkopen en je dagelijkse werking."],
];

function Brand() {
  return <a className="brand" href="#" aria-label="Studio OS home"><span className="brand-mark">s</span><span className="brand-name">studio<span>OS</span></span></a>;
}

function Button({ children, secondary = false, href = "#platform" }: { children: React.ReactNode; secondary?: boolean; href?: string }) {
  return <a className={`button ${secondary ? "button-secondary" : "button-primary"}`} href={href}>{children}</a>;
}

function DashboardMockup() {
  return (
    <div className="dashboard-shell" aria-label="Voorbeeld van het Studio OS dashboard">
      <div className="browser-bar"><div className="browser-dots"><i/><i/><i/></div><span>studioos.app / dashboard</span><span className="browser-live"><b/> Live overzicht</span></div>
      <div className="dashboard">
        <aside className="dash-sidebar">
          <div className="dash-brand">studio<span>OS</span></div>
          <div className="dash-workspace">MIJN SALON <span>⌄</span></div>
          {["Overzicht", "Agenda", "Klanten", "Kassa", "Diensten", "Producten", "Rapporten"].map((item, i) => <div className={`dash-nav ${i === 0 ? "active" : ""}`} key={item}><span className="dash-nav-icon">{["◫","▦","◎","▤","✳","▧","⌁"][i]}</span>{item}</div>)}
          <div className="dash-profile"><div className="avatar">S</div><div><strong>Salon Studio</strong><small>Beheerder</small></div><span>•••</span></div>
        </aside>
        <div className="dash-main">
          <div className="dash-topline"><span>Maandag 8 december 2026</span><span className="dash-user">Goedemorgen, Sarah <span className="avatar tiny">S</span></span></div>
          <div className="dash-heading"><div><h3>Goedemorgen 👋</h3><p>Dit is wat er vandaag in je salon gebeurt.</p></div><span className="today-pill">Vandaag <ChevronDown size={13}/></span></div>
          <div className="stat-grid">
            <div className="stat-card"><span>Afspraken vandaag</span><strong>18</strong><small className="positive">+3 ten opzichte van gisteren</small><div className="stat-icon lime"><CalendarDays size={17}/></div></div>
            <div className="stat-card"><span>Omzet deze maand</span><strong>€ 4.820</strong><small>Tot nu toe</small><div className="stat-icon mint"><WalletCards size={17}/></div></div>
            <div className="stat-card"><span>Nieuwe klanten</span><strong>24</strong><small>Deze maand</small><div className="stat-icon blue"><Users size={17}/></div></div>
          </div>
          <div className="dash-lower">
            <div className="agenda-card"><div className="mini-card-head"><strong>Volgende afspraken</strong><span>Bekijk agenda <ArrowRight size={12}/></span></div>{[["09:00","Knipbeurt","Emma V."],["10:30","Kleurbehandeling","Noor D."],["13:00","Styling","Lina M."]].map((r,i)=><div className="appointment" key={r[0]}><b>{r[0]}</b><span className={`appointment-dot dot-${i}`}/><div><strong>{r[1]}</strong><small>{r[2]}</small></div><span className="appointment-status">Bevestigd</span></div>)}</div>
            <div className="activity-card"><div className="mini-card-head"><strong>Jouw salon in cijfers</strong><span>Deze week</span></div><div className="chart-label"><strong>€ 1.284</strong><small>Totale omzet</small></div><div className="chart-bars">{[36,52,43,70,56,86,64].map((h,i)=><i key={i} style={{height:`${h}%`}} className={i===5?"bar-highlight":""}/>)}</div><div className="chart-days"><span>Ma</span><span>Di</span><span>Wo</span><span>Do</span><span>Vr</span><span>Za</span><span>Zo</span></div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <div className="announcement"><Sparkles size={14}/> <span>Alles voor jouw salon, eindelijk op één plek.</span> <a href="#platform">Ontdek Studio OS <ArrowRight size={13}/></a></div>
      <header className="site-header"><div className="container nav-wrap"><Brand/><nav className="desktop-nav"><a href="#platform">Platform</a><a href="#hoe-werkt-het">Hoe werkt het?</a><a href="#templates">Templates</a><a href="#abonnementen">Abonnementen</a><a href="#faq">Veelgestelde vragen</a></nav><div className="nav-actions"><a className="login-link" href="#contact">Inloggen</a><Button href="#contact">Ontdek Studio OS <ArrowRight size={15}/></Button><button className="mobile-menu" aria-label="Menu openen"><Menu/></button></div></div></header>
      <section className="hero"><div className="hero-glow"/><div className="container hero-inner"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> HET COMPLETE SALONPLATFORM</div><h1>Meer tijd voor je salon.<em> Minder gedoe</em> achter de schermen.</h1><p className="hero-lead">Van afspraken en klanten tot kassa en je eigen website. Studio OS brengt alles samen in één helder platform, zodat jij kunt doen waar je goed in bent.</p><div className="hero-actions"><Button>Ontdek hoe het werkt <ArrowRight size={16}/></Button><Button secondary href="#templates">Bekijk de templates <span className="play-icon">↗</span></Button></div><div className="hero-note"><span className="avatar-stack"><i>S</i><i>O</i><i>+</i></span><span>Gemaakt voor de dagelijkse realiteit van salons.</span></div></div><div className="hero-visual"><div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/><div className="float-card float-calendar"><span className="float-icon"><CalendarDays size={16}/></span><span><b>Nieuwe afspraak</b><small>Vandaag om 14:30</small></span><Check size={16} className="float-check"/></div><div className="float-card float-payment"><span className="payment-icon"><WalletCards size={17}/></span><span><small>Betaling ontvangen</small><b>€ 48,00</b></span><span className="payment-check"><Check size={12}/></span></div><DashboardMockup/></div></div><div className="container hero-bottom"><span>ÉÉN PLATFORM VOOR JE HELE SALON</span><div><span><CalendarDays/> Planning</span><span><Users/> Klanten</span><span><WalletCards/> Kassa</span><span><ChartLine/> Inzicht</span><span><Globe2/> Website</span></div></div></section>
      <section className="intro section-pad" id="platform"><div className="container"><div className="section-heading centered"><span className="eyebrow">MINDER LOSSE TOOLS</span><h2>Jij runt je salon.<br/><em>Studio OS regelt de rest.</em></h2><p>Geen versnipperde systemen of eindeloos schakelen. De belangrijkste onderdelen van je salon werken samen vanuit één centrale plek.</p></div><div className="feature-grid">{features.map(({icon:Icon,title,text,tone},i)=><article className="feature-card" key={title}><div className={`feature-icon ${tone}`}><Icon size={21}/></div><span className="feature-index">0{i+1}</span><h3>{title}</h3><p>{text}</p><a href="#hoe-werkt-het" aria-label={`Meer over ${title}`}>Ontdek de mogelijkheden <ArrowRight size={14}/></a></article>)}</div></div></section>
      <section className="workflow section-pad" id="hoe-werkt-het"><div className="container workflow-layout"><div className="workflow-copy"><span className="eyebrow">EENVOUDIG STARTEN</span><h2>Van eerste setup<br/>naar <em>rust in je hoofd.</em></h2><p>Studio OS is opgezet rond hoe een salon écht werkt. Je richt je omgeving in en hebt daarna je dagelijkse werking overzichtelijk bij elkaar.</p><div className="workflow-list">{steps.map(([n,title,desc])=><div className="workflow-step" key={n}><span>{n}</span><div><h3>{title}</h3><p>{desc}</p></div><Check size={17}/></div>)}</div><Button>Ontdek Studio OS <ArrowRight size={15}/></Button></div><div className="workflow-art"><div className="workflow-window"><div className="window-top"><span/><span/><span/><b>Jouw salonoverzicht</b></div><div className="window-content"><div className="window-welcome"><small>MAANDAG 8 DECEMBER</small><strong>Alles loopt op schema.</strong></div><div className="window-progress"><div><span>Dagplanning</span><b>75%</b></div><i><span/></i></div><div className="window-mini-grid"><div><CalendarDays/><b>18</b><small>Afspraken</small></div><div><Users/><b>12</b><small>Klanten</small></div><div><WalletCards/><b>€ 640</b><small>Omzet vandaag</small></div></div><div className="window-task"><span><Check size={14}/></span><div><b>Je dag is goed gestart</b><small>Alles netjes bijgewerkt</small></div></div></div></div><div className="workflow-sticker"><Sparkles/><span>Meer overzicht.<br/><b>Meer ruimte.</b></span></div></div></div></section>
      <section className="pricing section-pad" id="abonnementen">
        <div className="container">
          <div className="section-heading centered">
            <span className="eyebrow">KIES WAT BIJ JE SALON PAST</span>
            <h2>Jouw salon. Jouw tempo.<br/><em>Een plan dat meegroeit.</em></h2>
            <p>Start met de mogelijkheden die je nodig hebt. Breid later uit wanneer je salon groeit.</p>
          </div>
          <div className="pricing-grid">
            {[
              {name:"Starter", intro:"De ideale basis voor een startend salon.", price:"€30", team:"Maximaal 2 medewerkers", color:"starter", items:["Afsprakenbeheer","Klantenbeheer","Dashboard","Basis websitebeheer"]},
              {name:"Professional", intro:"Meer mogelijkheden voor groeiende salons.", price:"€59", team:"Maximaal 5 medewerkers", color:"professional", items:["Afsprakenbeheer","Klantenbeheer","Dashboard","Basis websitebeheer","Statistieken","Teambeheer"]},
              {name:"Premium", intro:"Alle mogelijkheden voor maximale vrijheid.", price:"€99", team:"Onbeperkt medewerkers", color:"premium", items:["Marketing","Geavanceerd websitebeheer","Afsprakenbeheer","Klantenbeheer","Dashboard","Basis websitebeheer","Teambeheer","Uitgebreid websitebeheer","Eigen domeinnaam","Statistieken"]}
            ].map((plan)=><article className={`plan-card ${plan.color}`} key={plan.name}>
              <div className="plan-top"><div><h3>{plan.name}</h3><p>{plan.intro}</p></div><span className="plan-crown">♕</span></div>
              <div className="plan-price"><strong>{plan.price}</strong><span>/ maand</span></div>
              <p className="plan-team">{plan.team}</p>
              <div className="plan-divider"/>
              <span className="plan-label">INBEGREPEN MOGELIJKHEDEN</span>
              <ul>{plan.items.map((item)=><li key={item}><Check size={15}/><span>{item}</span></li>)}</ul>
              <a className="plan-button" href="#contact">Meer informatie <ArrowRight size={14}/></a>
            </article>)}
          </div>
          <div className="addons-heading"><div><span className="eyebrow">BREID UIT WANNEER JIJ ER KLAAR VOOR BENT</span><h3>Extra mogelijkheden <em>met add-ons.</em></h3><p>Voeg optionele uitbreidingen toe aan je abonnement. De onderstaande bedragen komen boven op de prijs van je gekozen abonnement.</p></div><span className="addons-tag"><Sparkles size={14}/> Optioneel</span></div>
          <div className="addons-grid">
            <article className="addon-card"><div className="addon-icon"><Users size={19}/></div><div className="addon-content"><h4>Extra medewerkers +5</h4><span>Teamb uitbreiding</span><p>Breid het aantal toegestane accounts uit met 5.</p><div className="addon-bottom"><strong>€ 6,34 <small>/ maand</small></strong><span>+ 5 medewerkers</span></div></div></article>
            <article className="addon-card"><div className="addon-icon"><Users size={19}/></div><div className="addon-content"><h4>Extra medewerkers +10</h4><span>Teamb uitbreiding</span><p>Breid het aantal toegestane accounts uit met 10.</p><div className="addon-bottom"><strong>€ 13,42 <small>/ maand</small></strong><span>+ 10 medewerkers</span></div></div></article>
            <article className="addon-card"><div className="addon-icon"><Users size={19}/></div><div className="addon-content"><h4>Extra medewerkers +20</h4><span>Teamb uitbreiding</span><p>Breid het aantal toegestane accounts uit met 20.</p><div className="addon-bottom"><strong>€ 24,65 <small>/ maand</small></strong><span>+ 20 medewerkers</span></div></div></article>
            <article className="addon-card"><div className="addon-icon"><Globe2 size={19}/></div><div className="addon-content"><h4>Eigen domeinnaam</h4><span>Website</span><p>Koppel een eigen domeinnaam aan de salonwebsite.</p><div className="addon-bottom"><strong>€ 4,53 <small>/ maand</small></strong><span>Extra module</span></div></div></article>
          </div>
          <p className="pricing-note">Prijzen zoals weergegeven in het Studio OS-beheer. Abonnementen en add-ons worden hier informatief getoond; online bestellen en betalen is nog niet gekoppeld.</p>
        </div>
      </section>
      <section className="templates section-pad" id="templates"><div className="container"><div className="templates-head"><div><span className="eyebrow">JOUW SALON, JOUW STIJL</span><h2>Een website die voelt<br/><em>als jouw salon.</em></h2><p>Kies een template als vertrekpunt. De voorbeelden hieronder zijn stijlimpressies. Eigen foto's en previews voegen we later toe.</p></div><a className="text-link" href="#contact">Alle templates bekijken <ArrowRight size={16}/></a></div><div className="template-grid">{templates.map(t=><article className="template-card" key={t.name}><div className={`template-preview ${t.tone}`}><div className="template-browser"><i/><i/><i/><span>JOUW SALON WEBSITE</span></div><div className="template-visual"><div className="template-kicker">WELCOME TO THE STUDIO</div><div className="template-title">{t.name==="The Minimalist"?"Less, but better.":t.name==="The Studio"?"Your moment. Your style.":"Make a statement."}</div><div className="template-line"/><div className="template-cta">ONTDEK DE SALON ↗</div><div className="template-image-placeholder"><span>FOTO KOMT LATER</span></div></div><span className="template-number">{t.number}</span></div><div className="template-info"><div><h3>{t.name}</h3><p>{t.type}</p></div><a href="#contact" aria-label={`Meer over ${t.name}`}><ArrowRight size={18}/></a></div></article>)}</div><div className="template-footnote"><span><Sparkles size={15}/> Meer templates volgen.</span><span>Alle ontwerpen zijn aanpasbaar aan jouw salon.</span></div></div></section>
      <section className="closing-cta" id="contact"><div className="container closing-inner"><div><span className="eyebrow">KLAAR VOOR DE VOLGENDE STAP?</span><h2>Geef je salon de ruimte<br/>om <em>te groeien.</em></h2><p>Ontdek hoe Studio OS jouw dagelijkse werking eenvoudiger maakt.</p></div><Button>Ontdek Studio OS <ArrowRight size={16}/></Button><div className="cta-orb"/></div></section>
      <section className="faq section-pad" id="faq"><div className="container faq-layout"><div><span className="eyebrow">GOEDE VRAAG</span><h2>Veelgestelde<br/><em>vragen.</em></h2><p>Een eerste kennismaking met Studio OS.</p></div><div className="faq-items"><details><summary>Voor welke salons is Studio OS bedoeld?<ChevronDown/></summary><p>Studio OS wordt ontwikkeld voor salons die hun afspraken, klanten, verkopen en online uitstraling graag op één plek beheren.</p></details><details><summary>Moet ik zelf een website hebben?<ChevronDown/></summary><p>Nee. Je kunt starten vanuit één van de beschikbare websitetemplates en die later laten aansluiten bij de uitstraling van je salon.</p></details><details><summary>Kan ik mijn eigen foto's gebruiken?<ChevronDown/></summary><p>Ja. De templates zijn bedoeld als basis die je later kunt aanvullen met je eigen foto's, teksten en saloninformatie.</p></details><details><summary>Welke functies zitten in Studio OS?<ChevronDown/></summary><p>De centrale onderdelen zijn planning, klantenbeheer, kassa, producten en voorraad, rapporten en je salonwebsite.</p></details></div></div></section>
      <footer className="site-footer"><div className="container footer-main"><div><Brand/><p>Meer tijd voor je salon.<br/>Minder gedoe achter de schermen.</p></div><div className="footer-links"><a href="#platform">Platform</a><a href="#hoe-werkt-het">Hoe werkt het?</a><a href="#templates">Templates</a><a href="#abonnementen">Abonnementen</a><a href="#faq">FAQ</a></div><div className="footer-note">Contactgegevens en sociale links<br/>worden in een volgende stap toegevoegd.</div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Studio OS. Alle rechten voorbehouden.</span><span>Met aandacht gemaakt voor salons.</span></div></footer>
    </main>
  );
}