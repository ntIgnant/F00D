import { z } from "zod";
import ingredientesJson from "@/data/ingredientes.json";
import preciosJson from "@/data/precios-tia.json";
import recetasJson from "@/data/recetas.json";

export const SECCIONES = [
  "verduras",
  "frutas",
  "carnes",
  "pescados",
  "lacteos-huevos",
  "granos-pastas",
  "despensa",
] as const;

export const EVITABLES = [
  "cerdo",
  "res",
  "pollo",
  "pescado",
  "mariscos",
  "lacteos",
  "huevo",
  "mani",
  "gluten",
] as const;

export const REGIONES = ["costa", "sierra", "amazonia"] as const;

export const TOPPINGS = [
  "aguacate", "arroz", "arveja", "bola", "camaron", "carne", "cebolla", "fideo", "frejol",
  "hierbas", "huevo", "limon", "maiz", "papa", "pescado", "queso", "tomate", "verde", "yuca", "zanahoria",
] as const;

const ingredienteSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  seccion: z.enum(SECCIONES),
  unidadBase: z.enum(["g", "ml", "unidad", "atado"]),
  fresco: z.boolean(),
  /** Calorías por 100 g o ml, o por pieza si se vende por unidad o atado. */
  kcal: z.number().min(0),
  contiene: z.array(z.enum(EVITABLES)),
  /** Suele estar ya en casa: aceite, sal, especias. */
  basico: z.boolean(),
});

const precioSchema = z.object({
  ingredienteId: z.string(),
  supermercado: z.literal("tia"),
  sku: z.string().nullable(),
  producto: z.string().nullable(),
  cantidad: z.number().positive().nullable(),
  cantidadEstimada: z.boolean(),
  precioUsd: z.number().positive().nullable(),
  disponible: z.boolean(),
  enlace: z.url().nullable(),
  consultado: z.iso.date(),
  nota: z.string().optional(),
});

const recetaSchema = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  nombre: z.string().min(1),
  tipo: z.enum(["sopa", "segundo"]),
  region: z.enum([...REGIONES, "nacional"]),
  porciones: z.number().int().positive(),
  minutos: z.number().int().positive(),
  descripcion: z.string().min(1),
  ingredientes: z.array(z.object({ id: z.string(), cantidad: z.number().positive() })).min(3),
  pasos: z.array(z.string().min(10)).min(3),
  dibujo: z.object({
    color: z.string().regex(/^#[0-9A-F]{6}$/i),
    encima: z.array(z.enum(TOPPINGS)),
  }),
});

export type Ingrediente = z.infer<typeof ingredienteSchema>;
export type Precio = z.infer<typeof precioSchema>;
export type Receta = z.infer<typeof recetaSchema>;
export type Seccion = (typeof SECCIONES)[number];
export type Evitable = (typeof EVITABLES)[number];
export type Region = (typeof REGIONES)[number];
export type Topping = (typeof TOPPINGS)[number];

export const ingredientes = z.array(ingredienteSchema).parse(ingredientesJson);
export const precios = z.array(precioSchema).parse(preciosJson);
export const recetas = z.array(recetaSchema).parse(recetasJson);

const ingredientePorId = new Map(ingredientes.map((i) => [i.id, i]));
const precioPorId = new Map(precios.map((p) => [p.ingredienteId, p]));
const recetaPorId = new Map(recetas.map((r) => [r.id, r]));

export type PrecioUtil = Precio & { cantidad: number; precioUsd: number; producto: string; enlace: string };

export function ingrediente(id: string): Ingrediente {
  const encontrado = ingredientePorId.get(id);
  if (!encontrado) throw new Error(`Ingrediente desconocido: ${id}`);
  return encontrado;
}

export function precio(id: string): PrecioUtil {
  const p = precioPorId.get(id);
  if (!p?.cantidad || !p.precioUsd || !p.producto || !p.enlace) throw new Error(`Ingrediente sin precio: ${id}`);
  return p as PrecioUtil;
}

export function buscarReceta(id: string): Receta | undefined {
  return recetaPorId.get(id);
}

export function receta(id: string): Receta {
  const encontrada = recetaPorId.get(id);
  if (!encontrada) throw new Error(`Receta desconocida: ${id}`);
  return encontrada;
}

/** Fecha más antigua entre los precios: ningún precio mostrado es anterior a ella. */
export const fechaPrecios = precios.map((p) => p.consultado).sort()[0]!;
