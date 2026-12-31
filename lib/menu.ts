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
/** Posición de un plato en la semana: "0:sopa" es la sopa del primer día. */
export type Lugar = `${number}:${Receta["tipo"]}`;
export const lugar = (dia: number, tipo: Receta["tipo"]): Lugar => `${dia}:${tipo}`;

export type Plan = {
  dias: Dia[];
  /** Platos que la persona ya cambió, para no ofrecerlos otra vez enseguida. */
  descartados: string[];
  /** Platos que se conservan al armar otro menú. */
  fijados: Lugar[];
  /** Recetas que estaban fijadas y dejaron de cumplir las preferencias; se muestran como aviso. */
  soltados: string[];
};

export type LineaCompra = {
  ingrediente: Ingrediente;
  precio: PrecioUtil;
  necesario: number;
  paquetes: number;
  centavos: number;
  /** Parte de `centavos` que corresponde a lo que usan los platos. */
  centavosUsados: number;
};

export type Compra = {
  secciones: { seccion: Seccion; lineas: LineaCompra[] }[];
  /** Básicos que la persona dice tener; no suman al total. */
  enCasa: LineaCompra[];
  /** Productos marcados con "Ya lo tengo"; no suman al total. */
  yaTengo: LineaCompra[];
  centavosUsados: number;
  /** Lo que se paga de más por comprar paquetes completos: total − usados. */
  centavosSobrantes: number;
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

export const platosDe = (plan: Plan): string[] => idsDe(plan.dias);

function idsDe(dias: readonly Dia[]): string[] {
  return dias.flatMap((d) => (d.sopa ? [d.sopa, d.segundo] : [d.segundo]));
}

/** Paquetes completos necesarios; la tolerancia evita que un error de decimales sume uno. */
function paquetesPara(necesario: number, porPaquete: number): number {
  return Math.ceil(necesario / porPaquete - 1e-6);
}

const aCentavos = (usd: number) => Math.round(usd * 100);

type PrefsCosto = Pick<Preferencias, "personas" | "basicosEnCasa">;

export function calcularCompra(ids: readonly string[], prefs: PrefsCosto, tengo: readonly string[] = []): Compra {
  // Se suman los centavos ya redondeados de cada plato, para que cuadren con sus tickets.
  const usados = new Map<string, number>();
  for (const id of ids) {
    const costo = costoPlato(receta(id), prefs);
    for (const l of costo.lineas) usados.set(l.ingrediente.id, (usados.get(l.ingrediente.id) ?? 0) + l.centavos);
  }
  const lineas = [...sumarIngredientes(ids, prefs.personas)].map(([id, necesario]): LineaCompra => {
    const p = precio(id);
    const paquetes = paquetesPara(necesario, p.cantidad);
    const centavos = paquetes * aCentavos(p.precioUsd);
    return {
      ingrediente: ingrediente(id),
      precio: p,
      necesario,
      paquetes,
      centavos,
      centavosUsados: Math.min(centavos, usados.get(id) ?? 0),
    };
  });
  lineas.sort((a, b) => a.ingrediente.nombre.localeCompare(b.ingrediente.nombre, "es"));

  const enCasa = lineas.filter((l) => prefs.basicosEnCasa && l.ingrediente.basico);
  const yaTengo = lineas.filter((l) => !enCasa.includes(l) && tengo.includes(l.ingrediente.id));
  const comprar = lineas.filter((l) => !enCasa.includes(l) && !yaTengo.includes(l));
  const suma = (xs: LineaCompra[]) => xs.reduce((t, l) => t + l.centavos, 0);
  const centavosFrescos = suma(comprar.filter((l) => l.ingrediente.fresco));
  const centavosTotal = suma(comprar);
  const centavosUsados = comprar.reduce((t, l) => t + l.centavosUsados, 0);
  return {
    secciones: SECCIONES.map((seccion) => ({
      seccion,
      lineas: comprar.filter((l) => l.ingrediente.seccion === seccion),
    })).filter((s) => s.lineas.length > 0),
    enCasa,
    yaTengo,
    centavosUsados,
    centavosSobrantes: centavosTotal - centavosUsados,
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

/** Lo mismo que calcularCompra(), sin armar la lista: se llama miles de veces. */
function totales(ids: readonly string[], prefs: PrefsCosto, tengo: readonly string[]) {
  let centavos = 0;
  let sobranteFresco = 0;
  for (const [id, necesario] of sumarIngredientes(ids, prefs.personas)) {
    const { basico, fresco } = ingrediente(id);
    if ((prefs.basicosEnCasa && basico) || tengo.includes(id)) continue;
    const p = precio(id);
    const paquetes = paquetesPara(necesario, p.cantidad);
    centavos += paquetes * aCentavos(p.precioUsd);
    if (fresco) sobranteFresco += Math.max(0, paquetes - necesario / p.cantidad) * p.precioUsd * 100;
  }
  return { centavos, sobranteFresco };
}

/** Valor de los frescos que se compran y ningún plato usa: es lo que más fácil se daña. */
export function sobranteFresco(ids: readonly string[], prefs: PrefsCosto): number {
  return totales(ids, prefs, []).sobranteFresco;
}

export type LineaPlato = { ingrediente: Ingrediente; precio: PrecioUtil; cantidad: number; centavos: number };
export type CostoPlato = {
  /** De mayor a menor costo. */
  lineas: LineaPlato[];
  /** Básicos que la persona dice tener; no suman. */
  enCasa: LineaPlato[];
  centavos: number;
};

/** Ticket de un plato: la parte proporcional de los paquetes que usa. */
export function costoPlato(r: Receta, prefs: PrefsCosto): CostoPlato {
  const todas = r.ingredientes.map((i): LineaPlato => {
    const p = precio(i.id);
    const cantidad = (i.cantidad * prefs.personas) / r.porciones;
    return {
      ingrediente: ingrediente(i.id),
      precio: p,
      cantidad,
      centavos: Math.round((cantidad / p.cantidad) * p.precioUsd * 100),
    };
  });
  const enCasa = todas.filter((l) => prefs.basicosEnCasa && l.ingrediente.basico);
  const lineas = todas.filter((l) => !enCasa.includes(l)).sort((a, b) => b.centavos - a.centavos);
  return { lineas, enCasa, centavos: lineas.reduce((t, l) => t + l.centavos, 0) };
}

export const centavosPlato = (r: Receta, prefs: PrefsCosto): number => costoPlato(r, prefs).centavos;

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

type Valor = { centavos: number; sobranteFresco: number; puntos: number };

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

type OpcionesMenu = {
  /** Menú actual: se conservan sus platos fijados y se procura cambiar los demás. */
  previo?: Plan | null;
  /** Puntos que se ceden para desperdiciar menos frescos. Se cambia solo para medir su efecto. */
  margen?: number;
};

/** Menús a esta distancia del mejor se consideran igual de buenos. Medición en agent/especificaciones.md. */
const MARGEN_PARECIDO = 2;

/** Lo que pierde un plato por estar ya en el menú anterior, para que "otro menú" sea distinto. */
const PUNTOS_POR_REPETIR = 4;

export function armarMenu(
  prefs: Preferencias,
  aleatorio: () => number = Math.random,
  { previo, margen = MARGEN_PARECIDO }: OpcionesMenu = {},
): ResultadoMenu {
  const segundos = recetasPermitidas("segundo", prefs.evitar);
  const sopas = prefs.conSopa ? recetasPermitidas("sopa", prefs.evitar) : [];
  if (segundos.length === 0) return { ok: false, falta: "segundo" };
  if (prefs.conSopa && sopas.length === 0) return { ok: false, falta: "sopa" };

  const { fijos, fijados, soltados } = revisarFijados(previo, prefs, { sopa: sopas, segundo: segundos });
  const idsFijos = new Set(fijos.values());
  const anteriores = new Set(previo ? platosDe(previo).filter((id) => !idsFijos.has(id)) : []);

  const limite = aCentavos(prefs.presupuesto);
  const finalistas: Menu[] = [];

  const azar = new Map(
    [...segundos, ...sopas].map((r) => [r.id, aleatorio() * 3 - (anteriores.has(r.id) ? PUNTOS_POR_REPETIR : 0)]),
  );
  const valorar = (dias: Dia[]): Valor => ({
    ...totales(idsDe(dias), prefs, []),
    puntos: puntaje(dias, prefs, azar),
  });

  for (let intento = 0; intento < INTENTOS; intento++) {
    // Los fijados van al final: solo se repiten si no alcanza con los demás.
    const cola = (opciones: Receta[]) => {
      const orden = mezclar(opciones, aleatorio).map((r) => r.id);
      return [...orden.filter((id) => !idsFijos.has(id)), ...orden.filter((id) => idsFijos.has(id))];
    };
    const s2 = cola(segundos);
    const s1 = cola(sopas);
    let n2 = 0;
    let n1 = 0;
    let dias: Dia[] = Array.from({ length: prefs.dias }, (_, i) => ({
      sopa: s1.length ? (fijos.get(lugar(i, "sopa")) ?? s1[n1++ % s1.length]!) : null,
      segundo: fijos.get(lugar(i, "segundo")) ?? s2[n2++ % s2.length]!,
    }));
    let valor = valorar(dias);

    // Mejora un plato a la vez hasta que ningún cambio ayude.
    for (let mejoro = true; mejoro; ) {
      mejoro = false;
      for (let d = 0; d < dias.length; d++) {
        for (const tipo of ["sopa", "segundo"] as const) {
          if (fijos.has(lugar(d, tipo))) continue;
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
    finalistas.push({ dias, valor });
  }
  const mejor = finalistas.reduce((a, b) => (esMejor(b.valor, a.valor, limite) ? b : a));
  const { dias } = mejor.valor.centavos <= limite ? menosSobrante(finalistas, mejor, limite, margen) : mejor;
  return { ok: true, plan: { dias, descartados: [], fijados, soltados } };
}

type Menu = { dias: Dia[]; valor: Valor };

const proteinasDistintas = (dias: readonly Dia[]) =>
  new Set(idsDe(dias).flatMap((id) => [...contiene(receta(id))].filter((e) => PROTEINAS.includes(e)))).size;

/** Entre menús casi tan buenos como el mejor y con la misma variedad, el que deja menos frescos sin usar. */
function menosSobrante(menus: readonly Menu[], mejor: Menu, limite: number, margen: number): Menu {
  const variedad = proteinasDistintas(mejor.dias);
  return menus
    .filter(
      (m) =>
        m.valor.centavos <= limite &&
        nota(m.valor) >= nota(mejor.valor) - margen &&
        proteinasDistintas(m.dias) >= variedad,
    )
    .reduce((a, b) => (b.valor.sobranteFresco < a.valor.sobranteFresco ? b : a), mejor);
}

/** Separa los fijados que siguen siendo válidos de los que chocan con las preferencias nuevas. */
function revisarFijados(previo: Plan | null | undefined, prefs: Preferencias, permitidas: Record<Tipo, Receta[]>) {
  const fijos = new Map<Lugar, string>();
  const soltados: string[] = [];
  previo?.dias.forEach((dia, i) => {
    for (const tipo of ["sopa", "segundo"] as const) {
      const id = dia[tipo];
      if (!id || !previo.fijados.includes(lugar(i, tipo))) continue;
      if (i < prefs.dias && permitidas[tipo].some((r) => r.id === id)) fijos.set(lugar(i, tipo), id);
      else soltados.push(id);
    }
  });
  return { fijos, fijados: [...fijos.keys()], soltados };
}

/** Cambia un plato por otro que no esté en la semana. Devuelve null si no hay alternativas. */
export function cambiarPlato(
  plan: Plan,
  indice: number,
  tipo: Tipo,
  prefs: Preferencias,
  aleatorio: () => number = Math.random,
  tengo: readonly string[] = [],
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
      valor: { ...totales(idsDe(dias), prefs, tengo), puntos: puntaje(dias, prefs, azar) },
    };
  });
  const elegida = opciones.reduce((a, b) => (esMejor(b.valor, a.valor, limite) ? b : a));
  return { ...plan, dias: elegida.dias, descartados };
}

function mezclar<T>(lista: readonly T[], aleatorio: () => number): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
  }
  return copia;
}
