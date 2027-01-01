import { COLOR_DE, dibujoDe } from "@/lib/dibujos";
import { existsSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ingrediente, ingredientes, precio, precios, recetas } from "@/lib/datos";
import type { Evitable } from "@/lib/datos";
import { contiene } from "@/lib/filtros";
import { caloriasPorPorcion, nutricionPorPorcion } from "@/lib/menu";

const sinTildes = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Palabras con las que los pasos pueden nombrar cada ingrediente. */
const ALIAS: Record<string, string[]> = {
  "aceite-achiote": ["achiote"], "platano-verde": ["verde"], "papa-chola": ["papa"], "cebolla-blanca": ["cebolla"],
  "cebolla-colorada": ["cebolla"], "cebolla-perla": ["cebolla"], "pimiento-verde": ["pimiento"], "pollo-presas": ["pollo"],
  "pechuga-pollo": ["pollo", "pechuga"], "res-molida": ["carne"], "res-estofado": ["carne"], "res-bistec": ["carne"],
  "cerdo-asadero": ["cerdo"], "fritada-cerdo": ["cerdo"], "queso-fresco": ["queso"],
  "leche-coco": ["leche de coco"], "pasta-mani": ["mani"], "salsa-soya": ["salsa china"], "salsa-tomate": ["salsa de tomate"],
  "harina-trigo": ["harina"], "arroz-cebada": ["cebada"], "fideo-cabello": ["fideo"], "fideo-tornillo": ["fideo"],
  "fideo-spaghetti": ["fideo"], "frejol-canario": ["frejol"], "frejol-negro": ["frejol"], "frejol-rojo": ["frejol"],
  "col-blanca": ["col "], huevo: ["huevo"], "muslo-pollo": ["pollo"], "chuleta-cerdo": ["chuleta"], "crema-leche": ["crema"], tostado: ["tostado"], corvina: ["pescado"], tilapia: ["tilapia", "pescado"], albacora: ["albacora"],
};

const DELATORES: [RegExp, Evitable][] = [
  [/\b(leche|queso|mantequilla|crema de leche|lacteos)\b/, "lacteos"],
  [/\b(huevos?|mayonesa)\b/, "huevo"],
  [/\bmani\b/, "mani"],
  [/\b(pan|fideos?|tallarin|apanadura|harina|avena|cebada|salsa china|sanduches?)\b/, "gluten"],
  [/\b(pollo|pechuga|muslitos?)\b/, "pollo"],
  [/\b(cerdo|chuletas?|chorizo|longaniza|fritada|manteca)\b/, "cerdo"],
  [/\b(pescado|atun|sardina|corvina|tilapia|albacora|dorado al)\b/, "pescado"],
  [/\b(camaron|camarones|mariscos)\b/, "mariscos"],
  [/\b(res|bistec|mondongo)\b/, "res"],
];

describe("datos", () => {
  it("no repite identificadores", () => {
    for (const ids of [ingredientes.map((i) => i.id), precios.map((p) => p.ingredienteId), recetas.map((r) => r.id)]) {
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("tiene 25 sopas, 44 segundos y 20 meriendas", () => {
    const contar = (tipo: string) => recetas.filter((r) => r.tipo === tipo).length;
    expect([contar("sopa"), contar("segundo"), contar("merienda")]).toEqual([25, 44, 20]);
  });

  it("los macros explican las calorías de cada receta", () => {
    for (const r of recetas) {
      const n = nutricionPorPorcion(r);
      const deMacros = 4 * n.proteina + 4 * n.carbohidratos + 9 * n.grasa;
      expect(Math.abs(deMacros - n.kcal) / n.kcal, r.id).toBeLessThan(0.12);
    }
  });

  it("calcula los macros con piezas, densidad y parte comestible", () => {
    const base = recetas[0]!;
    const una = (id: string, cantidad: number) => nutricionPorPorcion({ ...base, porciones: 1, ingredientes: [{ id, cantidad }] });
    expect(una("huevo", 2)).toEqual({ kcal: 140, proteina: 13, carbohidratos: 1, grasa: 10 });
    expect(una("aceite", 100)).toEqual({ kcal: 810, proteina: 0, carbohidratos: 0, grasa: 92 });
    expect(una("platano-verde", 1000)).toEqual({ kcal: 990, proteina: 8, carbohidratos: 238, grasa: 0 });
  });

  it("la merienda es más liviana que el segundo", () => {
    const media = (tipo: string) => {
      const k = recetas.filter((r) => r.tipo === tipo).map(caloriasPorPorcion);
      return k.reduce((a, b) => a + b, 0) / k.length;
    };
    expect(media("merienda")).toBeLessThan(media("segundo") * 0.7);
    for (const r of recetas.filter((r) => r.tipo === "merienda")) expect(caloriasPorPorcion(r), r.id).toBeLessThan(600);
  });

  // Un alimento nombrado en los pasos que falte en los ingredientes escaparía a "Alimentos que evitas".
  it.each(recetas.map((r) => [r.id, r] as const))("%s no nombra alimentos que no declara", (_, r) => {
    const texto = sinTildes([r.nombre, r.descripcion, ...r.pasos].join(" "))
      .replaceAll("leche de coco", "").replaceAll("sin carne ni lacteos", "").replaceAll("sin lacteos", "")
      .replaceAll("pasta de mani", "mani").replaceAll("harina de maiz", "maiz");
    for (const [patron, e] of DELATORES) {
      if (patron.test(texto)) expect(contiene(r).has(e), `${patron} sin ${e}`).toBe(true);
    }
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

describe("color e ilustración", () => {
  it("cada receta tiene los suyos", () => {
    for (const r of recetas) expect(COLOR_DE[dibujoDe(r)], r.id).toBeTruthy();
  });

  it("no sobra ninguna ilustración", () => {
    expect([...new Set(recetas.map(dibujoDe))].toSorted()).toEqual(Object.keys(COLOR_DE).toSorted());
  });

  it("avisa si un ingrediente principal no tiene ilustración", () => {
    expect(() => dibujoDe({ id: "prueba", ingredientePrincipal: "sal" })).toThrow(/sal/);
  });
});

describe("fotos", () => {
  const conFoto = recetas.flatMap((r) => (r.foto ? [[r.id, r.foto] as const] : []));

  it.each(conFoto)("la de %s existe y mide lo que dicen los datos", async (id, foto) => {
    expect(foto.archivo.replace(/\.\w+$/, "")).toBe(`/platos/${id}`);
    const ruta = `public${foto.archivo}`;
    expect(existsSync(ruta), ruta).toBe(true);
    const { width, height } = await sharp(ruta).metadata();
    expect([width, height]).toEqual([foto.ancho, foto.alto]);
  });
});
