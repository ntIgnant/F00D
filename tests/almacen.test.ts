import { describe, expect, it } from "vitest";
import { leerEstado } from "@/lib/almacen";
import { PREFERENCIAS_INICIALES } from "@/lib/filtros";
import { calcularCompra, compraDe, platosDe } from "@/lib/menu";

const PREFS = { personas: 4, presupuesto: 65, dias: 5, conSopa: true, region: "todas", evitar: [], basicosEnCasa: true };
const DIAS = [{ sopa: "locro-papa", segundo: "seco-pollo" }];

describe("leerEstado", () => {
  it("abre un menú guardado antes de fijar platos y de «Ya lo tengo»", () => {
    const e = leerEstado(JSON.stringify({ prefs: PREFS, plan: { dias: DIAS, descartados: ["guatita"] }, comprados: ["arroz:1"] }));
    expect(e.plan).toEqual({
      dias: [{ ...DIAS[0], merienda: null }], descartados: ["guatita"], fijados: [], soltados: [], cocinados: {}, buscado: false,
    });
    expect(e.prefs).toEqual({ ...PREFERENCIAS_INICIALES, ...PREFS });
    expect(e.comprados).toEqual(["arroz:1"]);
    expect(e).toMatchObject({ despensa: {}, favoritos: [], notas: {} });
    expect(platosDe(e.plan!)).toEqual(["locro-papa", "seco-pollo"]);
  });

  it("convierte «Ya lo tengo» en despensa sin cambiar el total", () => {
    const viejo = { prefs: PREFS, plan: { dias: DIAS, descartados: [], fijados: ["0:sopa"], soltados: [] }, comprados: [], tengo: ["arroz", "quinua"] };
    const e = leerEstado(JSON.stringify(viejo));
    expect(e.plan?.fijados).toEqual(["0:sopa"]);
    expect(e.despensa).toEqual({ arroz: 400 });
    expect(e).not.toHaveProperty("tengo");
    const sinArroz = calcularCompra(platosDe(e.plan!), e.prefs).centavosTotal - 279;
    expect(compraDe(e.plan!, e.prefs, e.despensa).centavosTotal).toBe(sinArroz);
  });

  it("vuelve a leer igual lo que guarda la versión actual", () => {
    const e = leerEstado(JSON.stringify({
      prefs: { ...PREFS, sinIngredientes: ["cilantro"], dieta: "vegetariana", minutosMax: 45, equipo: ["horno"], llevar: "frio", comidas: "ambos" },
      plan: { dias: DIAS, descartados: [], cocinados: { "0:sopa": { arroz: 100 } } },
      comprados: [], despensa: { arroz: 250.5 }, favoritos: ["repe"], notas: { repe: "Menos sal" },
    }));
    expect(leerEstado(JSON.stringify(e))).toEqual(e);
    expect(e.plan!.cocinados["0:sopa"]).toEqual({ arroz: 100 });
  });

  it("un dato secundario dañado no borra el menú", () => {
    const e = leerEstado(JSON.stringify({ prefs: PREFS, plan: { dias: DIAS, descartados: [] }, comprados: [], despensa: { arroz: -5, inventado: 3, papa: "x" }, favoritos: ["no-existe", "repe"], notas: 7 }));
    expect(e.plan).not.toBeNull();
    expect(e.despensa).toEqual({});
    expect(e.favoritos).toEqual(["repe"]);
    expect(e.notas).toEqual({});
  });

  it.each([null, "", "{roto", "{}", '{"plan":3}'])("con %j empieza de cero", (texto) => {
    expect(leerEstado(texto).plan).toBeNull();
  });
});
