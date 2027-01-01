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

export const TIPOS = ["sopa", "segundo", "merienda"] as const;

export const EQUIPOS = ["horno", "licuadora", "olla-presion"] as const;

export const SUPERMERCADOS = { tia: { nombre: "Tía", sitio: "tia.com.ec" } } as const;

/** Valores por 100 g comestibles, de USDA FoodData Central (SR Legacy, dominio público). */
const nutricionSchema = z.object({
  /** Alimento de la tabla: https://fdc.nal.usda.gov/food-details/{fdc}/nutrients. Es el más parecido, no la marca. */
  fdc: z.number().int(),
  kcal: z.number().min(0),
  proteina: z.number().min(0),
  carbohidratos: z.number().min(0),
  grasa: z.number().min(0),
  /** Gramos por unidad, atado o ml. Estimado; 1 si no se indica. */
  gramos: z.number().positive().default(1),
  /** Parte que se come, sin hueso, cáscara o semilla. Estimado; 1 si no se indica. */
  comestible: z.number().positive().max(1).default(1),
});

const ingredienteSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  seccion: z.enum(SECCIONES),
  unidadBase: z.enum(["g", "ml", "unidad", "atado"]),
  fresco: z.boolean(),
  /** Ante la duda sobre un producto procesado, se marca: mejor quitar un plato de más. */
  contiene: z.array(z.enum(EVITABLES)),
  /** Suele estar ya en casa: aceite, sal, especias. */
  basico: z.boolean(),
  /** Null solo en ingredientes que ninguna receta usa. */
  nutricion: nutricionSchema.nullable(),
});

const precioSchema = z.object({
  ingredienteId: z.string(),
  supermercado: z.enum(["tia"]),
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
  /** El que da color e ilustración al plato. Se elige a mano: no siempre es el de más peso. */
  ingredientePrincipal: z.string().min(1),
  tipo: z.enum(TIPOS),
  region: z.enum([...REGIONES, "nacional"]),
  porciones: z.number().int().positive(),
  minutos: z.number().int().positive(),
  /** Sin esto no se puede preparar como dicen los pasos. */
  equipo: z.array(z.enum(EQUIPOS)),
  /** Si aguanta en vianda: se come frío, hay que calentarlo o pierde demasiado. */
  llevar: z.enum(["frio", "microondas", "no"]),
  /** Alguien la cocinó y confirmó cantidades y tiempos. */
  probada: z.boolean(),
  descripcion: z.string().min(1),
  ingredientes: z.array(z.object({ id: z.string(), cantidad: z.number().positive() })).min(3),
  pasos: z.array(z.string().min(10)).min(3),
  /** Imagen del plato servido, guardada en public/platos/. Sin ella se muestra la ilustración. */
  foto: z
    .object({
      archivo: z.string().regex(/^\/platos\/[a-z0-9-]+\.(jpg|webp|avif)$/),
      /** "ia": generada, se avisa en la receta. "propia": foto real del plato cocinado. */
      origen: z.enum(["ia", "propia"]),
      descripcion: z.string().min(10),
      ancho: z.number().int().positive(),
      alto: z.number().int().positive(),
    })
    .optional(),
}).refine((r) => r.ingredientes.some((i) => i.id === r.ingredientePrincipal), {
  path: ["ingredientePrincipal"],
  error: "No está entre los ingredientes de la receta",
});

export type Ingrediente = z.infer<typeof ingredienteSchema>;
export type Precio = z.infer<typeof precioSchema>;
export type Receta = z.infer<typeof recetaSchema>;
export type Tipo = (typeof TIPOS)[number];
export type Equipo = (typeof EQUIPOS)[number];
export type Seccion = (typeof SECCIONES)[number];
export type Evitable = (typeof EVITABLES)[number];
export type Region = (typeof REGIONES)[number];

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

export function buscarIngrediente(id: string): Ingrediente | undefined {
  return ingredientePorId.get(id);
}

export function buscarReceta(id: string): Receta | undefined {
  return recetaPorId.get(id);
}

export function receta(id: string): Receta {
  const encontrada = recetaPorId.get(id);
  if (!encontrada) throw new Error(`Receta desconocida: ${id}`);
  return encontrada;
}
