import {NextResponse} from "next/server";
const clean=(x:unknown,n=500)=>typeof x==="string"?x.trim().slice(0,n):"";
export async function POST(req:Request){
 try{
 const b=await req.json().catch(()=>null) as Record<string,unknown>|null;if(!b)return NextResponse.json({error:"Ongeldige aanvraag."},{status:400});
 const privacyAcknowledged=b.privacyAcknowledged===true;const salon=clean(b.salon),contact=clean(b.contact),email=clean(b.email,180),phone=clean(b.phone,60),street=clean(b.street),number=clean(b.number,20),postal=clean(b.postal,20),city=clean(b.city,100),software=clean(b.software,10),softwareName=clean(b.softwareName,120),plan=clean(b.plan,40),team=clean(b.team,40),website=clean(b.website,100),notes=clean(b.notes,1500);
 if(!privacyAcknowledged||!salon||!contact||!/^\S+@\S+\.\S+$/.test(email)||!phone||!street||!number||!postal||!city||!["Ja","Nee"].includes(software)||(software==="Ja"&&!softwareName)||!plan||!team||!website)return NextResponse.json({error:"Vul alle verplichte velden in."},{status:400});
 const token=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TELEGRAM_CHAT_ID;if(!token||!chat)return NextResponse.json({error:"De aanvraagmodule is tijdelijk niet beschikbaar. Probeer later opnieuw."},{status:503});
 const text=["🌟 NIEUWE STUDIO OS AANVRAAG","",`Salon: ${salon}`,`Contactpersoon: ${contact}`,`E-mail: ${email}`,`Telefoon: ${phone}`,`Adres: ${street} ${number}, ${postal} ${city}`,"",`Huidige software: ${software==="Ja"?softwareName:"Geen"}`,`Gewenst abonnement: ${plan}`,`Medewerkers: ${team}`,`Salonwebsite: ${website}`,notes?`Extra informatie: ${notes}`:"Extra informatie: Geen","",`Privacyverklaring bevestigd: Ja`,`Ingediend: ${new Date().toLocaleString("nl-BE",{timeZone:"Europe/Brussels"})}`,"Via Studio OS website"].join("\n");
 const res=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,text,disable_web_page_preview:true}),cache:"no-store",signal:AbortSignal.timeout(10000)});
 const result=await res.json().catch(()=>null) as {ok?:boolean;description?:string}|null;if(!res.ok||result?.ok!==true){console.error("Telegram aanvraag niet verzonden:",result?.description??res.status);return NextResponse.json({error:"Telegram kon je aanvraag niet afleveren. Probeer opnieuw."},{status:502});}
 return NextResponse.json({success:true});
 }catch(e){console.error("Studio OS application failed:",e);return NextResponse.json({error:"Je aanvraag kon niet worden verzonden."},{status:500});}
}