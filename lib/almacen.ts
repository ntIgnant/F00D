"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import { EVITABLES, REGIONES, buscarReceta } from "@/lib/datos";
import type { Lugar, Preferencias } from "@/lib/menu";

const CLAVE = "f00d:v1";

export const PRESUPUESTO_MIN = 5;
export const PRESUPUESTO_MAX = 500;

export const PREFERENCIAS_INICIALES: Preferencias = {
  personas: 4,
  presupuesto: 65,
  dias: 5,
  conSopa: true,
  region: "todas",
  evitar: [],
  basicosEnCasa: true,
};

const deTipo = (tipo: "sopa" | "segundo") => z.string().refine((id) => buscarReceta(id)?.tipo === tipo);

const estadoSchema = z.object({
  prefs: z.object({
    personas: z.number().int().min(1).max(6),
    presupuesto: z.number().min(PRESUPUESTO_MIN).max(PRESUPUESTO_MAX),
    dias: z.union([z.literal(5), z.literal(7)]),
    conSopa: z.boolean(),
    region: z.enum([...REGIONES, "todas"]),
    evitar: z.array(z.enum(EVITABLES)),
    basicosEnCasa: z.boolean(),
  }),
  plan: z
    .object({
      dias: z.array(z.object({ sopa: deTipo("sopa").nullable(), segundo: deTipo("segundo") })).min(1).max(7),
      descartados: z.array(z.string()),
      // Los menús guardados antes del 2026-12-31 no traen estos campos ni `tengo`.
      fijados: z.array(z.custom<Lugar>((v) => typeof v === "string" && /^[0-6]:(sopa|segundo)$/.test(v))).default([]),
      soltados: z.array(z.string().refine((id) => buscarReceta(id) !== undefined)).default([]),
    })
    .nullable(),
  /** "ingrediente:paquetes"; si cambia la cantidad, la casilla se desmarca sola. */
  comprados: z.array(z.string()),
  /** Ingredientes marcados con "Ya lo tengo". */
  tengo: z.array(z.string()).default([]),
});

export type Estado = z.infer<typeof estadoSchema>;

const INICIAL: Estado = { prefs: PREFERENCIAS_INICIALES, plan: null, comprados: [], tengo: [] };

export function leerEstado(texto: string | null): Estado {
  try {
    const leido = texto ? estadoSchema.safeParse(JSON.parse(texto)) : null;
    return leido?.success ? leido.data : INICIAL;
  } catch {
    return INICIAL;
  }
}

/** Único punto que sabe dónde se guarda. Para usar Supabase se reemplazan estas dos funciones. */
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
