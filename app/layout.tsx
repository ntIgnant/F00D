import type { Metadata, Viewport } from "next";
import { Archivo, Space_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Navegacion } from "@/components/navegacion";
import "./globals.css";

const texto = Archivo({ subsets: ["latin"], variable: "--fuente-texto" });
const ticket = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--fuente-ticket" });

export const metadata: Metadata = {
  title: { default: "yatecomo: tu almuerzo, con el precio de cada cosa", template: "%s | yatecomo" },
  description:
    "Arma los almuerzos de tu semana con platos ecuatorianos y mira cuánto cuestan antes de salir a comprar.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-EC" className={`${texto.variable} ${ticket.variable}`}>
      <body className="min-h-dvh pb-20 font-sans text-[1.0625rem] leading-normal antialiased sm:pb-0">
        <Navegacion />
        <main>{children}</main>
      </body>
    </html>
  );
}
