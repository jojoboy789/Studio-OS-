import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Studio OS | Meer tijd voor je salon",
  description: "Studio OS brengt planning, klanten, kassa, voorraad en je salonwebsite samen in één helder platform.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}