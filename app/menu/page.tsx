import type { Metadata } from "next";
import { MenuSemanal } from "@/components/menu-semanal";

export const metadata: Metadata = { title: "Tu semana" };

export default function PaginaMenu() {
  return <MenuSemanal />;
}
