import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import FaqAccordion from "../FaqAccordion";

export default function FaqPage() {
  return (
    <main className="faq-page">
      <header className="site-header">
        <div className="container nav-wrap">
          <a className="brand" href="/" aria-label="Studio OS home">
            <span className="brand-mark"><img src="/logo.png" alt="" /></span>
            <span className="brand-name">studio<span>OS</span></span>
          </a>
          <Link className="faq-back-link" href="/"><ArrowLeft size={16} /> Terug naar home</Link>
        </div>
      </header>
      <section className="faq section-pad faq-page-section">
        <div className="container faq-layout">
          <div>
            <span className="eyebrow">GOEDE VRAAG</span>
            <h1>Veelgestelde<br /><em>vragen.</em></h1>
            <p>Alles wat je wilt weten over Studio OS en wat het voor jouw salon kan betekenen.</p>
          </div>
          <FaqAccordion />
        </div>
      </section>
      <footer className="site-footer">
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Studio OS. Alle rechten voorbehouden.</span>
          <Link href="/">Terug naar Studio OS</Link>
        </div>
      </footer>
    </main>
  );
}
