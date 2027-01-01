"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import { EQUIPOS, EVITABLES, REGIONES, TIPOS, type Tipo, buscarIngrediente, buscarReceta } from "@/lib/datos";
import { PREFERENCIAS_INICIALES } from "@/lib/filtros";
import { hoyEnEcuador } from "@/lib/formato";
import { MAX_PASADAS, type Siguiente, alDia } from "@/lib/semanas";
import { type Lugar, type Plan, calcularCompra, platosDe } from "@/lib/menu";

const CLAVE = "f00d:v1";
/** Si el menú lateral quedó contraído. Va aparte porque app/layout.tsx lo lee antes de mostrar la página. */
export const CLAVE_MENU = "f00d:menu";

export const PRESUPUESTO_MIN = 5;
export const PRESUPUESTO_MAX = 500;

const deTipo = (tipo: Tipo) => z.string().refine((id) => buscarReceta(id)?.tipo === tipo).nullable();
const idReceta = z.string().refine((id) => buscarReceta(id) !== undefined);
const lugarSchema = z.custom<Lugar>(
  (v) => typeof v === "string" && new RegExp(`^[0-6]:(${TIPOS.join("|")})$`).test(v),
);

/** Un ingrediente o receta que ya no existe se ignora; no debe borrar lo demás. */
const listaDe = (existe: (id: string) => boolean) =>
  z.array(z.string()).transform((ids) => [...new Set(ids)].filter(existe));

const despensaSchema = z
  .record(z.string(), z.number())
  .transform((d) =>
    Object.fromEntries(Object.entries(d).filter(([id, n]) => n > 0 && Number.isFinite(n) && buscarIngrediente(id))),
  );

const diaSchema = z.object({
  sopa: deTipo("sopa"),
  segundo: deTipo("segundo"),
  merienda: deTipo("merienda").default(null),
});

const planSchema = z.object({
  dias: z.array(diaSchema).min(1).max(7),
  descartados: z.array(z.string()),
  fijados: z.array(lugarSchema).default([]),
  soltados: z.array(idReceta).default([]),
  cocinados: z.record(z.string(), despensaSchema).default({}),
  buscado: z.boolean().default(false),
});

const pasadaSchema = z.object({
  lunes: z.iso.date(),
  dias: z.array(diaSchema).min(1).max(7),
  personas: z.number().int().min(1),
  centavos: z.number().int().min(0),
});

/** Una semana pasada que ya no se puede leer se omite; las demás se conservan. */
const pasadasSchema = z.array(z.unknown()).transform((xs) =>
  xs.flatMap((x) => {
    const leida = pasadaSchema.safeParse(x);
    return leida.success ? [leida.data] : [];
  }).slice(0, MAX_PASADAS),
);

const INI = PREFERENCIAS_INICIALES;

/**
 * Los campos con `default` se agregaron después de la primera versión: un menú guardado antes debe abrir.
 * Los que además llevan `catch` son secundarios: si se dañan, se pierden ellos y no el menú.
 */
const estadoSchema = z.object({
  prefs: z.object({
    personas: z.number().int().min(1).max(6),
    presupuesto: z.number().min(PRESUPUESTO_MIN).max(PRESUPUESTO_MAX),
    dias: z.union([z.literal(5), z.literal(7)]),
    comidas: z.enum(["almuerzo", "merienda", "ambos"]).default(INI.comidas),
    conSopa: z.boolean(),
    region: z.enum([...REGIONES, "todas"]),
    evitar: z.array(z.enum(EVITABLES)),
    sinIngredientes: listaDe((id) => buscarIngrediente(id) !== undefined).default([]),
    dieta: z.enum(["todas", "vegetariana"]).default(INI.dieta),
    minutosMax: z.number().positive().nullable().default(INI.minutosMax),
    equipo: z.array(z.enum(EQUIPOS)).default(INI.equipo),
    llevar: z.enum(["casa", "microondas", "frio"]).default(INI.llevar),
    basicosEnCasa: z.boolean(),
  }),
  plan: planSchema.nullable(),
  /** "ingrediente:paquetes"; si cambia la cantidad, la casilla se desmarca sola. */
  comprados: z.array(z.string()),
  despensa: despensaSchema.default({}).catch({}),
  favoritos: listaDe((id) => buscarReceta(id) !== undefined).default([]).catch([]),
  notas: z.record(z.string(), z.string()).default({}).catch({}),
  /** Lunes de la semana del menú actual; la próxima es siete días después. */
  lunes: z.iso.date().nullable().default(null).catch(null),
  siguiente: z.object({ plan: planSchema, comprados: z.array(z.string()) }).nullable().default(null).catch(null),
  /** De la más reciente a la más antigua. */
  pasadas: pasadasSchema.default([]).catch([]),
  /** Lo que pudo sobrar de la semana anterior, hasta que la persona diga qué guarda en la despensa. */
  sobrantes: despensaSchema.default({}).catch({}),
  /** Formato del 2026-12-31: "Ya lo tengo" era una lista sin cantidades. */
  tengo: z.array(z.string()).optional().catch(undefined),
});

type Leido = z.infer<typeof estadoSchema>;
export type Estado = Omit<Leido, "tengo" | "plan" | "siguiente"> & { plan: Plan | null; siguiente: Siguiente | null };

const INICIAL: Estado = {
  prefs: INI, plan: null, comprados: [], despensa: {}, favoritos: [], notas: {},
  lunes: null, siguiente: null, pasadas: [], sobrantes: {},
};

export function leerEstado(texto: string | null): Estado {
  try {
    const leido = texto ? estadoSchema.safeParse(JSON.parse(texto)) : null;
    return leido?.success ? migrar(leido.data) : INICIAL;
  } catch {
    return INICIAL;
  }
}

/** Convierte cada "Ya lo tengo" antiguo en la cantidad que pedía el menú, para que la compra no cambie. */
function migrar({ tengo, ...leido }: Leido): Estado {
  const e = { ...leido, siguiente: leido.siguiente as Siguiente | null };
  const plan = e.plan as Plan | null;
  if (!tengo?.length || !plan) return { ...e, plan };
  const lineas = calcularCompra(platosDe(plan), e.prefs).secciones.flatMap((s) => s.lineas);
  const deTengo = lineas.filter((l) => tengo.includes(l.ingrediente.id)).map((l) => [l.ingrediente.id, l.necesario]);
  return { ...e, plan, despensa: { ...Object.fromEntries(deTengo), ...e.despensa } };
}

/** Único punto que sabe dónde se guarda. Para usar Supabase se reemplazan estas funciones. */
const deposito = {
  leer(): Estado {
    try {
      return leerEstado(window.localStorage.getItem(CLAVE));
    } catch {
      return INICIAL;
    }
  },
  escribir(estado: Estado) {
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      // Modo privado o sin espacio: la app sigue funcionando hasta cerrar la pestaña.
    }
  },
  borrar() {
    try {
      window.localStorage.removeItem(CLAVE);
      window.localStorage.removeItem(CLAVE_MENU);
    } catch {
      // Sin acceso al almacenamiento no hay nada guardado que borrar.
    }
  },
};

let actual: Estado | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

function alCambiarOtraPestana(e: StorageEvent) {
  if (e.key !== CLAVE && e.key !== null) return;
  actual = alDia(deposito.leer(), hoyEnEcuador());
  avisar();
}

/** Guarda el cambio de semana. También cubre una pestaña que quedó abierta hasta el lunes. */
function ponerAlDia() {
  if (document.visibilityState === "hidden") return;
  const antes = actual ?? deposito.leer();
  const nuevo = alDia(antes, hoyEnEcuador());
  if (nuevo === antes) return;
  actual = nuevo;
  deposito.escribir(nuevo);
  avisar();
}

function suscribir(f: () => void) {
  if (oyentes.size === 0) {
    window.addEventListener("storage", alCambiarOtraPestana);
    document.addEventListener("visibilitychange", ponerAlDia);
    ponerAlDia();
  }
  oyentes.add(f);
  return () => {
    oyentes.delete(f);
    if (oyentes.size > 0) return;
    window.removeEventListener("storage", alCambiarOtraPestana);
    document.removeEventListener("visibilitychange", ponerAlDia);
  };
}

const leerActual = () => (actual ??= deposito.leer());

/** null mientras se carga la página, antes de poder leer el navegador. */
export function useEstado(): Estado | null {
  return useSyncExternalStore(suscribir, leerActual, () => null);
}

export function guardar(cambios: Partial<Estado>) {
  actual = alDia({ ...leerActual(), ...cambios }, hoyEnEcuador());
  deposito.escribir(actual);
  avisar();
}

export function borrarTodo() {
  actual = INICIAL;
  deposito.borrar();
  avisar();
}

export function alternarFavorito(id: string) {
  const { favoritos } = leerActual();
  guardar({ favoritos: favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id] });
}
