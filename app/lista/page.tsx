import type { Metadata } from "next";
import { ListaCompras } from "@/components/lista-compras";

export const metadata: Metadata = { title: "Lista de compras" };

export default function PaginaLista() {
  return <ListaCompras />;
}
