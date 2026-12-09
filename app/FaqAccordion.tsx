"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const questions = [
  {
    question: "Hoe vraag ik Studio OS aan?",
    answer: "Klik op ‘Vraag Studio OS aan’ en vul het aanvraagformulier in. Na je aanvraag ontvang je binnen ongeveer 24 uur een reactie van ons."
  },
  {
    question: "Voor welke salons is Studio OS bedoeld?",
    answer: "Studio OS is bedoeld voor salons die hun dagelijkse werking overzichtelijk willen beheren. Denk aan afspraken, klantgegevens, verkopen, producten en hun eigen salonwebsite."
  },
  {
    question: "Hoe werkt de start?",
    answer: "Bij de eerste opstart komt een medewerker bij jou in het salon langs om Studio OS samen met jou in te stellen. Zo helpen we je op weg met de inrichting van je omgeving. Voor deze opstart aan huis wordt een aparte vergoeding aangerekend."
  },
  {
    question: "Zijn er kosten voor de eerste opstart?",
    answer: "De persoonlijke opstart aan huis kost eenmalig €149 excl. btw. Dit bedrag staat los van je gekozen maandabonnement en omvat de eerste installatie, configuratie en uitleg over hoe Studio OS werkt. De verplaatsing binnen Oost-Vlaanderen is inbegrepen. Ligt je salon buiten Oost-Vlaanderen, dan rekenen we €0,35 per kilometer aan voor het traject buiten de provinciegrens, zowel voor de heen- als de terugrit. Deze kilometervergoeding komt boven op de opstartvergoeding."
  },
  {
    question: "Moet ik zelf een website hebben?",
    answer: "Nee. Je kunt een salonwebsite laten opzetten op basis van een van de beschikbare Studio OS-templates. Je kiest de stijl die bij je salon past."
  },
  {
    question: "Kan ik mijn eigen foto's en teksten gebruiken?",
    answer: "Ja. Je salonwebsite kan worden aangevuld met je eigen foto's, teksten, diensten en saloninformatie, zodat de website bij jouw zaak past."
  },
  {
    question: "Welke functies zitten in Studio OS?",
    answer: "Studio OS brengt verschillende onderdelen samen: afsprakenplanning, klantenbeheer, kassa, product- en voorraadbeheer, rapporten en je salonwebsite. Welke mogelijkheden je kunt gebruiken, hangt af van je abonnement en eventuele uitbreidingen."
  },
  {
    question: "Kan ik afspraken en klantgegevens beheren?",
    answer: "Ja. Studio OS bevat een agenda voor je afspraken en een klantenbeheer waarin je klantgegevens en historiek kunt bijhouden."
  },
  {
    question: "Kan ik producten verkopen via Studio OS?",
    answer: "Ja. Je kunt producten verkopen via het kassasysteem. De kassa is bedoeld om verkopen en betalingen te registreren en alles overzichtelijk bij te houden. Er is momenteel geen rechtstreekse koppeling met een fysieke betaalterminal. Een kaartbetaling via een aparte terminal moet je dus zelf uitvoeren en daarna in Studio OS registreren."
  },
  {
    question: "Welke abonnementen zijn er?",
    answer: "Er zijn drie abonnementen: Starter, Professional en Premium. Ze verschillen in inbegrepen mogelijkheden en het aantal medewerkers. Je vindt de actuele inhoud en maandprijzen op de abonnementenpagina."
  },
  {
    question: "Kan ik mijn abonnement uitbreiden?",
    answer: "Ja. Er zijn optionele add-ons beschikbaar, bijvoorbeeld om extra medewerkers toe te voegen of een eigen domeinnaam aan je salonwebsite te koppelen."
  }
];

export default function FaqAccordion() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className="faq-items">
      {questions.map((item, index) => {
        const isOpen = active === index;
        const answerId = "faq-answer-" + index;
        return (
          <div className={"faq-item" + (isOpen ? " is-open" : "")} key={item.question}>
            <button className="faq-question" type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setActive(isOpen ? null : index)}>
              <span>{item.question}</span><ChevronDown aria-hidden="true" />
            </button>
            <div className="faq-answer" id={answerId} hidden={!isOpen}><p>{item.answer}</p></div>
          </div>
        );
      })}
    </div>
  );
}
