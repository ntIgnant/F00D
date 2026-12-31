import type { Metadata } from "next";
import { Favoritos } from "@/components/favoritos";

export const metadata: Metadata = { title: "Favoritos" };

export default function Pagina() {
  return <Favoritos />;
}
