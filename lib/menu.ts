import {
  type Ingrediente,
  type PrecioUtil,
  type Receta,
  type Seccion,
  SECCIONES,
  TIPOS,
  type Tipo,
  ingrediente,
  precio,
  receta,
  recetas,
} from "@/lib/datos";
import {
  CARNES, type Preferencias, contiene, filtroQueMasLimita, motivos, recetasPermitidas, tiposDe,
} from "@/lib/filtros";

export type Dia = Record<Tipo, string | null>;

/** Posición de un plato en la semana: "0:sopa" es la sopa del primer día. */
export type Lugar = `${number}:${Tipo}`;
export const lugar = (dia: number, tipo: Tipo): Lugar => `${dia}:${tipo}`;

/** Cantidad que hay en casa por ingrediente, en su unidad base. */
export type Despensa = Record<string, number>;

export type Plan = {
  dias: Dia[];
  /** Platos que la persona ya cambió, para ofrecerlos al final. */
  descartados: string[];
  /** Platos que se conservan al armar otro menú. */
  fijados: Lugar[];
  /** Recetas que estaban en el menú y dejaron de cumplir las preferencias; se muestran como aviso. */
  soltados: string[];
  /** Platos ya cocinados, con lo que cada uno restó de la despensa. */
  cocinados: Record<Lugar, Despensa>;
  /** El menú salió completo de la búsqueda y nadie lo tocó: solo así se puede decir que es el más barato encontrado. */
  buscado: boolean;
};

export const platoEn = (plan: Plan, l: Lugar): string | null => {
  const [dia, tipo] = l.split(":") as [string, Tipo];
  return plan.dias[Number(dia)]?.[tipo] ?? null;
};

/** Todos los platos de la semana con su lugar, en orden. */
export function lugaresDe(plan: Pick<Plan, "dias">): { lugar: Lugar; dia: number; tipo: Tipo; id: string }[] {
  return plan.dias.flatMap((d, dia) =>
    TIPOS.flatMap((tipo) => {
      const id = d[tipo];
      return id ? [{ lugar: lugar(dia, tipo), dia, tipo, id }] : [];
    }),
  );
}

export type LineaCompra = {
  ingrediente: Ingrediente;
  precio: PrecioUtil;
  necesario: number;
  /** Parte de `necesario` que ya hay en casa. */
  deDespensa: number;
  /** Lo que queda del paquete después de cocinar todo. */
  sobra: number;
  paquetes: number;
  centavos: number;
  /** Parte de `centavos` que corresponde a lo que usan los platos. */
  centavosUsados: number;
  /** Valor de lo que se toma de la despensa; no se paga. */
  centavosDespensa: number;
};

export type Compra = {
  secciones: { seccion: Seccion; lineas: LineaCompra[] }[];
  /** Básicos que la persona dice tener; no suman al total. */
  enCasa: LineaCompra[];
  /** Productos que la despensa cubre por completo; no suman al total. */
  yaTengo: LineaCompra[];
  centavosDespensa: number;
  /** Lo que usan los platos, sin contar lo que sale de la despensa. */
  centavosUsados: number;
  /** Lo que se paga de más por comprar paquetes completos: total − usados. */
  centavosSobrantes: number;
  centavosFrescos: number;
  centavosOtros: number;
  centavosTotal: number;
};

export const platosDe = (plan: Plan): string[] => idsDe(plan.dias);

function idsDe(dias: readonly Dia[]): string[] {
  return dias.flatMap((d) => TIPOS.flatMap((t) => d[t] ?? []));
}

/** Paquetes completos necesarios; la tolerancia evita que un error de decimales sume uno. */
function paquetesPara(necesario: number, porPaquete: number): number {
  return Math.ceil(necesario / porPaquete - 1e-6);
}

const aCentavos = (usd: number) => Math.round(usd * 100);

type PrefsCosto = Pick<Preferencias, "personas" | "basicosEnCasa">;

export function calcularCompra(ids: readonly string[], prefs: PrefsCosto, despensa: Despensa = {}): Compra {
  // Se suman los centavos ya redondeados de cada plato, para que cuadren con sus tickets.
  const usados = new Map<string, number>();
  for (const id of ids) {
    const costo = costoPlato(receta(id), prefs);
    for (const l of costo.lineas) usados.set(l.ingrediente.id, (usados.get(l.ingrediente.id) ?? 0) + l.centavos);
  }
  const lineas = [...sumarIngredientes(ids, prefs.personas)].map(([id, necesario]): LineaCompra => {
    const p = precio(id);
    // Primero se descuenta lo que hay en casa y después se redondea a paquetes.
    const deDespensa = Math.min(necesario, despensa[id] ?? 0);
    const paquetes = paquetesPara(necesario - deDespensa, p.cantidad);
    const centavos = paquetes * aCentavos(p.precioUsd);
    const usado = usados.get(id) ?? 0;
    const centavosDespensa = paquetes === 0 ? usado : Math.round((usado * deDespensa) / necesario);
    return {
      ingrediente: ingrediente(id),
      precio: p,
      necesario,
      deDespensa,
      sobra: Math.max(0, paquetes * p.cantidad - (necesario - deDespensa)),
      paquetes,
      centavos,
      centavosUsados: Math.min(centavos, usado - centavosDespensa),
      centavosDespensa,
    };
  });
  lineas.sort((a, b) => a.ingrediente.nombre.localeCompare(b.ingrediente.nombre, "es"));

  const enCasa = lineas.filter((l) => prefs.basicosEnCasa && l.ingrediente.basico);
  const yaTengo = lineas.filter((l) => !enCasa.includes(l) && l.paquetes === 0);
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
    centavosDespensa: [...comprar, ...yaTengo].reduce((t, l) => t + l.centavosDespensa, 0),
    centavosUsados,
    centavosSobrantes: centavosTotal - centavosUsados,
    centavosFrescos,
    centavosOtros: centavosTotal - centavosFrescos,
    centavosTotal,
  };
}

/**
 * Lo que había en casa para toda la semana: lo de ahora más lo que ya usaron los platos cocinados.
 * Así, marcar un plato como cocinado no cambia la lista de compras.
 */
export function despensaDeLaSemana(despensa: Despensa, plan: Pick<Plan, "cocinados">): Despensa {
  const total = { ...despensa };
  for (const usado of Object.values(plan.cocinados)) {
    for (const [id, n] of Object.entries(usado)) total[id] = (total[id] ?? 0) + n;
  }
  return total;
}

/** Compra de toda la semana. */
export function compraDe(plan: Plan, prefs: PrefsCosto, despensa: Despensa): Compra {
  return calcularCompra(platosDe(plan), prefs, despensaDeLaSemana(despensa, plan));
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

const USADOS = [...new Set(recetas.flatMap((r) => r.ingredientes.map((i) => i.id)))];
const POSICION = new Map(USADOS.map((id, n) => [id, n]));

/** Ingredientes de cada receta como [posición, cantidad por persona], para sumar sin buscar por texto. */
const PARTES = new Map(
  recetas.map((r) => [r.id, r.ingredientes.map((i) => [POSICION.get(i.id)!, i.cantidad / r.porciones] as const)]),
);

/**
 * Prepara una función que da el mismo total que calcularCompra() sin armar la lista. Armar un menú la llama
 * miles de veces, así que los precios y la despensa se leen una sola vez.
 */
function crearTotales(prefs: PrefsCosto, despensa: Despensa) {
  const productos = USADOS.map((id) => {
    const { basico, fresco } = ingrediente(id);
    const p = precio(id);
    return { gratis: prefs.basicosEnCasa && basico, fresco, hay: despensa[id] ?? 0, cantidad: p.cantidad, centavos: aCentavos(p.precioUsd) };
  });
  const suma = new Float64Array(USADOS.length);
  return (ids: readonly string[]) => {
    suma.fill(0);
    for (const id of ids) for (const [n, cantidad] of PARTES.get(id)!) suma[n]! += cantidad * prefs.personas;
    let centavos = 0;
    let sobranteFresco = 0;
    for (let n = 0; n < suma.length; n++) {
      const p = productos[n]!;
      if (suma[n] === 0 || p.gratis) continue;
      const necesario = Math.max(0, suma[n]! - p.hay);
      const paquetes = paquetesPara(necesario, p.cantidad);
      centavos += paquetes * p.centavos;
      if (p.fresco) sobranteFresco += Math.max(0, paquetes - necesario / p.cantidad) * p.centavos;
    }
    return { centavos, sobranteFresco };
  };
}

/** Valor de los frescos que se compran y ningún plato usa: es lo que más fácil se daña. */
export function sobranteFresco(ids: readonly string[], prefs: PrefsCosto): number {
  return crearTotales(prefs, {})(ids).sobranteFresco;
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

export type Nutricion = { kcal: number; proteina: number; carbohidratos: number; grasa: number };

/** Aproximado: suma los ingredientes crudos, sin pérdidas al cocinar y con todo el aceite de freír. */
export function nutricionPorPorcion(r: Receta): Nutricion {
  const total: Nutricion = { kcal: 0, proteina: 0, carbohidratos: 0, grasa: 0 };
  for (const { id, cantidad } of r.ingredientes) {
    const n = ingrediente(id).nutricion;
    if (!n) throw new Error(`Ingrediente sin valores nutricionales: ${id}`);
    const cientos = (cantidad * n.gramos * n.comestible) / 100 / r.porciones;
    total.kcal += n.kcal * cientos;
    total.proteina += n.proteina * cientos;
    total.carbohidratos += n.carbohidratos * cientos;
    total.grasa += n.grasa * cientos;
  }
  return {
    kcal: Math.round(total.kcal / 10) * 10,
    proteina: Math.round(total.proteina),
    carbohidratos: Math.round(total.carbohidratos),
    grasa: Math.round(total.grasa),
  };
}

const calorias = new Map(recetas.map((r) => [r.id, nutricionPorPorcion(r).kcal]));

export const caloriasPorPorcion = (r: Receta): number => calorias.get(r.id)!;

/** Carnes de cada receta como posiciones en CARNES. */
const CARNES_DE = new Map(recetas.map((r) => [r.id, CARNES.flatMap((c, n) => (contiene(r).has(c) ? [n] : []))]));

/** Más alto es mejor: región preferida y variedad de carnes. Se llama miles de veces, por eso no crea objetos por plato. */
function puntaje(dias: readonly Dia[], prefs: Preferencias, azar: Map<string, number>): number {
  let puntos = 0;
  const veces = CARNES.map(() => 0);
  const usados: string[] = [];
  for (const dia of dias) {
    let delDia = 0;
    for (const tipo of TIPOS) {
      const id = dia[tipo];
      if (!id) continue;
      if (usados.includes(id)) puntos -= 50;
      usados.push(id);
      puntos += azar.get(id) ?? 0;
      if (prefs.region !== "todas") {
        const { region } = receta(id);
        puntos += region === prefs.region ? 4 : region === "nacional" ? 1 : 0;
      }
      for (const c of CARNES_DE.get(id)!) {
        if (delDia & (1 << c)) puntos -= 2;
        delDia |= 1 << c;
        if (++veces[c]! > 2) puntos -= 2;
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

export type ErrorMenu = { ok: false; falta: Tipo; limita: string | null };
export type ResultadoMenu = { ok: true; plan: Plan } | ErrorMenu;

type OpcionesMenu = {
  /** Menú actual: se conservan los platos fijados y cocinados, y se procura cambiar los demás. */
  previo?: Plan | null;
  /** "todo" cambia solo lo que ya no cumple las preferencias. */
  conservar?: "fijados" | "todo";
  despensa?: Despensa;
  favoritos?: readonly string[];
  /** Platos de otra semana cercana, que se procura no repetir. */
  recientes?: readonly string[];
  /** Puntos que se ceden para desperdiciar menos frescos. Se cambia solo para medir su efecto. */
  margen?: number;
};

/** Menús a esta distancia del mejor se consideran igual de buenos. Medición en agent/especificaciones.md. */
const MARGEN_PARECIDO = 2;

/** Lo que pierde un plato por estar ya en el menú anterior, para que "otro menú" sea distinto. */
const PUNTOS_POR_REPETIR = 4;

/** Menos que PUNTOS_POR_REPETIR: un favorito aparece más, pero no todas las semanas. */
const PUNTOS_FAVORITO = 1.5;

export function armarMenu(
  prefs: Preferencias,
  aleatorio: () => number = Math.random,
  { previo, conservar = "fijados", despensa = {}, favoritos = [], recientes = [], margen = MARGEN_PARECIDO }: OpcionesMenu = {},
): ResultadoMenu {
  const tipos = tiposDe(prefs);
  const opciones = { sopa: [], segundo: [], merienda: [] } as Record<Tipo, Receta[]>;
  for (const tipo of tipos) {
    opciones[tipo] = recetasPermitidas(tipo, prefs);
    if (opciones[tipo].length > 0) continue;
    return { ok: false, falta: tipo, limita: filtroQueMasLimita(tipo, prefs)?.nombre ?? null };
  }

  const { fijos, fijados, cocinados, soltados } = revisarPrevio(previo, prefs, conservar);
  const idsFijos = new Set(fijos.values());
  const anteriores = new Set([...(previo ? platosDe(previo) : []), ...recientes].filter((id) => !idsFijos.has(id)));
  const enCasa = despensaDeLaSemana(despensa, { cocinados });

  const limite = aCentavos(prefs.presupuesto);
  const finalistas: Menu[] = [];
  const azar = new Map(
    tipos
      .flatMap((t) => opciones[t])
      .map((r) => [
        r.id,
        aleatorio() * 3 +
          (favoritos.includes(r.id) ? PUNTOS_FAVORITO : 0) -
          (anteriores.has(r.id) ? PUNTOS_POR_REPETIR : 0),
      ]),
  );
  const totales = crearTotales(prefs, enCasa);
  const valorar = (dias: Dia[]): Valor => ({
    ...totales(idsDe(dias)),
    puntos: puntaje(dias, prefs, azar),
  });

  for (let intento = 0; intento < INTENTOS; intento++) {
    let dias: Dia[] = Array.from({ length: prefs.dias }, () => ({ sopa: null, segundo: null, merienda: null }));
    for (const tipo of tipos) {
      // Los fijados van al final: solo se repiten si no alcanza con los demás.
      const orden = mezclar(opciones[tipo], aleatorio).map((r) => r.id);
      const cola = [...orden.filter((id) => !idsFijos.has(id)), ...orden.filter((id) => idsFijos.has(id))];
      let n = 0;
      dias = dias.map((d, i) => ({ ...d, [tipo]: fijos.get(lugar(i, tipo)) ?? cola[n++ % cola.length]! }));
    }
    let valor = valorar(dias);

    // Mejora un plato a la vez hasta que ningún cambio ayude.
    for (let mejoro = true; mejoro; ) {
      mejoro = false;
      for (let d = 0; d < dias.length; d++) {
        for (const tipo of tipos) {
          if (fijos.has(lugar(d, tipo))) continue;
          const usados = new Set(dias.map((x) => x[tipo]));
          for (const opcion of opciones[tipo]) {
            if (usados.has(opcion.id)) continue;
            const prueba = dias.with(d, { ...dias[d]!, [tipo]: opcion.id });
            const v = valorar(prueba);
            if (esMejor(v, valor, limite)) {
              usados.delete(dias[d]![tipo]);
              usados.add(opcion.id);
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
  return { ok: true, plan: { dias, descartados: [], fijados, soltados, cocinados, buscado: conservar === "fijados" } };
}

type Menu = { dias: Dia[]; valor: Valor };

const proteinasDistintas = (dias: readonly Dia[]) =>
  new Set(idsDe(dias).flatMap((id) => [...contiene(receta(id))].filter((e) => CARNES.includes(e)))).size;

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

/**
 * Decide qué platos del menú anterior se quedan. La comida que se evita manda siempre; el tiempo y el
 * equipo no sueltan lo que la persona fijó o ya cocinó.
 */
function revisarPrevio(previo: Plan | null | undefined, prefs: Preferencias, conservar: "fijados" | "todo") {
  const fijos = new Map<Lugar, string>();
  const fijados: Lugar[] = [];
  const cocinados: Plan["cocinados"] = {};
  const soltados: string[] = [];
  const tipos = tiposDe(prefs);
  for (const { lugar: l, dia, tipo, id } of previo ? lugaresDe(previo) : []) {
    const fijado = previo!.fijados.includes(l);
    const cocinado = previo!.cocinados[l];
    if (!fijado && !cocinado && conservar === "fijados") continue;
    const m = motivos(receta(id), prefs);
    const cabe = dia < prefs.dias && tipos.includes(tipo);
    const cumple = m.comida.length === 0 && (fijado || cocinado || m.cocina.length === 0);
    if (cabe && cumple) {
      fijos.set(l, id);
      if (fijado) fijados.push(l);
      if (cocinado) cocinados[l] = cocinado;
    } else if (fijado || cocinado || (cabe && !cumple)) {
      soltados.push(id);
    }
  }
  return { fijos, fijados, cocinados, soltados };
}

export type Alternativa = {
  receta: Receta;
  centavosTotal: number;
  /** Cuánto sube (positivo) o baja la compra de la semana. */
  diferencia: number;
};

/** Platos por los que se puede cambiar uno: primero los que mejor quedan, al final los ya descartados. */
export function alternativas(
  plan: Plan,
  dia: number,
  tipo: Tipo,
  prefs: Preferencias,
  despensa: Despensa = {},
  favoritos: readonly string[] = [],
): Alternativa[] {
  const enMenu = new Set(platosDe(plan));
  const enCasa = despensaDeLaSemana(despensa, plan);
  const limite = aCentavos(prefs.presupuesto);
  const puntosFavoritos = new Map(favoritos.map((id) => [id, PUNTOS_FAVORITO]));
  const totales = crearTotales(prefs, enCasa);
  const ahora = totales(platosDe(plan)).centavos;
  return recetasPermitidas(tipo, prefs)
    .filter((r) => !enMenu.has(r.id))
    .map((r) => {
      const dias = plan.dias.with(dia, { ...plan.dias[dia]!, [tipo]: r.id });
      const valor = { ...totales(idsDe(dias)), puntos: puntaje(dias, prefs, puntosFavoritos) };
      return { receta: r, valor, descartado: plan.descartados.includes(r.id) };
    })
    .sort((a, b) => {
      if (a.descartado !== b.descartado) return a.descartado ? 1 : -1;
      return esMejor(a.valor, b.valor, limite) ? -1 : esMejor(b.valor, a.valor, limite) ? 1 : 0;
    })
    .map(({ receta: r, valor }) => ({
      receta: r,
      centavosTotal: valor.centavos,
      diferencia: valor.centavos - ahora,
    }));
}

function mezclar<T>(lista: readonly T[], aleatorio: () => number): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
  }
  return copia;
}
