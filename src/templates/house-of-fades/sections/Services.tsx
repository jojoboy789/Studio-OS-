
"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import type { TemplateService } from "../config/template.types";

interface ServicesProps {
  services: TemplateService[];
  bookingUrl?: string;
}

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

export default function Services({
  services,
  bookingUrl = "/booking",
}: ServicesProps) {
  const activeServices = services.filter((service) => service.active);

  return (
    <section className="section services-section" id="services">
      <motion.div
        className="section-heading"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.16 }}
      >
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> WHAT WE DO
          </div>

          <h2>
            THE RIGHT CUT.
            <br />
            <em>EVERY TIME.</em>
          </h2>
        </div>

        <p className="section-intro">
          Good grooming starts with the right details. Find your service and
          let&apos;s get you looking sharp.
        </p>
      </motion.div>

      <div className="services-list">
        {activeServices.map((service, index) => (
          <motion.div
            key={service.id}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.16 }}
            transition={{ delay: index * 0.06 }}
          >
            <a className="service-row" href={bookingUrl}>
              <span className="service-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="service-info">
                <strong>{service.name}</strong>
                <small>{service.description}</small>
              </span>

              <span className="service-price">
                €{service.price.toFixed(2).replace(".", ",")}
              </span>

              <span className="service-arrow">
                <ArrowRight size={18} className="diagonal-arrow" />
              </span>
            </a>
          </motion.div>
        ))}
      </div>

      <div className="services-foot">
        <span>ALL SERVICES ARE BOOKED ONLINE</span>

        <a href={bookingUrl} className="underlined-link">
          VIEW AVAILABILITY <ArrowRight size={15} />
        </a>
      </div>
    </section>
  );
}