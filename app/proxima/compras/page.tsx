import type { Metadata } from "next";
import { ListaCompras } from "@/components/lista-compras";

export const metadata: Metadata = { title: "Compras de la próxima semana" };

export default function PaginaComprasProxima() {
  return <ListaCompras cual="proxima" />;
}
