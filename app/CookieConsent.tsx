"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
type Consent = { necessary: true; analytics: boolean; updatedAt: string };
declare global { interface Window { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] } }
const KEY = "studio-os-cookie-consent-v1";
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-F9QMN35TL4";
function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Consent;
    const updatedAt = Date.parse(value?.updatedAt);
    const age = Date.now() - updatedAt;
    if (!Number.isFinite(updatedAt) || age < 0 || age > 183 * 86400000) {
      localStorage.removeItem(KEY);
      return null;
    }
    return value?.necessary === true && typeof value.analytics === "boolean" ? value : null;
  } catch {
    return null;
  }
}

function removeAnalyticsCookies() {
  if (typeof document === "undefined") return;
  const names = document.cookie.split(";").map((cookie) => cookie.trim().split("=")[0]);
  const domains = [window.location.hostname, ".capturedcode.com"];
  for (const name of names) {
    if (name === "_ga" || name.startsWith("_ga_")) {
      document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
      for (const domain of domains) {
        if (domain && (window.location.hostname === domain.replace(/^\./, "") || window.location.hostname.endsWith(domain))) {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}; SameSite=Lax`;
        }
      }
    }
  }
}
export default function CookieConsent() {
  const pathname = usePathname();
  const [consent,setConsent] = useState<Consent|null>(null);
  const [ready,setReady] = useState(false);
  const [open,setOpen] = useState(false);
  const [analytics,setAnalytics] = useState(false);
  useEffect(() => { const saved=readConsent(); setConsent(saved); setAnalytics(saved?.analytics??false); setReady(true); }, []);
  useEffect(() => { const openSettings=()=>{setAnalytics(readConsent()?.analytics??false);setOpen(true);}; window.addEventListener("studio-os-open-cookie-settings",openSettings); return ()=>window.removeEventListener("studio-os-open-cookie-settings",openSettings); }, []);
  useEffect(() => {
    if (!ready || !consent?.analytics || !GA_ID) return;
    if (!document.getElementById("studio-os-google-analytics")) {
      window.dataLayer=window.dataLayer||[];
      window.gtag=window.gtag||function(){window.dataLayer?.push(arguments);};
      window.gtag("js",new Date());
      (window as unknown as Window & Record<string, unknown>)[`ga-disable-${GA_ID}`]=false;
      window.gtag("consent","update",{analytics_storage:"granted"});
      window.gtag("config",GA_ID,{send_page_view:false});
      const script=document.createElement("script"); script.id="studio-os-google-analytics"; script.async=true;
      script.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID; document.head.appendChild(script);
    } else { (window as unknown as Window & Record<string, unknown>)[`ga-disable-${GA_ID}`]=false; window.gtag?.("consent","update",{analytics_storage:"granted"}); }
  },[ready,consent?.analytics]);
  useEffect(() => { if(consent?.analytics && window.gtag) window.gtag("event","page_view",{page_path:pathname}); },[pathname,consent?.analytics]);
  function saveChoice(allow:boolean) {
    const next:Consent={necessary:true,analytics:allow,updatedAt:new Date().toISOString()};
    try { localStorage.setItem(KEY,JSON.stringify(next)); } catch {}
    setConsent(next); setAnalytics(allow); setOpen(false);
    if(!allow && GA_ID) {
      (window as unknown as Window & Record<string, unknown>)[`ga-disable-${GA_ID}`]=true;
      window.gtag?.("consent","update",{analytics_storage:"denied"});
      removeAnalyticsCookies();
    }
  }
  if(!ready) return null;
  return <>
    {!consent && !open && <aside className="cookie-banner" role="dialog" aria-labelledby="cookie-title">
      <div className="cookie-banner-copy"><span className="cookie-kicker">JOUW PRIVACY, JOUW KEUZE</span><h2 id="cookie-title">Cookies op jouw maat.</h2><p>We gebruiken noodzakelijke opslag om de website goed te laten werken. Met jouw toestemming gebruiken we Google Analytics om te begrijpen hoe bezoekers Studio OS gebruiken.</p><a href="/cookiebeleid">Lees ons cookiebeleid</a></div>
      <div className="cookie-actions"><button className="cookie-button cookie-secondary" onClick={()=>saveChoice(false)}>Weigeren</button><button className="cookie-button cookie-secondary" onClick={()=>{setAnalytics(false);setOpen(true);}}>Instellingen</button><button className="cookie-button cookie-primary" onClick={()=>saveChoice(true)}>Alles accepteren</button></div>
    </aside>}
    {open && <div className="cookie-backdrop"><section className="cookie-modal" role="dialog" aria-modal="true" aria-labelledby="cookie-settings-title"><span className="cookie-kicker">STUDIO OS · PRIVACYINSTELLINGEN</span><h2 id="cookie-settings-title">Kies wat je toestaat.</h2><p>Je kunt je keuze op elk moment aanpassen via Cookie-instellingen onderaan onze website.</p><div className="cookie-choice-row"><div><strong>Noodzakelijk</strong><small>Onmisbaar voor de werking en het onthouden van je privacykeuze.</small></div><span className="cookie-always">Altijd actief</span></div><label className="cookie-choice-row cookie-toggle-row"><span><strong>Statistieken (Google Analytics)</strong><small>Helpt ons begrijpen welke pagina's worden bezocht. Wordt pas geladen na jouw toestemming.</small></span><input type="checkbox" checked={analytics} onChange={e=>setAnalytics(e.target.checked)}/></label><div className="cookie-actions cookie-modal-actions"><button className="cookie-button cookie-secondary" onClick={()=>saveChoice(false)}>Alles weigeren</button><button className="cookie-button cookie-secondary" onClick={()=>setOpen(false)}>Annuleren</button><button className="cookie-button cookie-primary" onClick={()=>saveChoice(analytics)}>Keuze opslaan</button></div><a className="cookie-policy-link" href="/cookiebeleid">Meer informatie in ons cookiebeleid</a></section></div>}
    {consent && <button type="button" className="cookie-settings-trigger" onClick={()=>{setAnalytics(consent.analytics);setOpen(true);}}>Cookie-instellingen</button>}
  </>;
}