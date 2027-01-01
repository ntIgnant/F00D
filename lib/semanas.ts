import type { Estado } from "@/lib/almacen";
import { receta } from "@/lib/datos";
import { type Compra, type Despensa, type Dia, type Plan, compraDe, lugaresDe } from "@/lib/menu";
import { claveCompra, estaCocinado, sobrantesDe, sumarADespensa } from "@/lib/semana";

/** Cuántas semanas pasadas se guardan en el navegador. */
export const MAX_PASADAS = 8;

export type SemanaPasada = { lunes: string; dias: Dia[]; personas: number; centavos: number };
export type Siguiente = { plan: Plan; comprados: string[] };
export type Cual = "actual" | "proxima";

export function sumarDias(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Lunes de la semana a la que pertenece un día. */
export function lunesDe(iso: string): string {
  return sumarDias(iso, -((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7));
}

/** Semana de un menú nuevo. Quien lo arma en sábado o domingo está planeando la que viene. */
export function lunesPara(hoy: string): string {
  return lunesDe(sumarDias(hoy, 2));
}

/** La semana del menú ya pasó y no hay otra armada para reemplazarla. */
export const terminada = (e: Pick<Estado, "lunes">, hoy: string): boolean =>
  e.lunes !== null && hoy >= sumarDias(e.lunes, 7);

const archivar = (e: Estado, compra: Compra): SemanaPasada[] =>
  [
    { lunes: e.lunes!, dias: e.plan!.dias, personas: e.prefs.personas, centavos: compra.centavosTotal },
    ...e.pasadas,
  ].slice(0, MAX_PASADAS);

const comoDespensa = (e: Estado, compra: Compra): Despensa =>
  Object.fromEntries(
    sobrantesDe(compra, (id, n) => e.comprados.includes(claveCompra(id, n))).map((s) => [s.id, s.cantidad]),
  );

/**
 * Pone el estado en la fecha de hoy: da una semana a los menús guardados antes de que existiera el calendario y,
 * al llegar el lunes, pasa la próxima semana a ser la actual. Si no hay nada que cambiar, devuelve el mismo objeto.
 */
export function alDia(e: Estado, hoy: string): Estado {
  if (!e.plan) return e;
  if (!e.lunes) return { ...e, lunes: lunesPara(hoy) };
  if (!e.siguiente || !terminada(e, hoy)) return e;
  const compra = compraDe(e.plan, e.prefs, e.despensa);
  return {
    ...e,
    plan: e.siguiente.plan,
    comprados: e.siguiente.comprados,
    lunes: sumarDias(e.lunes, 7),
    siguiente: null,
    pasadas: archivar(e, compra),
    sobrantes: sumarADespensa(e.sobrantes, comoDespensa(e, compra)),
  };
}

/** Reemplaza el menú actual por uno nuevo. El anterior se guarda si su semana acabó o si ya se cocinó algo de él. */
export function empezarSemana(e: Estado, plan: Plan, hoy: string): Estado {
  // Con la próxima semana ya armada, el menú nuevo solo puede ocupar la actual.
  const lunes = e.siguiente && e.lunes ? e.lunes : lunesPara(hoy);
  const guardar = e.plan && e.lunes && (e.lunes !== lunes || Object.keys(e.plan.cocinados).length > 0);
  const pasadas = guardar ? archivar(e, compraDe(e.plan!, e.prefs, e.despensa)) : e.pasadas;
  return { ...e, plan, comprados: [], lunes, pasadas };
}

/** Lo que quedará en casa cuando se cocine lo que falta de esta semana: con eso cuenta la próxima. */
export function despensaLibre({ plan, prefs, despensa }: Pick<Estado, "plan" | "prefs" | "despensa">): Despensa {
  if (!plan) return despensa;
  const libre = { ...despensa };
  for (const { lugar, id } of lugaresDe(plan)) {
    if (estaCocinado(plan, lugar)) continue;
    const r = receta(id);
    for (const i of r.ingredientes) {
      const queda = (libre[i.id] ?? 0) - (i.cantidad * prefs.personas) / r.porciones;
      if (queda > 1e-6) libre[i.id] = queda;
      else delete libre[i.id];
    }
  }
  return libre;
}

/** Menú, compras marcadas y despensa de la semana elegida. */
export function semanaDe(e: Estado, cual: Cual): { plan: Plan | null; comprados: string[]; despensa: Despensa } {
  if (cual === "actual") return e;
  return { plan: e.siguiente?.plan ?? null, comprados: e.siguiente?.comprados ?? [], despensa: despensaLibre(e) };
}

/** Cambios que hay que guardar para modificar la semana elegida. */
export function cambiosDe(e: Estado, cual: Cual, c: Partial<Siguiente>): Partial<Estado> {
  if (cual === "actual") return c;
  const siguiente = { ...e.siguiente, ...c };
  return { siguiente: siguiente.plan ? { plan: siguiente.plan, comprados: siguiente.comprados ?? [] } : null };
}

/** Un menú pasado como punto de partida: sin nada fijado ni cocinado. */
export const planDePasada = (s: SemanaPasada): Plan => ({
  dias: s.dias,
  descartados: [],
  fijados: [],
  soltados: [],
  cocinados: {},
  buscado: false,
});
