"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import { EQUIPOS, EVITABLES, REGIONES, TIPOS, type Tipo, buscarIngrediente, buscarReceta } from "@/lib/datos";
import { PREFERENCIAS_INICIALES } from "@/lib/filtros";
import { type Lugar, type Plan, calcularCompra, platosDe } from "@/lib/menu";

const CLAVE = "f00d:v1";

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
  plan: z
    .object({
      dias: z
        .array(z.object({ sopa: deTipo("sopa"), segundo: deTipo("segundo"), merienda: deTipo("merienda").default(null) }))
        .min(1)
        .max(7),
      descartados: z.array(z.string()),
      fijados: z.array(lugarSchema).default([]),
      soltados: z.array(idReceta).default([]),
      cocinados: z.record(z.string(), despensaSchema).default({}),
      buscado: z.boolean().default(false),
    })
    .nullable(),
  /** "ingrediente:paquetes"; si cambia la cantidad, la casilla se desmarca sola. */
  comprados: z.array(z.string()),
  despensa: despensaSchema.default({}).catch({}),
  favoritos: listaDe((id) => buscarReceta(id) !== undefined).default([]).catch([]),
  notas: z.record(z.string(), z.string()).default({}).catch({}),
  /** Formato del 2026-12-31: "Ya lo tengo" era una lista sin cantidades. */
  tengo: z.array(z.string()).optional().catch(undefined),
});

type Leido = z.infer<typeof estadoSchema>;
export type Estado = Omit<Leido, "tengo" | "plan"> & { plan: Plan | null };

const INICIAL: Estado = { prefs: INI, plan: null, comprados: [], despensa: {}, favoritos: [], notas: {} };

export function leerEstado(texto: string | null): Estado {
  try {
    const leido = texto ? estadoSchema.safeParse(JSON.parse(texto)) : null;
    return leido?.success ? migrar(leido.data) : INICIAL;
  } catch {
    return INICIAL;
  }
}

/** Convierte cada "Ya lo tengo" antiguo en la cantidad que pedía el menú, para que la compra no cambie. */
function migrar({ tengo, ...e }: Leido): Estado {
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
  actual = deposito.leer();
  avisar();
}

function suscribir(f: () => void) {
  if (oyentes.size === 0) window.addEventListener("storage", alCambiarOtraPestana);
  oyentes.add(f);
  return () => {
    oyentes.delete(f);
    if (oyentes.size === 0) window.removeEventListener("storage", alCambiarOtraPestana);
  };
}

const leerActual = () => (actual ??= deposito.leer());

/** null mientras se carga la página, antes de poder leer el navegador. */
export function useEstado(): Estado | null {
  return useSyncExternalStore(suscribir, leerActual, () => null);
}

export function guardar(cambios: Partial<Estado>) {
  actual = { ...leerActual(), ...cambios };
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
