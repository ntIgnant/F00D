import type { Metadata } from "next";
import { Cuestionario } from "@/components/cuestionario";

export const metadata: Metadata = { title: "Armar mi semana" };

export default function Pagina() {
  return <Cuestionario />;
}
