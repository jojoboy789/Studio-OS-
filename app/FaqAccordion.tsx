"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const questions = [
  { question: "Voor welke salons is Studio OS bedoeld?", answer: "Studio OS wordt ontwikkeld voor salons die hun afspraken, klanten, verkopen en online uitstraling graag op één plek beheren." },
  { question: "Moet ik zelf een website hebben?", answer: "Nee. Je kunt starten vanuit één van de beschikbare websitetemplates en die later laten aansluiten bij de uitstraling van je salon." },
  { question: "Kan ik mijn eigen foto's gebruiken?", answer: "Ja. De templates zijn bedoeld als basis die je later kunt aanvullen met je eigen foto's, teksten en saloninformatie." },
  { question: "Welke functies zitten in Studio OS?", answer: "De centrale onderdelen zijn planning, klantenbeheer, kassa, producten en voorraad, rapporten en je salonwebsite." }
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
