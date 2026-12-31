import type { Metadata } from "next";
import { ListaCompras } from "@/components/lista-compras";

export const metadata: Metadata = { title: "Compras" };

export default function PaginaLista() {
  return <ListaCompras />;
}
