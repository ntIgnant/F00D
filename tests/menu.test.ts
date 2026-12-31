import { describe, expect, it } from "vitest";
import { type Evitable, EVITABLES, precio, receta, recetas } from "@/lib/datos";
import {
  type Plan, type Preferencias, armarMenu, calcularCompra, cambiarPlato, centavosPlato, contiene, costoPlato, platosDe,
  recetasPermitidas, sobranteFresco,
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
    expect(arroz(uno)).toMatchObject({ necesario: 400, paquetes: 1, centavos: 279, centavosUsados: 56 });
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
    const p = { dias: permitidas.map((r) => ({ sopa: null, segundo: r.id })), descartados: [], fijados: [], soltados: [] };
    if (p.dias.length) expect(cambiarPlato(p, 0, "segundo", prefs)).toBeNull();
  });
});

describe("lo que se usa y lo que sobra", () => {
  const casos = [1, 2, 4, 6].flatMap((personas) => [true, false].map((basicosEnCasa) => ({ ...base, personas, basicosEnCasa })));

  it.each(casos)("usado + sobrante = total para $personas, básicos en casa: $basicosEnCasa", (prefs) => {
    for (let s = 0; s < 5; s++) {
      const ids = platosDe(plan(prefs, s));
      const c = calcularCompra(ids, prefs);
      expect(c.centavosUsados + c.centavosSobrantes).toBe(c.centavosTotal);
      expect(c.centavosSobrantes).toBeGreaterThanOrEqual(0);
      // Lo usado es la suma de los tickets de plato, salvo centavos de redondeo en productos que se acaban.
      const platos = ids.reduce((t, id) => t + centavosPlato(receta(id), prefs), 0);
      expect(Math.abs(platos - c.centavosUsados)).toBeLessThanOrEqual(3);
    }
  });

  it("las líneas del ticket de plato suman su costo y separan los básicos", () => {
    for (const r of recetas) {
      const con = costoPlato(r, base);
      expect(con.lineas.reduce((t, l) => t + l.centavos, 0)).toBe(con.centavos);
      expect(con.lineas.length + con.enCasa.length).toBe(r.ingredientes.length);
      expect(con.enCasa.every((l) => l.ingrediente.basico)).toBe(true);
      expect(costoPlato(r, { ...base, basicosEnCasa: false }).enCasa).toEqual([]);
    }
  });
});

describe("ya lo tengo", () => {
  it("saca el producto del total, de lo usado y de las secciones", () => {
    const ids = ["seco-pollo", "seco-carne"];
    const antes = calcularCompra(ids, base);
    const c = calcularCompra(ids, base, ["arroz", "no-esta-en-la-lista"]);
    expect(c.yaTengo.map((l) => l.ingrediente.id)).toEqual(["arroz"]);
    expect(c.centavosTotal).toBe(antes.centavosTotal - 279);
    expect(c.centavosUsados + c.centavosSobrantes).toBe(c.centavosTotal);
    expect(c.secciones.flatMap((s) => s.lineas).some((l) => l.ingrediente.id === "arroz")).toBe(false);
  });

  it("los básicos en casa no se duplican como producto que ya se tiene", () => {
    const c = calcularCompra(["seco-pollo"], base, ["sal"]);
    expect(c.enCasa.some((l) => l.ingrediente.id === "sal")).toBe(true);
    expect(c.yaTengo).toEqual([]);
  });

  it("cuenta al buscar un cambio que entre en el presupuesto", () => {
    const p = plan(base);
    const todo = calcularCompra(platosDe(p), base).secciones.flatMap((s) => s.lineas.map((l) => l.ingrediente.id));
    const prefs = { ...base, presupuesto: 15 };
    const nuevo = cambiarPlato(p, 0, "segundo", prefs, azarFijo(3), todo)!;
    expect(calcularCompra(platosDe(nuevo), prefs, todo).centavosTotal).toBeLessThanOrEqual(1500);
  });
});

describe("fijar platos", () => {
  const con = (p: Plan, ...fijados: Plan["fijados"]): Plan => ({ ...p, fijados });
  const otro = (previo: Plan, prefs: Preferencias, semilla = 9) => {
    const r = armarMenu(prefs, azarFijo(semilla), { previo });
    if (!r.ok) throw new Error("sin menú");
    return r.plan;
  };

  it("conserva los fijados en su día y cambia los demás", () => {
    for (let s = 0; s < 6; s++) {
      const p = con(plan(base, s), "1:sopa", "3:segundo");
      const n = otro(p, base, s + 50);
      expect(n.dias[1]!.sopa).toBe(p.dias[1]!.sopa);
      expect(n.dias[3]!.segundo).toBe(p.dias[3]!.segundo);
      expect(n.fijados).toEqual(p.fijados);
      expect(n.soltados).toEqual([]);
      expect(new Set(platosDe(n)).size).toBe(10);
      const previos = new Set(platosDe(p));
      expect(platosDe(n).filter((id) => previos.has(id)).length).toBeLessThanOrEqual(5);
    }
  });

  it("suelta y avisa los que contienen algo que ahora se evita", () => {
    const p = { ...plan(base) };
    p.dias = p.dias.with(0, { ...p.dias[0]!, segundo: "seco-pollo" });
    const n = otro(con(p, "0:segundo", "2:sopa"), { ...base, evitar: ["pollo"] });
    expect(n.soltados).toContain("seco-pollo");
    expect(n.fijados).not.toContain("0:segundo");
    for (const id of platosDe(n)) expect(contiene(receta(id)).has("pollo")).toBe(false);
  });

  it("suelta los que quedan fuera al quitar la sopa o acortar la semana", () => {
    const largo = plan({ ...base, dias: 7, presupuesto: 100 });
    const n = otro(con(largo, "0:sopa", "6:segundo", "1:segundo"), { ...base, conSopa: false });
    expect(n.soltados.sort()).toEqual([largo.dias[0]!.sopa!, largo.dias[6]!.segundo].sort());
    expect(n.fijados).toEqual(["1:segundo"]);
    expect(n.dias).toHaveLength(5);
  });

  it("con todo fijado devuelve el mismo menú", () => {
    const p = plan(base);
    const todos = p.dias.flatMap((_, i) => [`${i}:sopa`, `${i}:segundo`] as Plan["fijados"]);
    expect(otro(con(p, ...todos), base).dias).toEqual(p.dias);
  });

  it("conserva los fijados aunque el presupuesto no alcance o queden pocos platos", () => {
    const evitar: Evitable[] = ["cerdo", "res", "pollo", "pescado", "mariscos", "lacteos"];
    const prefs: Preferencias = { ...base, dias: 7, presupuesto: 5, conSopa: false, evitar };
    const p = con(plan(prefs), "4:segundo");
    const n = otro(p, prefs);
    expect(n.dias[4]!.segundo).toBe(p.dias[4]!.segundo);
    expect(n.dias).toHaveLength(7);
  });

  it("cambiar otro plato no pierde los fijados", () => {
    const p = con(plan(base), "0:sopa");
    expect(cambiarPlato(p, 1, "segundo", base, azarFijo(1))!.fijados).toEqual(["0:sopa"]);
  });
});

describe("menos frescos sin usar", () => {
  const proteinas = (ids: string[]) =>
    new Set(ids.flatMap((id) => [...contiene(receta(id))]).filter((e) => ["cerdo", "res", "pollo", "pescado", "mariscos"].includes(e))).size;

  it.each([[1, 45], [2, 55], [4, 65]] as const)("para %i personas baja lo que sobra sin perder variedad ni salirse", (personas, presupuesto) => {
    const prefs = { ...base, personas, presupuesto };
    let sin = 0;
    let con = 0;
    for (let s = 0; s < 10; s++) {
      const menu = (margen?: number) => {
        const r = armarMenu(prefs, azarFijo(s), { margen });
        if (!r.ok) throw new Error("sin menú");
        return platosDe(r.plan);
      };
      const a = menu(0);
      const b = menu();
      expect(new Set(b).size).toBe(b.length);
      expect(proteinas(b)).toBeGreaterThanOrEqual(proteinas(a));
      expect(total(b, prefs)).toBeLessThanOrEqual(presupuesto * 100);
      sin += sobranteFresco(a, prefs);
      con += sobranteFresco(b, prefs);
    }
    expect(con).toBeLessThan(sin);
  });
});
