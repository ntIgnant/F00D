import type { Metadata } from "next";
import { MenuSemanal } from "@/components/menu-semanal";

export const metadata: Metadata = { title: "Menú de la semana" };

export default function PaginaMenu() {
  return <MenuSemanal />;
}
