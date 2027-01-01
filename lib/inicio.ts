import { type Precio, type PrecioUtil, SUPERMERCADOS, precios, receta } from "@/lib/datos";
import { centavosPlato } from "@/lib/menu";

/** Lo que muestra la página de inicio. Los platos deben tener foto. */
export const PLATO_INICIO = "seco-pollo";
export const PLATOS_INICIO = ["encebollado", "locro-papa", "menestra-lenteja-carne", "llapingachos"] as const;
const PRODUCTOS_INICIO = [
  "arroz", "huevo", "pollo-presas", "papa-chola", "leche", "queso-fresco", "lenteja", "platano-verde", "cebolla-colorada", "tomate",
] as const;

/** Un producto agotado o sin precio no se muestra. */
export function preciosInicio(todos: readonly Precio[] = precios): PrecioUtil[] {
  return PRODUCTOS_INICIO.flatMap((id) => {
    const p = todos.find((x) => x.ingredienteId === id);
    return p?.disponible && p.cantidad && p.precioUsd && p.producto && p.enlace ? [p as PrecioUtil] : [];
  });
}

/** Cocinando las porciones de la receta y sin contar básicos. */
export function centavosPorPersona(id: string): number {
  const r = receta(id);
  return Math.round(centavosPlato(r, { personas: r.porciones, basicosEnCasa: true }) / r.porciones);
}

/** Supermercados que tienen precios, en el orden de los datos. */
export function supermercadosDe(todos: readonly Precio[] = precios) {
  return [...new Set(todos.map((p) => p.supermercado))].map((id) => SUPERMERCADOS[id]);
}
