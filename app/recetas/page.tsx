import type { Metadata } from "next";
import { Recetario } from "@/components/recetario";

export const metadata: Metadata = { title: "Recetas" };

export default function Pagina() {
  return <Recetario />;
}
