import { receta } from "@/lib/datos";
import { type Compra, type Despensa, type Lugar, type Plan, lugar, lugaresDe, platoEn } from "@/lib/menu";

/** Menos que esto es un resto de decimales, no comida. */
const NADA = 1e-6;

/** Suma (o resta, con negativos) cantidades a la despensa y quita lo que llega a cero. */
export function sumarADespensa(despensa: Despensa, cambios: Despensa): Despensa {
  const nueva = { ...despensa };
  for (const [id, n] of Object.entries(cambios)) {
    const total = (nueva[id] ?? 0) + n;
    if (total > NADA) nueva[id] = total;
    else delete nueva[id];
  }
  return nueva;
}

const negar = (d: Despensa): Despensa => Object.fromEntries(Object.entries(d).map(([id, n]) => [id, -n]));

type Cocina = { plan: Plan; despensa: Despensa };

/** Marca un plato como cocinado y resta de la despensa lo que usó. Repetirlo no resta otra vez. */
export function cocinar({ plan, despensa }: Cocina, l: Lugar, personas: number): Cocina {
  const id = platoEn(plan, l);
  if (!id || plan.cocinados[l]) return { plan, despensa };
  const r = receta(id);
  const usado: Despensa = {};
  for (const i of r.ingredientes) {
    const n = Math.min((i.cantidad * personas) / r.porciones, despensa[i.id] ?? 0);
    if (n > NADA) usado[i.id] = n;
  }
  return {
    plan: { ...plan, cocinados: { ...plan.cocinados, [l]: usado } },
    despensa: sumarADespensa(despensa, negar(usado)),
  };
}

/** Devuelve a la despensa exactamente lo que restó ese plato. */
export function descocinar({ plan, despensa }: Cocina, l: Lugar): Cocina {
  const { [l]: usado, ...cocinados } = plan.cocinados;
  if (!usado) return { plan, despensa };
  return { plan: { ...plan, cocinados }, despensa: sumarADespensa(despensa, usado) };
}

export const estaCocinado = (plan: Plan, l: Lugar) => plan.cocinados[l] !== undefined;

/** Cambia el plato de un lugar por otro que no está en la semana. */
export function reemplazar(plan: Plan, l: Lugar, id: string): Plan {
  const anterior = platoEn(plan, l);
  if (!anterior || estaCocinado(plan, l)) return plan;
  const { dia, tipo } = lugaresDe(plan).find((x) => x.lugar === l)!;
  return {
    ...plan,
    dias: plan.dias.with(dia, { ...plan.dias[dia]!, [tipo]: id }),
    descartados: [...plan.descartados.filter((d) => d !== id), anterior],
    buscado: false,
  };
}

/**
 * Pone una receta en un día y la fija, porque la eligió la persona. Si ya estaba en otro día sin cocinar,
 * los dos platos se intercambian para no repetirla.
 */
export function ponerEnDia(plan: Plan, id: string, dia: number): Plan {
  const { tipo } = receta(id);
  const destino = lugar(dia, tipo);
  const actual = platoEn(plan, destino);
  if (!actual || estaCocinado(plan, destino)) return plan;
  if (actual === id) return { ...plan, fijados: [...new Set([...plan.fijados, destino])] };

  const origen = lugaresDe(plan).find((x) => x.id === id && !estaCocinado(plan, x.lugar));
  if (!origen) {
    return { ...reemplazar(plan, destino, id), fijados: [...new Set([...plan.fijados, destino])] };
  }
  const dias = plan.dias
    .with(dia, { ...plan.dias[dia]!, [tipo]: id })
    .with(origen.dia, { ...plan.dias[origen.dia]!, [tipo]: actual });
  const fijados = plan.fijados.filter((l) => l !== origen.lugar && l !== destino);
  if (plan.fijados.includes(destino)) fijados.push(origen.lugar);
  return { ...plan, dias, fijados: [...fijados, destino] };
}

/** Identifica una compra marcada; si cambia la cantidad de paquetes, la casilla se desmarca sola. */
export const claveCompra = (id: string, paquetes: number) => `${id}:${paquetes}`;

/** Productos marcados como comprados y productos por comprar en total. */
export function avanceDe(compra: Compra, comprados: readonly string[]): { listos: number; total: number } {
  const lineas = compra.secciones.flatMap((s) => s.lineas);
  const listos = lineas.filter((l) => comprados.includes(claveCompra(l.ingrediente.id, l.paquetes))).length;
  return { listos, total: lineas.length };
}

export type Sobrante = { id: string; cantidad: number };

/** Lo que quedaría de los paquetes comprados si se cocinan todos los platos. */
export function sobrantesDe(compra: Compra, comprados: (id: string, paquetes: number) => boolean): Sobrante[] {
  return compra.secciones
    .flatMap((s) => s.lineas)
    .filter((l) => comprados(l.ingrediente.id, l.paquetes) && l.sobra / l.precio.cantidad > 0.02)
    .map((l) => ({ id: l.ingrediente.id, cantidad: redondear(l.sobra) }));
}

/** Cantidad fácil de leer y de corregir: enteros en gramos y cuartos en unidades. */
export function redondear(n: number): number {
  return n >= 20 ? Math.round(n) : Math.round(n * 4) / 4;
}

/** Cantidad que falta comprar de un producto: es lo que agrega "Ya lo tengo". */
export function faltante(compra: Compra, id: string): number {
  const l = compra.secciones.flatMap((s) => s.lineas).find((x) => x.ingrediente.id === id);
  return l ? l.necesario - l.deDespensa : 0;
}

