import { describe, expect, it } from "vitest";
import { type Evitable, EVITABLES, precio, receta, recetas } from "@/lib/datos";
import {
  type Preferencias, armarMenu, calcularCompra, cambiarPlato, centavosPlato, contiene, platosDe, recetasPermitidas,
} from "@/lib/menu";

const base: Preferencias = {
  personas: 4, presupuesto: 70, dias: 5, conSopa: true, region: "todas", evitar: [], basicosEnCasa: true,
};

function azarFijo(semilla: number) {
  let s = semilla;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function plan(prefs: Preferencias, semilla = 1) {
  const r = armarMenu(prefs, azarFijo(semilla));
  if (!r.ok) throw new Error(`sin menú: ${r.falta}`);
  return r.plan;
}
const total = (ids: string[], p: Preferencias) => calcularCompra(ids, p).centavosTotal;

describe("calcularCompra", () => {
  it("une ingredientes de varios platos antes de redondear a paquetes", () => {
    const uno = calcularCompra(["seco-pollo"], base);
    const dos = calcularCompra(["seco-pollo", "seco-carne"], base);
    const arroz = (c: typeof uno) => c.secciones.flatMap((s) => s.lineas).find((l) => l.ingrediente.id === "arroz")!;
    expect(arroz(uno)).toMatchObject({ necesario: 400, paquetes: 1, sobra: 1600 });
    expect(arroz(dos)).toMatchObject({ necesario: 800, paquetes: 1, centavos: 279 });
  });

  it("no compra un paquete de más por errores de decimales", () => {
    // 0,4 + 0,4 + 0,2 atados de cilantro = 1 exacto
    const c = calcularCompra(["seco-pollo", "seco-carne", "mote-pillo"], base);
    const cilantro = c.secciones.flatMap((s) => s.lineas).find((l) => l.ingrediente.id === "cilantro")!;
    expect(cilantro.paquetes).toBe(1);
  });

  it("los subtotales y las líneas suman el total", () => {
    const c = calcularCompra(recetas.map((r) => r.id), base);
    expect(c.centavosFrescos + c.centavosOtros).toBe(c.centavosTotal);
    expect(c.secciones.flatMap((s) => s.lineas).reduce((t, l) => t + l.centavos, 0)).toBe(c.centavosTotal);
    for (const l of c.secciones.flatMap((s) => s.lineas)) {
      expect(l.paquetes * precio(l.ingrediente.id).cantidad).toBeGreaterThanOrEqual(l.necesario - 0.01);
      expect((l.paquetes - 1) * precio(l.ingrediente.id).cantidad).toBeLessThan(l.necesario);
    }
  });

  it("solo cobra los básicos si no están en casa", () => {
    const con = calcularCompra(["seco-pollo"], base);
    const sin = calcularCompra(["seco-pollo"], { ...base, basicosEnCasa: false });
    expect(con.enCasa.map((l) => l.ingrediente.id)).toContain("sal");
    expect(sin.enCasa).toHaveLength(0);
    expect(sin.centavosTotal - con.centavosTotal).toBe(con.enCasa.reduce((t, l) => t + l.centavos, 0));
  });

  it("el costo proporcional no supera el de los paquetes", () => {
    for (const r of recetas) expect(centavosPlato(r, base)).toBeLessThanOrEqual(total([r.id], base) + 1);
  });
});

describe("armarMenu", () => {
  it.each([5, 7] as const)("llena %i días sin repetir platos y dentro del presupuesto", (dias) => {
    for (let s = 0; s < 8; s++) {
      const prefs = { ...base, dias, presupuesto: dias * 14 };
      const ids = platosDe(plan(prefs, s));
      expect(ids).toHaveLength(dias * 2);
      expect(new Set(ids).size).toBe(ids.length);
      expect(total(ids, prefs)).toBeLessThanOrEqual(prefs.presupuesto * 100);
    }
  });

  it("omite la sopa si no se pide", () => {
    expect(plan({ ...base, conSopa: false }).dias.every((d) => d.sopa === null)).toBe(true);
  });

  it.each(EVITABLES.map((e) => [e]))("respeta que se evite %s", (e: Evitable) => {
    for (const id of platosDe(plan({ ...base, dias: 7, evitar: [e] }))) expect(contiene(receta(id)).has(e)).toBe(false);
  });

  it("da prioridad a la región elegida", () => {
    const cuenta = (region: Preferencias["region"]) =>
      platosDe(plan({ ...base, presupuesto: 200, region })).filter((id) => receta(id).region === "costa").length;
    expect(cuenta("costa")).toBeGreaterThanOrEqual(8);
    expect(cuenta("sierra")).toBeLessThanOrEqual(2);
  });

  it("con un presupuesto imposible busca algo barato", () => {
    const barato = total(platosDe(plan({ ...base, presupuesto: 1 })), base);
    const normal = total(platosDe(plan({ ...base, presupuesto: 500 })), base);
    expect(barato).toBeLessThan(normal);
  });

  it("repite solo cuando no hay suficientes platos y avisa si no hay ninguno", () => {
    const evitar: Evitable[] = ["cerdo", "res", "pollo", "pescado", "mariscos", "lacteos"];
    const quedan = recetasPermitidas("segundo", evitar).length;
    const segundos = plan({ ...base, dias: 7, conSopa: false, evitar }).dias.map((d) => d.segundo);
    expect(new Set(segundos).size).toBe(Math.min(7, quedan));
    for (const conSopa of [true, false]) {
      const r = armarMenu({ ...base, conSopa, evitar: [...EVITABLES] }, azarFijo(1));
      const hay = recetasPermitidas("segundo", EVITABLES).length > 0 && (!conSopa || recetasPermitidas("sopa", EVITABLES).length > 0);
      expect(r.ok).toBe(hay);
    }
  });

  it("responde rápido en el caso más grande", () => {
    const inicio = performance.now();
    plan({ ...base, dias: 7, personas: 6, presupuesto: 90 });
    expect(performance.now() - inicio).toBeLessThan(1500);
  });
});

describe("cambiarPlato", () => {
  it("cambia solo ese plato y recorre opciones distintas", () => {
    let p = plan(base);
    const vistos = new Set([p.dias[1]!.segundo]);
    for (let i = 0; i < 10; i++) {
      const nuevo = cambiarPlato(p, 1, "segundo", base, azarFijo(i))!;
      expect(nuevo.dias.filter((_, d) => d !== 1)).toEqual(p.dias.filter((_, d) => d !== 1));
      expect(nuevo.dias[1]!.sopa).toBe(p.dias[1]!.sopa);
      expect(vistos.has(nuevo.dias[1]!.segundo)).toBe(false);
      vistos.add(nuevo.dias[1]!.segundo);
      p = nuevo;
    }
  });

  it("sigue funcionando al agotar las opciones", () => {
    let p = plan(base);
    for (let i = 0; i < 60; i++) p = cambiarPlato(p, 0, "sopa", base, azarFijo(i))!;
    expect(new Set(platosDe(p)).size).toBe(10);
  });

  it("devuelve null si no hay alternativas", () => {
    const evitar = EVITABLES.filter((e) => e !== "huevo");
    const permitidas = recetasPermitidas("segundo", evitar);
    const prefs = { ...base, evitar, conSopa: false };
    const p = { dias: permitidas.map((r) => ({ sopa: null, segundo: r.id })), descartados: [] };
    if (p.dias.length) expect(cambiarPlato(p, 0, "segundo", prefs)).toBeNull();
  });
});
