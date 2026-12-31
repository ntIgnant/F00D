import { describe, expect, it } from "vitest";
import { leerEstado } from "@/lib/almacen";

const PREFS = { personas: 4, presupuesto: 65, dias: 5, conSopa: true, region: "todas", evitar: [], basicosEnCasa: true };
const DIAS = [{ sopa: "locro-papa", segundo: "seco-pollo" }];

describe("leerEstado", () => {
  it("abre un menú guardado antes de fijar platos y de «Ya lo tengo»", () => {
    const e = leerEstado(JSON.stringify({ prefs: PREFS, plan: { dias: DIAS, descartados: ["guatita"] }, comprados: ["arroz:1"] }));
    expect(e.plan).toEqual({ dias: DIAS, descartados: ["guatita"], fijados: [], soltados: [] });
    expect(e.comprados).toEqual(["arroz:1"]);
    expect(e.tengo).toEqual([]);
  });

  it("conserva los datos nuevos", () => {
    const e = leerEstado(JSON.stringify({ prefs: PREFS, plan: { dias: DIAS, descartados: [], fijados: ["0:sopa"], soltados: [] }, comprados: [], tengo: ["arroz"] }));
    expect(e.plan?.fijados).toEqual(["0:sopa"]);
    expect(e.tengo).toEqual(["arroz"]);
  });

  it.each([null, "", "{roto", "{}", '{"plan":3}'])("con %j empieza de cero", (texto) => {
    expect(leerEstado(texto).plan).toBeNull();
  });
});
