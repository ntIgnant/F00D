import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Lilita_One } from "next/font/google";
import type { ReactNode } from "react";
import { Navegacion } from "@/components/navegacion";
import "./globals.css";

const rotulo = Lilita_One({ weight: "400", subsets: ["latin"], variable: "--fuente-rotulo" });
const texto = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--fuente-texto", adjustFontFallback: false });

export const metadata: Metadata = {
  title: { default: "F00D: menú semanal ecuatoriano", template: "%s | F00D" },
  description:
    "Planifica los almuerzos de la semana con platos ecuatorianos y recibe la lista de compras con su costo estimado.",
};

export const viewport: Viewport = { themeColor: "#0b4f34" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-EC" className={`${rotulo.variable} ${texto.variable}`}>
      <body className="min-h-dvh pb-20 font-sans text-lg leading-normal antialiased sm:pb-0">
        <Navegacion />
        <main>{children}</main>
      </body>
    </html>
  );
}
