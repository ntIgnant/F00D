import type { Metadata } from "next";
import { MiDespensa } from "@/components/mi-despensa";

export const metadata: Metadata = { title: "Despensa" };

export default function Pagina() {
  return <MiDespensa />;
}
