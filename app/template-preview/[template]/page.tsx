import { notFound } from "next/navigation";
import TemplatePreviewNotice from "../TemplatePreviewNotice";

import HouseOfFades from "@/src/templates/house-of-fades/page";
import HouseOfGlam from "@/src/templates/house-of-glam/page";
import StudioCollective from "@/src/templates/studio-collective/page";
import AtelierNova from "@/src/templates/atelier-nova/page";

import "@/src/templates/house-of-fades/globals.css";
import "@/src/templates/house-of-glam/globals.css";
import "@/src/templates/studio-collective/globals.css";
import "@/src/templates/atelier-nova/globals.css";

const previews = {
  "house-of-fades": <HouseOfFades bookingUrl="#contact" />,
  "house-of-glam": <HouseOfGlam bookingUrl="#contact" />,
  "studio-collective": <StudioCollective bookingUrl="#contact" />,
  "atelier-nova": <AtelierNova bookingUrl="#contact" />,
};

export default async function TemplatePreviewPage({
  params,
}: {
  params: Promise<{ template: string }>;
}) {
  const { template } = await params;
  if (!(template in previews)) notFound();

  return (
    <TemplatePreviewNotice>
      <div style={{ position: "fixed", zIndex: 10000, top: 12, left: 12 }}>
        <a
          href="/#templates"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 15px",
            borderRadius: 999,
            background: "rgba(20,22,20,.82)",
            border: "1px solid rgba(255,255,255,.25)",
            color: "#fff",
            font: "600 12px/1.2 sans-serif",
            textDecoration: "none",
            backdropFilter: "blur(10px)",
          }}
        >
          ← Terug naar Studio OS
        </a>
      </div>
      {previews[template as keyof typeof previews]}
    </TemplatePreviewNotice>
  );
}
