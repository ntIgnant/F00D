import type { Metadata } from "next";
import { SemanasPasadas } from "@/components/semanas-pasadas";

export const metadata: Metadata = { title: "Semanas pasadas" };

export default function PaginaPasadas() {
  return <SemanasPasadas />;
}
