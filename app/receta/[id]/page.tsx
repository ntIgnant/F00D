import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetalleReceta } from "@/components/detalle-receta";
import { buscarReceta, recetas } from "@/lib/datos";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return recetas.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = buscarReceta((await params).id);
  return r ? { title: r.nombre, description: r.descripcion } : {};
}

export default async function PaginaReceta({ params }: Props) {
  const r = buscarReceta((await params).id);
  if (!r) notFound();
  return <DetalleReceta receta={r} />;
}
