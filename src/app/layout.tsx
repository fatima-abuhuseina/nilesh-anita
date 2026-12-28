import type { Metadata, Viewport } from "next";
import {
  Great_Vibes,
  Montserrat,
  Noto_Serif_Devanagari,
} from "next/font/google";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-kundan-script",
  display: "swap",
});

const montserrat = Montserrat({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-kundan-sans",
  display: "swap",
});

const notoDevanagari = Noto_Serif_Devanagari({
  weight: ["400", "500", "600", "700"],
  subsets: ["devanagari"],
  variable: "--font-kundan-hindi",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nilesh & Anita · Wedding Invitation",
  description:
    "Nilesh Patidar & Anita Patidar (Sonal) — 10 February 2027 · Gada Eklingji, Aspur, Dungarpur, Rajasthan.",
};

export const viewport: Viewport = {
  themeColor: "#e7c8a8",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${greatVibes.variable} ${montserrat.variable} ${notoDevanagari.variable}`}
        style={{ margin: 0, padding: 0, background: "#e1d5c7" }}
      >
        {children}
      </body>
    </html>
  );
}
