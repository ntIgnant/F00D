import { describe, expect, it } from "vitest";
import { EVITABLES, TIPOS, receta, recetas } from "@/lib/datos";
import {
  CARNES, PREFERENCIAS_INICIALES as base, coincide, contiene, filtroQueMasLimita, motivos, principal, recetasPermitidas,
  tiposDe,
} from "@/lib/filtros";
import { armarMenu, platosDe } from "@/lib/menu";

const ids = (p: Partial<typeof base>) => TIPOS.flatMap((t) => recetasPermitidas(t, { ...base, ...p }));

describe("filtros", () => {
  it.each(EVITABLES)("evitar %s quita justo las recetas que lo llevan", (e) => {
    const quedan = ids({ evitar: [e] });
    expect(quedan.some((r) => contiene(r).has(e))).toBe(false);
    expect(quedan.length).toBe(recetas.filter((r) => !contiene(r).has(e)).length);
  });
  it("vegetariana quita toda carne y pescado, incluida la manteca de cerdo", () => {
    const quedan = ids({ dieta: "vegetariana" });
    expect(quedan.length).toBeGreaterThan(8);
    for (const r of quedan) expect(CARNES.some((c) => contiene(r).has(c)), r.id).toBe(false);
  });
  it("quita ingredientes que no gustan, platos largos y lo que pide equipo que falta", () => {
    expect(ids({ sinIngredientes: ["cilantro"] }).some((r) => r.ingredientes.some((i) => i.id === "cilantro"))).toBe(false);
    expect(ids({ minutosMax: 45 }).every((r) => r.minutos <= 45)).toBe(true);
    expect(ids({ equipo: [] }).every((r) => r.equipo.length === 0)).toBe(true);
  });
  it("los pasos no piden equipo sin declararlo", () => {
    for (const r of recetas) {
      const t = r.pasos.join(" ").toLowerCase();
      if (/\bhorno\b|hornea/.test(t)) expect(r.equipo, r.id).toContain("horno");
      if (/olla de presión/.test(t)) expect(r.equipo, r.id).toContain("olla-presion");
      if (/lic[uú]a|licuadora/.test(t) && !/ o licúa/.test(t)) expect(r.equipo, r.id).toContain("licuadora");
    }
  });
  it("para llevar en frío no hay sopa ni platos que se calientan", () => {
    const prefs = { ...base, llevar: "frio" as const };
    expect(tiposDe(prefs)).toEqual(["segundo"]);
    expect(recetasPermitidas("segundo", prefs).every((r) => r.llevar === "frio")).toBe(true);
    expect(recetasPermitidas("segundo", { ...base, llevar: "microondas" }).some((r) => r.llevar === "no")).toBe(false);
  });
  it("combinados, el menú los respeta todos", () => {
    const prefs = { ...base, dieta: "vegetariana" as const, minutosMax: 45, equipo: [], sinIngredientes: ["aguacate"], conSopa: false };
    const r = armarMenu(prefs);
    if (!r.ok) throw new Error("sin menú");
    for (const id of platosDe(r.plan)) expect(motivos(receta(id), prefs)).toEqual({ comida: [], cocina: [] });
  });
});

describe("qué limita más", () => {
  it("nombra el filtro que más platos abre y cuántos", () => {
    const prefs = { ...base, minutosMax: 20, evitar: ["mani" as const] };
    const f = filtroQueMasLimita("segundo", prefs)!;
    expect(f.nombre).toBe("el máximo de 20 minutos");
    expect(f.gana).toBe(recetasPermitidas("segundo", { ...prefs, minutosMax: null }).length - recetasPermitidas("segundo", prefs).length);
  });
  it("va en el error cuando no hay platos, sin ignorar nada", () => {
    expect(armarMenu({ ...base, minutosMax: 5, evitar: ["pollo"] })).toEqual({ ok: false, falta: "sopa", limita: "el máximo de 5 minutos" });
  });
  it("no culpa a nadie sin filtros", () => expect(filtroQueMasLimita("sopa", base)).toBeNull());
});

describe("recetario", () => {
  it("separa motivos de comida y de cocina", () => {
    const m = motivos(receta("guatita"), { ...base, evitar: ["mani"], minutosMax: 60, equipo: ["licuadora"] });
    expect(m).toEqual({ comida: ["lleva maní"], cocina: ["toma 100 minutos", "necesita olla de presión"] });
  });
  it("busca sin tildes por nombre e ingrediente", () => {
    expect(coincide(receta("menestra-frejol-chuleta"), "FREJOL chuleta")).toBe(true);
    expect(coincide(receta("seco-pollo"), "naranjilla")).toBe(true);
    expect(coincide(receta("seco-pollo"), "camarón")).toBe(false);
  });
  it("reconoce el ingrediente principal", () => {
    const casos = { "seco-pollo": "pollo", guatita: "res", "fritada-mote": "cerdo", "ensalada-atun": "pescado", "arroz-marinero": "mariscos", cevichochos: "granos", tigrillo: "huevo", "locro-papa": "verduras" };
    for (const [id, p] of Object.entries(casos)) expect(principal(receta(id)), id).toBe(p);
  });
});

describe("comidas y para llevar", () => {
  const menu = (p: Partial<typeof base>) => {
    const r = armarMenu({ ...base, ...p });
    if (!r.ok) throw new Error("sin menú");
    return r.plan;
  };
  it("arma solo meriendas, o las dos comidas", () => {
    for (const d of menu({ comidas: "merienda" }).dias) expect([d.sopa, d.segundo, receta(d.merienda!).tipo]).toEqual([null, null, "merienda"]);
    for (const d of menu({ comidas: "ambos", presupuesto: 120 }).dias) expect(d.sopa && d.segundo && d.merienda).toBeTruthy();
  });
  it("sin microondas alcanza para siete almuerzos fríos distintos", () => {
    const p = menu({ llevar: "frio", dias: 7, presupuesto: 120 });
    const ids = platosDe(p);
    expect(new Set(ids).size).toBe(7);
    for (const id of ids) expect(receta(id).llevar).toBe("frio");
  });
  it("llevar el almuerzo no limita la merienda", () => {
    const meriendas = (llevar: "casa" | "frio") => recetasPermitidas("merienda", { ...base, comidas: "ambos", llevar }).length;
    expect(meriendas("frio")).toBe(meriendas("casa"));
  });
  it("la dieta vegetariana alcanza para la semana completa", () => {
    const p = menu({ dieta: "vegetariana", dias: 7, comidas: "ambos", presupuesto: 150 });
    expect(new Set(platosDe(p)).size).toBe(21);
  });
});
