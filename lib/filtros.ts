import {
  EQUIPOS, type Equipo, type Evitable, type Receta, type Region, type Tipo, ingrediente, recetas,
} from "@/lib/datos";
import { NOMBRE_EQUIPO, NOMBRE_EVITABLE } from "@/lib/formato";

export type Preferencias = {
  personas: number;
  presupuesto: number;
  dias: 5 | 7;
  comidas: "almuerzo" | "merienda" | "ambos";
  conSopa: boolean;
  region: Region | "todas";
  evitar: Evitable[];
  /** Ingredientes que no gustan. Excluyen igual que `evitar`. */
  sinIngredientes: string[];
  dieta: "todas" | "vegetariana";
  /** Tiempo máximo por plato, en minutos. */
  minutosMax: number | null;
  /** Lo que hay en la cocina. */
  equipo: Equipo[];
  /** Dónde se come el almuerzo. */
  llevar: "casa" | "microondas" | "frio";
  basicosEnCasa: boolean;
};

export const PREFERENCIAS_INICIALES: Preferencias = {
  personas: 4,
  presupuesto: 65,
  dias: 5,
  comidas: "almuerzo",
  conSopa: true,
  region: "todas",
  evitar: [],
  sinIngredientes: [],
  dieta: "todas",
  minutosMax: null,
  equipo: [...EQUIPOS],
  llevar: "casa",
  basicosEnCasa: true,
};

export const CARNES: readonly Evitable[] = ["cerdo", "res", "pollo", "pescado", "mariscos"];

const contenidos = new Map(
  recetas.map((r) => [r.id, new Set(r.ingredientes.flatMap((i) => ingrediente(i.id).contiene))]),
);

export const contiene = (r: Receta): Set<Evitable> => contenidos.get(r.id)!;

/** Platos que lleva cada día. En frío no hay sopa: ninguna se come así. */
export function tiposDe(prefs: Pick<Preferencias, "comidas" | "conSopa" | "llevar">): Tipo[] {
  const tipos: Tipo[] = [];
  if (prefs.comidas !== "merienda") {
    if (prefs.conSopa && prefs.llevar !== "frio") tipos.push("sopa");
    tipos.push("segundo");
  }
  if (prefs.comidas !== "almuerzo") tipos.push("merienda");
  return tipos;
}

type Filtro = {
  /** Se usa en "Lo que más limita es…". */
  nombre: string;
  /** Los de comida mandan siempre, incluso sobre platos fijados o puestos a mano. */
  deComida: boolean;
  /** Razón por la que la receta no pasa, o null si pasa. */
  motivo: (r: Receta) => string | null;
};

function filtrosDe(prefs: Preferencias): Filtro[] {
  const filtros: Filtro[] = prefs.evitar.map((e) => ({
    nombre: `evitar ${NOMBRE_EVITABLE[e].toLowerCase()}`,
    deComida: true,
    motivo: (r) => (contiene(r).has(e) ? `lleva ${NOMBRE_EVITABLE[e].toLowerCase()}` : null),
  }));
  if (prefs.dieta === "vegetariana") {
    filtros.push({
      nombre: "la dieta vegetariana",
      deComida: true,
      motivo: (r) => (CARNES.some((c) => contiene(r).has(c)) ? "no es vegetariana" : null),
    });
  }
  for (const id of prefs.sinIngredientes) {
    const nombre = ingrediente(id).nombre.toLowerCase();
    filtros.push({
      nombre: `quitar ${nombre}`,
      deComida: true,
      motivo: (r) => (r.ingredientes.some((i) => i.id === id) ? `lleva ${nombre}` : null),
    });
  }
  const { minutosMax } = prefs;
  if (minutosMax !== null) {
    filtros.push({
      nombre: `el máximo de ${minutosMax} minutos`,
      deComida: false,
      motivo: (r) => (r.minutos > minutosMax ? `toma ${r.minutos} minutos` : null),
    });
  }
  for (const e of EQUIPOS) {
    if (prefs.equipo.includes(e)) continue;
    filtros.push({
      nombre: `no tener ${NOMBRE_EQUIPO[e].toLowerCase()}`,
      deComida: false,
      motivo: (r) => (r.equipo.includes(e) ? `necesita ${NOMBRE_EQUIPO[e].toLowerCase()}` : null),
    });
  }
  if (prefs.llevar !== "casa") {
    filtros.push({
      nombre: prefs.llevar === "frio" ? "llevar el almuerzo sin microondas" : "llevar el almuerzo",
      deComida: false,
      motivo: (r) => {
        if (r.tipo === "merienda" || r.llevar === "frio") return null;
        if (r.llevar === "no") return "no aguanta bien en vianda";
        return prefs.llevar === "frio" ? "hay que calentarlo" : null;
      },
    });
  }
  return filtros;
}

export type Motivos = { comida: string[]; cocina: string[] };

/** Por qué una receta no va con las preferencias. Vacío si va. */
export function motivos(r: Receta, prefs: Preferencias): Motivos {
  const fallas = filtrosDe(prefs).flatMap((f) => {
    const texto = f.motivo(r);
    return texto ? [{ texto, deComida: f.deComida }] : [];
  });
  return {
    comida: fallas.filter((f) => f.deComida).map((f) => f.texto),
    cocina: fallas.filter((f) => !f.deComida).map((f) => f.texto),
  };
}

export function recetasPermitidas(tipo: Tipo, prefs: Preferencias): Receta[] {
  const filtros = filtrosDe(prefs);
  return recetas.filter((r) => r.tipo === tipo && filtros.every((f) => f.motivo(r) === null));
}

/** El filtro que, al quitarlo, abriría más platos. Null si ninguno ayuda por sí solo. */
export function filtroQueMasLimita(tipo: Tipo, prefs: Preferencias): { nombre: string; gana: number } | null {
  const filtros = filtrosDe(prefs);
  const deTipo = recetas.filter((r) => r.tipo === tipo);
  const ganan = filtros.map((f) => ({
    nombre: f.nombre,
    gana: deTipo.filter((r) => f.motivo(r) !== null && filtros.every((g) => g === f || g.motivo(r) === null)).length,
  }));
  const mayor = ganan.reduce((a, b) => (b.gana > a.gana ? b : a), { nombre: "", gana: 0 });
  return mayor.gana > 0 ? mayor : null;
}

export const PRINCIPALES = ["pollo", "res", "cerdo", "pescado", "mariscos", "granos", "huevo", "verduras"] as const;
export type Principal = (typeof PRINCIPALES)[number];

const GRANOS = ["lenteja", "garbanzo", "chochos", "haba", "quinua"];

/** La carne que más pesa; si no lleva, granos, huevo o verduras. */
export function principal(r: Receta): Principal {
  const carnes = r.ingredientes
    .flatMap((i) => {
      const { contiene, unidadBase } = ingrediente(i.id);
      const carne = CARNES.find((c) => contiene.includes(c));
      return carne ? [{ carne, peso: unidadBase === "unidad" ? i.cantidad * 150 : i.cantidad }] : [];
    })
    .sort((a, b) => b.peso - a.peso);
  if (carnes[0]) return carnes[0].carne as Principal;
  if (r.ingredientes.some((i) => GRANOS.includes(i.id) || i.id.startsWith("frejol"))) return "granos";
  return contiene(r).has("huevo") ? "huevo" : "verduras";
}

export const sinTildes = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Todas las palabras deben estar en el nombre o en algún ingrediente. */
export function coincide(r: Receta, texto: string): boolean {
  const donde = sinTildes([r.nombre, ...r.ingredientes.map((i) => ingrediente(i.id).nombre)].join(" "));
  return sinTildes(texto).split(/\s+/).filter(Boolean).every((p) => donde.includes(p));
}
