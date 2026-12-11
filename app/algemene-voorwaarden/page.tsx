import Link from "next/link";
import { getPublicSubscriptionCatalog } from "@/src/lib/firebase-admin";

export const dynamic = "force-dynamic";

function formatPrice(price: number) {
  return new Intl.NumberFormat("nl-BE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function formatBillingPeriod(period: string) {
  if (period === "yearly" || period === "annual") return "per jaar";
  if (period === "one_time" || period === "once") return "eenmalig";
  return "per maand";
}

export const metadata = {
  title: "Algemene voorwaarden | Studio OS",
  description: "Algemene voorwaarden voor het gebruik van Studio OS.",
};

export default async function AlgemeneVoorwaarden() {
  let plans: Awaited<ReturnType<typeof getPublicSubscriptionCatalog>>["plans"] = [];
  let addons: Awaited<ReturnType<typeof getPublicSubscriptionCatalog>>["addons"] = [];
  let catalogAvailable = true;

  try {
    const catalog = await getPublicSubscriptionCatalog();
    plans = catalog.plans;
    addons = catalog.addons;
  } catch (error) {
    catalogAvailable = false;
    console.error("Studio OS algemene voorwaarden: prijscatalogus kon niet worden geladen.", error);
  }

  return (
    <main className="legal-page">
      <div className="legal-container">
        <Link className="legal-back" href="/">← Terug naar Studio OS</Link>
        <span className="legal-eyebrow">STUDIO OS · CONTRACTUELE INFORMATIE</span>
        <h1>Algemene voorwaarden</h1>
        <p className="legal-updated">Laatst bijgewerkt: 10 december 2026 · Werkversie</p>

        <p><strong>Belangrijk:</strong> deze voorwaarden zijn een werkversie en moeten vóór publicatie juridisch worden nagekeken. De onderneming en btw-identificatie zijn nog in aanvraag. De btw-vrijstellingsregeling is pas van toepassing nadat ze correct is aangevraagd en effectief geldt.</p>

        <h2>1. Aanbieder en toepassingsgebied</h2>
        <p>Studio OS wordt aangeboden door Captured By Jonas Group, gevestigd te Rimeir 57, 9260 Wichelen, België. Contact: <a href="mailto:hello@capturedcode.com">hello@capturedcode.com</a>. Het ondernemingsnummer en btw-identificatienummer worden toegevoegd zodra de registratie is afgerond. Het telefoonnummer kan later worden aangevuld.</p>
        <p>Deze voorwaarden gelden voor het gebruik van Studio OS, de salonsoftware, bijhorende functies, salonwebsites, templates en optionele uitbreidingen. Studio OS wordt bij de lancering aangeboden aan klanten in België, zowel professionele klanten (B2B) als particuliere klanten (B2C). Internationale verkoop is bij de start niet voorzien. Waar een bepaling alleen voor één type klant geldt, wordt dat uitdrukkelijk vermeld.</p>
        <p>Door een abonnement aan te vragen en de betaling te voltooien, aanvaardt de klant deze voorwaarden. De toepasselijke abonnementskeuze, prijs, inbegrepen functies en eventuele add-ons worden vóór de start meegedeeld.</p>

        <h2>2. De dienst</h2>
        <p>Studio OS is een digitaal platform dat salons ondersteunt bij hun dagelijkse werking. Afhankelijk van het gekozen abonnement kunnen functies onder meer bestaan uit afsprakenbeheer, klantenbeheer, kassa, rapportering, medewerkersbeheer en een salonwebsite.</p>
        <p>De beschikbare functies hangen af van het gekozen abonnement en de actuele productconfiguratie. Niet elke functie is noodzakelijk in elk abonnement inbegrepen. Studio OS mag de dienst onderhouden, beveiligen en verbeteren. Bij belangrijke wijzigingen die een lopende klant wezenlijk benadelen, wordt de klant hierover op passende wijze geïnformeerd en blijven dwingende wettelijke rechten gelden.</p>
        <p>Studio OS garandeert geen bepaald commercieel resultaat, omzet, aantal boekingen of klanteninstroom.</p>

        <h2>3. Abonnementen en tarieven</h2>
        <p>De huidige standaardtarieven voor de abonnementen zijn:</p>
        {catalogAvailable ? (
          plans.length > 0 ? (
            <ul>
              {plans.map((plan) => (
                <li key={plan.id}><strong>{plan.name}:</strong> {formatPrice(plan.price)} {formatBillingPeriod(plan.billingPeriod)}.</li>
              ))}
            </ul>
          ) : <p>Er zijn momenteel geen actieve abonnementen beschikbaar.</p>
        ) : (
          <p>De actuele abonnementstarieven zijn tijdelijk niet beschikbaar. Raadpleeg de abonnementsbevestiging voor de overeengekomen prijs.</p>
        )}
        <p>De huidige optionele add-ons zijn:</p>
        {catalogAvailable ? (
          addons.length > 0 ? (
            <ul>
              {addons.map((addon) => (
                <li key={addon.id}><strong>{addon.name}:</strong> {formatPrice(addon.price)} {formatBillingPeriod(addon.billingPeriod)}.</li>
              ))}
            </ul>
          ) : <p>Er zijn momenteel geen actieve add-ons beschikbaar.</p>
        ) : (
          <p>De actuele prijzen van add-ons zijn tijdelijk niet beschikbaar. Raadpleeg de abonnementsbevestiging voor de overeengekomen prijs.</p>
        )}
        <p>Add-ons worden alleen aangerekend wanneer de klant ze kiest. De vermelde bedragen zijn de huidige klantprijzen. Zolang Captured By Jonas Group rechtsgeldig onder de Belgische btw-vrijstellingsregeling voor kleine ondernemingen valt, wordt geen btw aan de klant aangerekend. De factuur vermeldt dan de wettelijk vereiste verwijzing naar de bijzondere vrijstellingsregeling. Als het btw-statuut wijzigt, worden de prijzen en de btw-vermelding vooraf duidelijk meegedeeld. De tarieven op de website zijn de actuele tarieven; een individueel aanbod of bevestiging kan een andere overeengekomen prijs bevatten.</p>
        <p>Captured By Jonas Group kan toekomstige tarieven aanpassen. Een prijswijziging geldt niet stilzwijgend met terugwerkende kracht. De klant wordt vooraf geïnformeerd over een prijswijziging die zijn lopende abonnement beïnvloedt. De klant kan vóór de ingangsdatum opzeggen tegen het einde van de reeds betaalde abonnementsperiode. Dwingende wettelijke consumentenrechten blijven onverlet.</p>

        <h2>4. Bestelling, betaling en startdatum</h2>
        <p>Op dit moment wordt de betaling manueel opgestart: Captured By Jonas Group bezorgt de klant een betaallink via Stripe. De betaling wordt verwerkt door Stripe volgens de voorwaarden en privacyverklaring van Stripe. Studio OS schrijft momenteel niet automatisch maandelijks een bedrag af via een doorlopende betaalmachtiging.</p>
        <p>De abonnementsperiode start op de overeengekomen activatie- of startdatum en loopt telkens één maand tot de overeenkomstige datum van de volgende maand. Als de overeenkomstige datum in een maand niet bestaat, eindigt de periode op de laatste kalenderdag van die maand. De startdatum en de betaalde periode worden in de abonnementsbevestiging vermeld.</p>
        <p>Een volgende maand wordt momenteel pas betaald nadat de klant een nieuwe betaallink heeft ontvangen en betaald. Een toekomstige automatische betalingsregeling kan alleen worden ingevoerd na duidelijke voorafgaande informatie en de vereiste toestemming van de klant.</p>

        <h2>5. Opzegging en einde van het abonnement</h2>
        <p>De klant kan het abonnement op elk moment opzeggen via <a href="mailto:hello@capturedcode.com">hello@capturedcode.com</a>. Vermeld bij voorkeur de naam van het salon en het account- of abonnementsgegeven zodat de aanvraag correct kan worden verwerkt.</p>
        <p>Na opzegging blijft het abonnement actief tot het einde van de reeds betaalde maandelijkse periode. Er wordt geen volgende maand aangerekend via een nieuwe betaallink. Er is geen terugbetaling voor een gedeeltelijk gebruikte maand, behalve wanneer de wet of een afzonderlijke schriftelijke afspraak anders bepaalt.</p>
        <p>Voorbeeld: een abonnement dat start op 15 februari en tijdig wordt opgezegd, blijft actief tot het einde van de betaalde periode op 15 maart. De precieze einddatum wordt bevestigd bij de opzegging.</p>
        <p>Deze contractuele opzegregeling doet geen afbreuk aan het wettelijke herroepingsrecht van consumenten of aan andere dwingende wettelijke beëindigingsrechten.</p>

        <h2>6. Herroepingsrecht voor particuliere klanten</h2>
        <p>Wanneer een particuliere klant (consument) de overeenkomst op afstand sluit, heeft die in principe een wettelijk herroepingsrecht van 14 dagen vanaf het sluiten van de dienstenovereenkomst, behoudens wettelijke uitzonderingen.</p>
        <p>Als de consument vraagt om de digitale dienst al tijdens de herroepingstermijn te laten starten, moet daarvoor vooraf de wettelijk vereiste uitdrukkelijke toestemming en erkenning worden gevraagd. Eventuele gevolgen voor het herroepingsrecht of een evenredige vergoeding worden alleen toegepast voor zover aan alle wettelijke voorwaarden is voldaan. Studio OS zal dit niet afleiden uit het louter betalen of inloggen.</p>
        <p>Een consument kan een herroeping melden via <a href="mailto:hello@capturedcode.com">hello@capturedcode.com</a>, met vermelding van naam, e-mailadres en de overeenkomst waarop de herroeping betrekking heeft. Dit laat alle andere wettelijk toegestane manieren om het herroepingsrecht uit te oefenen onverlet.</p>

        <h2>7. Account, toegang en verantwoordelijkheden van de klant</h2>
        <ul>
          <li>De klant verstrekt correcte en actuele account- en contactgegevens.</li>
          <li>De klant bewaart inloggegevens vertrouwelijk en meldt vermoedelijk misbruik zo snel mogelijk.</li>
          <li>De klant is verantwoordelijk voor de rechtmatige invoer, juistheid en het gebruik van gegevens die hij in Studio OS beheert.</li>
          <li>De klant zorgt ervoor dat medewerkers die toegang krijgen de nodige instructies ontvangen en passende toegangsrechten krijgen.</li>
          <li>De klant gebruikt Studio OS niet voor onwettige doeleinden en probeert de beveiliging of werking van het platform niet te verstoren.</li>
        </ul>

        <h2>8. Persoonsgegevens en privacy</h2>
        <p>De verwerking van persoonsgegevens via de publieke website en aanvraagmodules wordt toegelicht in het <Link href="/privacybeleid">privacybeleid</Link> en <Link href="/cookiebeleid">cookiebeleid</Link>.</p>
        <p>Wanneer een salon persoonsgegevens van zijn eigen klanten in Studio OS invoert, blijft de salon in beginsel verantwoordelijk voor zijn eigen doeleinden en rechtsgrond voor die verwerking. De rolverdeling tussen de salon en Studio OS en de afspraken over verwerking in opdracht moeten waar nodig in een afzonderlijke verwerkersovereenkomst worden vastgelegd. Deze algemene voorwaarden vervangen die overeenkomst niet.</p>

        <h2>9. Beschikbaarheid, onderhoud en ondersteuning</h2>
        <p>Studio OS streeft naar een betrouwbare en veilige werking, maar kan geen ononderbroken of foutloze beschikbaarheid garanderen. Tijdelijke onderbrekingen kunnen voorkomen door onderhoud, updates, storingen bij hosting- of andere leveranciers, internetproblemen of overmacht. Waar redelijk mogelijk wordt gepland onderhoud vooraf aangekondigd.</p>
        <p>Vragen of storingen kunnen worden gemeld via <a href="mailto:hello@capturedcode.com">hello@capturedcode.com</a>. Reactie- en oplostijden zijn afhankelijk van de aard en ernst van het probleem; er geldt geen gegarandeerde responstijd tenzij die schriftelijk is overeengekomen.</p>

        <h2>10. Intellectuele eigendom</h2>
        <p>De software, vormgeving, merkidentiteit, templates en bijhorende materialen van Studio OS blijven beschermd door toepasselijke intellectuele-eigendomsrechten. De klant krijgt tijdens de actieve abonnementsperiode een beperkt, niet-exclusief en niet-overdraagbaar gebruiksrecht voor de overeengekomen doeleinden. De klant behoudt de rechten op eigen materialen en gegevens die hij zelf aanlevert.</p>
        <p>De klant mag de software of onderdelen ervan niet kopiëren, verkopen, verhuren, reverse-engineeren of aan derden ter beschikking stellen, behalve waar dwingend recht dit uitdrukkelijk toestaat.</p>

        <h2>11. Gegevens bij beëindiging</h2>
        <p>Bij het einde van het abonnement wordt de toegang tot betaalde functies beëindigd. De klant moet vóór de einddatum de gegevens die hij wil bewaren of elders gebruiken exporteren, voor zover exportmogelijkheden beschikbaar zijn. De concrete bewaartermijn, exportmogelijkheden en verwijdering van gegevens moeten ook worden geregeld in de toepasselijke privacy- en verwerkersafspraken. Wettelijke bewaarplichten en rechten van betrokkenen blijven gelden.</p>

        <h2>12. Aansprakelijkheid</h2>
        <p>Niets in deze voorwaarden sluit aansprakelijkheid uit die volgens dwingend recht niet kan worden uitgesloten of beperkt, waaronder aansprakelijkheid voor opzet, zware fout waar uitsluiting verboden is, lichamelijke schade of wettelijke consumentenrechten.</p>
        <p>Voor zover wettelijk toegestaan, is Captured By Jonas Group niet aansprakelijk voor indirecte schade zoals gederfde winst, gemiste omzet of verlies van zakelijke kansen die niet rechtstreeks en voorzienbaar voortvloeien uit een toerekenbare tekortkoming. De klant blijft verantwoordelijk voor eigen back-ups, toegangsbeheer en de juistheid van ingevoerde gegevens.</p>

        <h2>13. Klachten en geschillen</h2>
        <p>Klachten kunnen worden gericht aan <a href="mailto:hello@capturedcode.com">hello@capturedcode.com</a>. We proberen eerst samen tot een redelijke oplossing te komen.</p>
        <p>Op deze voorwaarden is Belgisch recht van toepassing, zonder afbreuk te doen aan dwingende regels die consumenten beschermen in het land waar zij wonen. Voor consumenten blijven de wettelijk bevoegde rechtbanken en bevoegde buitengerechtelijke instanties van toepassing. Voor professionele klanten zijn de bevoegde rechtbanken die volgens de toepasselijke Belgische regels bevoegd zijn.</p>

        <h2>14. Wijzigingen van deze voorwaarden</h2>
        <p>De meest recente versie wordt op deze pagina gepubliceerd. Wijzigingen die een lopende overeenkomst wezenlijk beïnvloeden, worden vooraf meegedeeld. Wanneer de wet of de overeenkomst dat vereist, krijgt de klant de mogelijkheid om vóór de inwerkingtreding op te zeggen.</p>

        <div className="legal-footer-links">
          <Link href="/privacybeleid">Privacybeleid</Link>
          <Link href="/cookiebeleid">Cookiebeleid</Link>
          <Link href="/">Studio OS</Link>
        </div>
      </div>
    </main>
  );
}
