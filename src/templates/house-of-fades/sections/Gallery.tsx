"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { TemplateGalleryImage } from "../config/template.types";

interface GalleryProps {
  images: TemplateGalleryImage[];
}

function GalleryCard({
  item,
  index,
}: {
  item: TemplateGalleryImage;
  index: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [70, -70]);

  const scale = useTransform(
    scrollYProgress,
    [0, 0.35, 0.7, 1],
    [0.92, 1, 1, 0.94]
  );

  return (
    <motion.div
      ref={ref}
      className="gallery-item"
      style={{ y, scale }}
    >
      <motion.div
        className="gallery-image"
        style={{
          backgroundImage: `url("${item.url}")`,
        }}
        whileHover={{ scale: 1.07 }}
        transition={{
          duration: 0.65,
          ease: [0.22, 1, 0.36, 1],
        }}
      />

      <span className="gallery-label">{item.alt}</span>

      <span className="gallery-index">
        {String(index + 1).padStart(2, "0")}
      </span>
    </motion.div>
  );
}

export default function Gallery({ images }: GalleryProps) {
  const activeImages = images.filter((image) => image.active);

  return (
    <section className="section gallery-section" id="gallery">
      <motion.div
        className="section-heading gallery-heading"
        initial={{ opacity: 0, y: 34 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.7 }}
      >
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> FRESH FROM THE CHAIR
          </div>

          <h2>
            THE WORK
            <br />
            <em>SPEAKS.</em>
          </h2>
        </div>

        <p className="section-intro">
          A little look at the craft. Follow along for more cuts, details and
          fresh looks.
        </p>
      </motion.div>

      <div className="gallery-grid">
        {activeImages.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ delay: index * 0.08 }}
          >
            <GalleryCard item={item} index={index} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}