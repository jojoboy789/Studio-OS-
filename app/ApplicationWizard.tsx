"use client";
import {useEffect,useState} from "react";
import {ArrowLeft,ArrowRight,CheckCircle2,Loader2,Send,Sparkles} from "lucide-react";
type Form={privacyAcknowledged:boolean;salon:string;enterpriseNumber:string;contact:string;email:string;phone:string;street:string;number:string;postal:string;city:string;software:string;softwareName:string;plan:string;team:string;website:string;notes:string};
const initial:Form={privacyAcknowledged:false,salon:"",enterpriseNumber:"",contact:"",email:"",phone:"",street:"",number:"",postal:"",city:"",software:"",softwareName:"",plan:"",team:"",website:"",notes:""};
const titles=["Over je salon","Waar zit je salon?","Huidige software","Kies je richting","Nog enkele details","Controleer je aanvraag"];
export default function ApplicationWizard(){
 const [v,setV]=useState<Form>(initial),[step,S]=useState(0),[busy,B]=useState(false),[sent,T]=useState(false),[error,E]=useState("");
 const [isOpen,setIsOpen]=useState(true);
 const [availablePlans,setAvailablePlans]=useState<string[]>(["Starter","Professional","Premium"]);
 useEffect(()=>{
  let active=true;
  const checkStatus=async()=>{
   try{
    const response=await fetch("/api/application/status",{cache:"no-store"});
    if(!response.ok)throw new Error("Aanvraagstatus kon niet worden opgehaald.");
    const data=await response.json() as {isOpen?:boolean};
    if(active&&typeof data.isOpen==="boolean")setIsOpen(data.isOpen);
   }catch(error){console.error("Studio OS aanvraagstatus kon niet worden geladen:",error);}
  };
  void checkStatus();
  const interval=setInterval(()=>void checkStatus(),15000);
  return ()=>{active=false;clearInterval(interval);};
 },[]);
 useEffect(()=>{
  let active=true;
  fetch("/api/pricing",{cache:"no-store"})
   .then(async(response)=>{
    const raw=await response.text();
    let data:{plans?:unknown[];error?:string;details?:string}={};
    try{data=raw?JSON.parse(raw):{};}catch{throw new Error(`Pricing API gaf HTTP ${response.status} zonder JSON terug: ${raw.slice(0,200)}`);}
    if(!response.ok)throw new Error(data.details||data.error||`Pricing API HTTP ${response.status}`);
    return data;
   })
   .then((data: {plans?: unknown[]})=>{
    if(active&&Array.isArray(data.plans)){
     const names=data.plans
      .map((plan)=> {
       if(typeof plan!=="object"||plan===null||!("name" in plan))return "";
       return typeof plan.name==="string"?plan.name:"";
      })
      .filter((name):name is string=>Boolean(name));
     setAvailablePlans(names);
    }
   })
   .catch((error)=>console.error("Studio OS abonnementen konden niet worden geladen:",error));
  return ()=>{active=false;};
 },[]);
 const set=(k:keyof Form,x:string)=>setV(p=>({...p,[k]:x}));
 const enterpriseDigits=v.enterpriseNumber.replace(/\D/g,"");
 const enterpriseValid=!enterpriseDigits||(enterpriseDigits.length===10&&Number(enterpriseDigits.slice(8))===97-(Number(enterpriseDigits.slice(0,8))%97));
 const valid=[!!(v.salon&&v.contact&&/^\S+@\S+\.\S+$/.test(v.email)&&v.phone)&&enterpriseValid,!!(v.street&&v.number&&v.postal&&v.city),!!(v.software&&(v.software==="Nee"||v.softwareName)),!!v.plan,!!(v.team&&v.website),v.privacyAcknowledged][step];
 const send=async()=>{B(true);E("");try{const r=await fetch("/api/application",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(v)});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||"Verzenden mislukt.");T(true);}catch(e){E(e instanceof Error?e.message:"Er ging iets mis.");}finally{B(false);}};
 type StringField={ [K in keyof Form]: Form[K] extends string ? K : never }[keyof Form];
 const field=(label:string,k:StringField,placeholder:string,type="text")=><label className="application-field"><span>{label}</span><input type={type} value={v[k]} placeholder={placeholder} onChange={e=>set(k,e.target.value)}/></label>;
 if(!isOpen)return <section className="application-section" id="aanvraag"><div className="application-shell application-success"><h2>Het aanvraag form is momenteel gesloten.</h2><p><a href="#nieuwsbrief">Schrijf je in voor de nieuwsbrief</a> om op de hoogte gesteld te worden.</p></div></section>;
 if(sent)return <section className="application-section" id="aanvraag"><div className="application-shell application-success"><CheckCircle2 size={42}/><h2>Bedankt voor je aanvraag!</h2><p>We hebben je aanvraag ontvangen en nemen binnen ongeveer 24 uur contact met je op.</p></div></section>;
 return <section className="application-section" id="aanvraag"><div className="application-shell"><header className="application-heading"><span className="eyebrow"><Sparkles size={14}/> STUDIO OS AANVRAAG</span><h2>Jouw salon, <em>een slimme start.</em></h2><p>Beantwoord zes korte stappen. Dan bekijken we samen wat bij je salon past.</p></header><div className="application-progress"><div><span>Stap {step+1} van 6</span><span>{Math.round((step+1)/6*100)}%</span></div><i><b style={{width:`${(step+1)/6*100}%`}}/></i></div><div className="application-card"><div className="application-card-title"><strong>0{step+1}</strong><div><h3>{titles[step]}</h3><p>{["Met wie mogen we contact opnemen?","Waar mogen we langskomen voor de persoonlijke opstart?","We horen graag welk systeem je nu gebruikt.","Welk abonnement spreekt je aan?","Zo krijgen we een beter beeld van je salon.","Kijk alles even na voor je verzendt."][step]}</p></div></div>
 {step===0&&<div className="application-fields">{field("Naam van je salon","salon","Naam salon")}<label className="application-field"><span>Ondernemingsnummer (optioneel)</span><input type="text" inputMode="numeric" autoComplete="off" value={v.enterpriseNumber} placeholder="0xxx.xxx.xxx" onChange={e=>set("enterpriseNumber",e.target.value)}/>{v.enterpriseNumber&&!enterpriseValid&&<small>Vul een geldig Belgisch ondernemingsnummer van 10 cijfers in.</small>}</label>{field("Jouw naam","contact","Voor- en achternaam")}{field("E-mailadres","email","naam@salon.be","email")}{field("Telefoonnummer","phone","+32 ...","tel")}</div>}
 {step===1&&<div className="application-fields">{field("Straat","street","Straatnaam")}{field("Huisnummer","number","Nr.")}{field("Postcode","postal","Postcode")}{field("Gemeente","city","Gemeente")}</div>}
 {step===2&&<div className="application-options"><button className={v.software==="Ja"?"selected":""} onClick={()=>set("software","Ja")}>Ja, ik gebruik momenteel salonsoftware</button><button className={v.software==="Nee"?"selected":""} onClick={()=>{set("software","Nee");set("softwareName","");}}>Nee, ik werk nog zonder software</button>{v.software==="Ja"&&field("Welke software gebruik je?","softwareName","Naam huidig programma")}</div>}
 {step===3&&<div className="application-options">{[...availablePlans,"Ik weet het nog niet"].map(x=><button key={x} className={v.plan===x?"selected":""} onClick={()=>set("plan",x)}>{x}</button>)}</div>}
 {step===4&&<div className="application-fields"><label className="application-field"><span>Hoeveel medewerkers?</span><select value={v.team} onChange={e=>set("team",e.target.value)}><option value="">Maak een keuze</option>{["Ik alleen","2 tot 5","6 tot 10","Meer dan 10"].map(x=><option key={x}>{x}</option>)}</select></label><label className="application-field"><span>Heb je interesse in een salonwebsite?</span><select value={v.website} onChange={e=>set("website",e.target.value)}><option value="">Maak een keuze</option>{["Ja, een nieuwe website","Ik heb al een website","Ik wil graag meer informatie","Nee, voorlopig niet"].map(x=><option key={x}>{x}</option>)}</select></label><label className="application-field full"><span>Extra informatie (optioneel)</span><textarea rows={4} value={v.notes} onChange={e=>set("notes",e.target.value)} placeholder="Wat wil je ons nog vertellen?"/></label></div>}
 {step===5&&<div className="application-review"><p><b>Salon & contact</b><br/>{v.salon}{v.enterpriseNumber&&<> · Ondernemingsnummer: {v.enterpriseNumber}</>} · {v.contact}<br/>{v.email} · {v.phone}</p><p><b>Adres</b><br/>{v.street} {v.number}, {v.postal} {v.city}</p><p><b>Huidige software</b><br/>{v.software==="Ja"?v.softwareName:"Geen"}</p><p><b>Voorkeur</b><br/>{v.plan} · {v.team}<br/>{v.website}</p>{v.notes&&<p><b>Extra informatie</b><br/>{v.notes}</p>}<label className="application-privacy-ack"><input type="checkbox" checked={v.privacyAcknowledged} onChange={e=>setV(p=>({...p,privacyAcknowledged:e.target.checked}))}/><span>Ik heb de <a href="/privacybeleid" target="_blank" rel="noreferrer">privacyverklaring</a> gelezen en begrijp hoe mijn aanvraaggegevens worden verwerkt.</span></label><p className="application-response-note">We streven ernaar je binnen ongeveer 24 uur te antwoorden.</p></div>}
 {error&&<p className="application-error">{error}</p>}<footer className="application-actions">{step>0?<button className="application-back" onClick={()=>S(s=>s-1)}><ArrowLeft size={16}/> Vorige</button>:<span/>}{step<5?<button className="application-next" disabled={!valid} onClick={()=>S(s=>s+1)}>Volgende <ArrowRight size={17}/></button>:<button className="application-next" disabled={busy} onClick={send}>{busy?<Loader2 size={17}/>:<Send size={16}/>} Aanvraag versturen</button>}</footer></div><p className="application-footnote">Je aanvraag is vrijblijvend. We nemen binnen ongeveer 24 uur contact met je op.</p></div></section>;
}
