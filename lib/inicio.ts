import { type Precio, type PrecioUtil, SUPERMERCADOS, precios, receta } from "@/lib/datos";
import { calcularCompra, centavosPlato } from "@/lib/menu";

/** El plato de la tarjeta con precio, al lado del teléfono. */
export const PLATO_INICIO = "seco-pollo";

/** Semana de ejemplo del teléfono, de lunes a viernes. Son los platos que tienen foto. */
export const SEMANA_EJEMPLO = ["seco-pollo", "locro-papa", "menestra-lenteja-carne", "encebollado", "llapingachos"] as const;
export const PERSONAS_EJEMPLO = 4;

/** Las dos filas en movimiento. Ocho por fila: así una foto no se repite a la vista, ni en pantallas anchas. */
export const FILAS_INICIO = [
  ["seco-pollo", "arroz-camaron", "tigrillo", "fritada-mote", "locro-papa", "ensalada-lenteja-huevo", "encocado-pescado", "crema-zapallo"],
  ["encebollado", "sopa-quinua", "churrasco", "llapingachos", "bolon-queso", "aguado-pollo", "menestra-lenteja-carne", "tallarin-pollo"],
] as const;

/** Compra de la semana de ejemplo. El presupuesto se redondea hacia arriba para que siempre alcance. */
export function ejemploSemana() {
  const compra = calcularCompra(SEMANA_EJEMPLO, { personas: PERSONAS_EJEMPLO, basicosEnCasa: true });
  const presupuesto = Math.ceil((compra.centavosTotal + 300) / 1000) * 1000;
  return { compra, presupuesto, lineas: compra.secciones.flatMap((s) => s.lineas) };
}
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
