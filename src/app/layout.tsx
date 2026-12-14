import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { ToastProvider } from "@/components/ToastProvider";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";
/* Estilos migrados del sitio original (orden = cascada original) */
import "@/styles/grid-lite.css";
import "@/styles/utilities.css";
import "@/styles/base.css";
import "@/styles/motion.css";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap" });
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MODA BIOLET — Forma libre",
  description: "MODA BIOLET: moda contemporánea de líneas limpias y producción consciente.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-theme="light" className={`${dmSans.variable} ${instrumentSerif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
