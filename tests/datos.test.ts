import { describe, expect, it } from "vitest";
import { ingrediente, ingredientes, precio, precios, recetas } from "@/lib/datos";
import { caloriasPorPorcion } from "@/lib/menu";

const sinTildes = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Palabras con las que los pasos pueden nombrar cada ingrediente. */
const ALIAS: Record<string, string[]> = {
  "aceite-achiote": ["achiote"], "platano-verde": ["verde"], "papa-chola": ["papa"], "cebolla-blanca": ["cebolla"],
  "cebolla-colorada": ["cebolla"], "cebolla-perla": ["cebolla"], "pimiento-verde": ["pimiento"], "pollo-presas": ["pollo"],
  "pechuga-pollo": ["pollo", "pechuga"], "res-molida": ["carne"], "res-estofado": ["carne"], "res-bistec": ["carne"],
  "cerdo-asadero": ["cerdo"], "fritada-cerdo": ["cerdo"], "chuleta-cerdo": ["chuleta"], "queso-fresco": ["queso"],
  "leche-coco": ["leche de coco"], "pasta-mani": ["mani"], "salsa-soya": ["salsa china"], "salsa-tomate": ["salsa de tomate"],
  "harina-trigo": ["harina"], "arroz-cebada": ["cebada"], "fideo-cabello": ["fideo"], "fideo-tornillo": ["fideo"],
  "fideo-spaghetti": ["fideo"], "frejol-canario": ["frejol"], "frejol-negro": ["frejol"], "frejol-rojo": ["frejol"],
  "col-blanca": ["col "], huevo: ["huevo"], tostado: ["tostado"], corvina: ["pescado"], tilapia: ["tilapia", "pescado"], albacora: ["albacora"],
};

describe("datos", () => {
  it("no repite identificadores", () => {
    for (const ids of [ingredientes.map((i) => i.id), precios.map((p) => p.ingredienteId), recetas.map((r) => r.id)]) {
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("tiene 16 sopas y 24 segundos", () => {
    expect(recetas.filter((r) => r.tipo === "sopa")).toHaveLength(16);
    expect(recetas.filter((r) => r.tipo === "segundo")).toHaveLength(24);
  });

  it("cada precio corresponde a un ingrediente", () => {
    expect(precios.map((p) => p.ingredienteId).sort()).toEqual(ingredientes.map((i) => i.id).sort());
  });

  it.each(recetas.map((r) => [r.id, r] as const))("%s usa ingredientes comprables y los nombra en los pasos", (_, r) => {
    expect(new Set(r.ingredientes.map((i) => i.id)).size).toBe(r.ingredientes.length);
    const pasos = sinTildes(r.pasos.join(" "));
    for (const { id } of r.ingredientes) {
      expect(precio(id).disponible, `${id} agotado`).toBe(true);
      const nombres = ALIAS[id] ?? [sinTildes(ingrediente(id).nombre).split(" ")[0]!];
      expect(nombres.some((n) => pasos.includes(n)), `los pasos no mencionan ${id}`).toBe(true);
    }
    const kcal = caloriasPorPorcion(r);
    expect(kcal).toBeGreaterThan(120);
    expect(kcal).toBeLessThan(1100);
  });
});
