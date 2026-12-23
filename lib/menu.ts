import {
  type Evitable,
  type Ingrediente,
  type PrecioUtil,
  type Receta,
  type Region,
  type Seccion,
  SECCIONES,
  ingrediente,
  precio,
  receta,
  recetas,
} from "@/lib/datos";

export type Preferencias = {
  personas: number;
  presupuesto: number;
  dias: 5 | 7;
  conSopa: boolean;
  region: Region | "todas";
  evitar: Evitable[];
  basicosEnCasa: boolean;
};

export type Dia = { sopa: string | null; segundo: string };
export type Plan = {
  dias: Dia[];
  /** Platos que la persona ya cambió, para no ofrecerlos otra vez enseguida. */
  descartados: string[];
};

export type LineaCompra = {
  ingrediente: Ingrediente;
  precio: PrecioUtil;
  necesario: number;
  paquetes: number;
  sobra: number;
  centavos: number;
};

export type Compra = {
  secciones: { seccion: Seccion; lineas: LineaCompra[] }[];
  /** Básicos que la persona dice tener; no suman al total. */
  enCasa: LineaCompra[];
  centavosFrescos: number;
  centavosOtros: number;
  centavosTotal: number;
};

type Tipo = Receta["tipo"];

export function contiene(r: Receta): Set<Evitable> {
  return new Set(r.ingredientes.flatMap((i) => ingrediente(i.id).contiene));
}

export function recetasPermitidas(tipo: Tipo, evitar: readonly Evitable[]): Receta[] {
  return recetas.filter((r) => {
    if (r.tipo !== tipo) return false;
    const tiene = contiene(r);
    return !evitar.some((e) => tiene.has(e));
  });
}

export function platosDe(plan: Plan): string[] {
  return plan.dias.flatMap((d) => (d.sopa ? [d.sopa, d.segundo] : [d.segundo]));
}

/** Paquetes completos necesarios; la tolerancia evita que un error de decimales sume uno. */
function paquetesPara(necesario: number, porPaquete: number): number {
  return Math.ceil(necesario / porPaquete - 1e-6);
}

const aCentavos = (usd: number) => Math.round(usd * 100);

export function calcularCompra(ids: readonly string[], prefs: Pick<Preferencias, "personas" | "basicosEnCasa">): Compra {
  const lineas = [...sumarIngredientes(ids, prefs.personas)].map(([id, necesario]): LineaCompra => {
    const p = precio(id);
    const paquetes = paquetesPara(necesario, p.cantidad);
    return {
      ingrediente: ingrediente(id),
      precio: p,
      necesario,
      paquetes,
      sobra: Math.max(0, paquetes * p.cantidad - necesario),
      centavos: paquetes * aCentavos(p.precioUsd),
    };
  });
  lineas.sort((a, b) => a.ingrediente.nombre.localeCompare(b.ingrediente.nombre, "es"));

  const enCasa = lineas.filter((l) => prefs.basicosEnCasa && l.ingrediente.basico);
  const comprar = lineas.filter((l) => !enCasa.includes(l));
  const suma = (xs: LineaCompra[]) => xs.reduce((t, l) => t + l.centavos, 0);
  const centavosFrescos = suma(comprar.filter((l) => l.ingrediente.fresco));
  const centavosTotal = suma(comprar);
  return {
    secciones: SECCIONES.map((seccion) => ({
      seccion,
      lineas: comprar.filter((l) => l.ingrediente.seccion === seccion),
    })).filter((s) => s.lineas.length > 0),
    enCasa,
    centavosFrescos,
    centavosOtros: centavosTotal - centavosFrescos,
    centavosTotal,
  };
}

function sumarIngredientes(ids: readonly string[], personas: number): Map<string, number> {
  const total = new Map<string, number>();
  for (const id of ids) {
    const r = receta(id);
    for (const i of r.ingredientes) {
      total.set(i.id, (total.get(i.id) ?? 0) + (i.cantidad * personas) / r.porciones);
    }
  }
  return total;
}

/** Igual que calcularCompra().centavosTotal, sin armar la lista: se llama miles de veces. */
function centavosDe(ids: readonly string[], prefs: Preferencias): number {
  let total = 0;
  for (const [id, necesario] of sumarIngredientes(ids, prefs.personas)) {
    if (prefs.basicosEnCasa && ingrediente(id).basico) continue;
    const p = precio(id);
    total += paquetesPara(necesario, p.cantidad) * aCentavos(p.precioUsd);
  }
  return total;
}

/** Parte proporcional de los paquetes que usa un plato. */
export function centavosPlato(r: Receta, prefs: Pick<Preferencias, "personas" | "basicosEnCasa">): number {
  const total = r.ingredientes.reduce((t, i) => {
    if (prefs.basicosEnCasa && ingrediente(i.id).basico) return t;
    const p = precio(i.id);
    return t + ((i.cantidad * prefs.personas) / r.porciones / p.cantidad) * p.precioUsd * 100;
  }, 0);
  return Math.round(total);
}

export function caloriasPorPorcion(r: Receta): number {
  const total = r.ingredientes.reduce((t, i) => {
    const { kcal, unidadBase } = ingrediente(i.id);
    return t + (unidadBase === "g" || unidadBase === "ml" ? (i.cantidad / 100) * kcal : i.cantidad * kcal);
  }, 0);
  return Math.round(total / r.porciones / 10) * 10;
}

const PROTEINAS: readonly Evitable[] = ["cerdo", "res", "pollo", "pescado", "mariscos"];

/** Más alto es mejor: región preferida y variedad de carnes. */
function puntaje(dias: readonly Dia[], prefs: Preferencias, azar: Map<string, number>): number {
  let puntos = 0;
  const veces = new Map<Evitable, number>();
  const usados = new Set<string>();
  for (const dia of dias) {
    const delDia = new Set<Evitable>();
    for (const id of dia.sopa ? [dia.sopa, dia.segundo] : [dia.segundo]) {
      const r = receta(id);
      if (usados.has(id)) puntos -= 50;
      usados.add(id);
      puntos += azar.get(id) ?? 0;
      if (prefs.region !== "todas") puntos += r.region === prefs.region ? 4 : r.region === "nacional" ? 1 : 0;
      const tiene = contiene(r);
      for (const p of PROTEINAS) {
        if (!tiene.has(p)) continue;
        if (delDia.has(p)) puntos -= 2;
        delDia.add(p);
        const n = (veces.get(p) ?? 0) + 1;
        veces.set(p, n);
        if (n > 2) puntos -= 2;
      }
    }
  }
  return puntos;
}

type Valor = { centavos: number; puntos: number };

/** Ahorrar esto vale un punto: con platos igual de buenos, gana el menú más barato. */
const CENTAVOS_POR_PUNTO = 400;

const nota = (v: Valor) => v.puntos - v.centavos / CENTAVOS_POR_PUNTO;

/** Entre dos menús gana el que entra en el presupuesto; si ninguno entra, el más barato. */
function esMejor(a: Valor, b: Valor, limite: number): boolean {
  const entraA = a.centavos <= limite;
  const entraB = b.centavos <= limite;
  if (entraA !== entraB) return entraA;
  if (entraA) return nota(a) > nota(b) + 1e-9;
  return a.centavos < b.centavos;
}

/** Puntos de partida distintos; con pocos, la búsqueda se queda en menús caros. */
const INTENTOS = 24;

export type ErrorMenu = { ok: false; falta: Tipo };
export type ResultadoMenu = { ok: true; plan: Plan } | ErrorMenu;

export function armarMenu(prefs: Preferencias, aleatorio: () => number = Math.random): ResultadoMenu {
  const segundos = recetasPermitidas("segundo", prefs.evitar);
  const sopas = prefs.conSopa ? recetasPermitidas("sopa", prefs.evitar) : [];
  if (segundos.length === 0) return { ok: false, falta: "segundo" };
  if (prefs.conSopa && sopas.length === 0) return { ok: false, falta: "sopa" };

  const limite = aCentavos(prefs.presupuesto);
  let mejor: { dias: Dia[]; valor: Valor } | null = null;

  const azar = new Map([...segundos, ...sopas].map((r) => [r.id, aleatorio() * 3]));
  const valorar = (dias: Dia[]): Valor => ({
    centavos: centavosDe(platosDe({ dias, descartados: [] }), prefs),
    puntos: puntaje(dias, prefs, azar),
  });

  for (let intento = 0; intento < INTENTOS; intento++) {
    const s2 = mezclar(segundos, aleatorio);
    const s1 = mezclar(sopas, aleatorio);
    let dias: Dia[] = Array.from({ length: prefs.dias }, (_, i) => ({
      sopa: s1.length ? s1[i % s1.length]!.id : null,
      segundo: s2[i % s2.length]!.id,
    }));
    let valor = valorar(dias);

    // Mejora un plato a la vez hasta que ningún cambio ayude.
    for (let mejoro = true; mejoro; ) {
      mejoro = false;
      for (let d = 0; d < dias.length; d++) {
        for (const tipo of ["sopa", "segundo"] as const) {
          const opciones = tipo === "sopa" ? sopas : segundos;
          const usados = new Set(dias.map((x) => x[tipo]));
          for (const opcion of opciones) {
            if (usados.has(opcion.id)) continue;
            const prueba = dias.with(d, { ...dias[d]!, [tipo]: opcion.id });
            const v = valorar(prueba);
            if (esMejor(v, valor, limite)) {
              dias = prueba;
              valor = v;
              mejoro = true;
            }
          }
        }
      }
    }
    if (!mejor || esMejor(valor, mejor.valor, limite)) mejor = { dias, valor };
  }
  return { ok: true, plan: { dias: mejor!.dias, descartados: [] } };
}

/** Cambia un plato por otro que no esté en la semana. Devuelve null si no hay alternativas. */
export function cambiarPlato(
  plan: Plan,
  indice: number,
  tipo: Tipo,
  prefs: Preferencias,
  aleatorio: () => number = Math.random,
): Plan | null {
  const actual = plan.dias[indice]?.[tipo];
  if (!actual) return null;
  const enMenu = new Set(platosDe(plan));
  const posibles = recetasPermitidas(tipo, prefs.evitar).filter((r) => !enMenu.has(r.id));
  if (posibles.length === 0) return null;

  let descartados = [...plan.descartados, actual];
  let nuevos = posibles.filter((r) => !descartados.includes(r.id));
  if (nuevos.length === 0) {
    nuevos = posibles;
    descartados = [actual];
  }

  const limite = aCentavos(prefs.presupuesto);
  const azar = new Map(nuevos.map((r) => [r.id, aleatorio() * 3]));
  const opciones = nuevos.map((r) => {
    const dias = plan.dias.with(indice, { ...plan.dias[indice]!, [tipo]: r.id });
    return {
      dias,
      valor: { centavos: centavosDe(platosDe({ dias, descartados }), prefs), puntos: puntaje(dias, prefs, azar) },
    };
  });
  const elegida = opciones.reduce((a, b) => (esMejor(b.valor, a.valor, limite) ? b : a));
  return { dias: elegida.dias, descartados };
}

function mezclar<T>(lista: readonly T[], aleatorio: () => number): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
  }
  return copia;
}
