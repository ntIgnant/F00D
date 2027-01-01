import type { Metadata } from "next";
import { MenuSemanal } from "@/components/menu-semanal";

export const metadata: Metadata = { title: "Próxima semana" };

export default function PaginaProxima() {
  return <MenuSemanal cual="proxima" />;
}
