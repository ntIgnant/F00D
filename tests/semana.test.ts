import { describe, expect, it } from "vitest";
import { receta } from "@/lib/datos";
import { PREFERENCIAS_INICIALES as prefs } from "@/lib/filtros";
import { type Lugar, type Plan, compraDe, platosDe } from "@/lib/menu";
import { cocinar, descocinar, faltante, ponerEnDia, reemplazar, sobrantesDe, sumarADespensa } from "@/lib/semana";

const plan: Plan = {
  dias: [
    { sopa: "locro-papa", segundo: "seco-pollo", merienda: null },
    { sopa: "repe", segundo: "seco-carne", merienda: null },
    { sopa: "sopa-lenteja", segundo: "guatita", merienda: null },
  ],
  descartados: [], fijados: [], soltados: [], cocinados: {}, buscado: false,
};
const L = (s: string) => s as Lugar;

describe("cocinar", () => {
  it("resta lo que usa el plato, sin pasar de lo que hay", () => {
    const c = cocinar({ plan, despensa: { arroz: 1000, tomate: 100, quinua: 50 } }, L("0:segundo"), 4);
    expect(c.despensa).toEqual({ arroz: 600, quinua: 50 });
    expect(c.plan.cocinados["0:segundo"]).toEqual({ arroz: 400, tomate: 100 });
  });

  it("resta una sola vez y devuelve justo lo que restó", () => {
    const inicio = { arroz: 1000, tomate: 100 };
    const una = cocinar({ plan, despensa: inicio }, L("0:segundo"), 4);
    expect(cocinar(una, L("0:segundo"), 4)).toEqual(una);
    const vuelta = descocinar(una, L("0:segundo"));
    expect(vuelta).toEqual({ plan, despensa: inicio });
    expect(descocinar(vuelta, L("0:segundo"))).toEqual(vuelta);
  });

  it("devuelve lo mismo aunque cambien las personas o la despensa", () => {
    const una = cocinar({ plan, despensa: { arroz: 1000 } }, L("0:segundo"), 2);
    expect(una.despensa.arroz).toBe(800);
    expect(descocinar({ ...una, despensa: { arroz: 50 } }, L("0:segundo")).despensa.arroz).toBe(250);
  });

  it("no cambia la compra de la semana, plato a plato", () => {
    let c = { plan, despensa: { arroz: 900, tomate: 300, "papa-chola": 1500, ajo: 5, cilantro: 0.5 } as Record<string, number> };
    const antes = compraDe(c.plan, prefs, c.despensa);
    for (const l of ["0:sopa", "0:segundo", "1:sopa", "1:segundo", "2:sopa", "2:segundo"]) {
      c = cocinar(c, L(l), 4);
      const ahora = compraDe(c.plan, prefs, c.despensa);
      expect(ahora.centavosTotal).toBe(antes.centavosTotal);
      expect(ahora.centavosDespensa).toBe(antes.centavosDespensa);
      expect(Object.values(c.despensa).every((n) => n > 0)).toBe(true);
    }
  });

  it("no hace nada en un lugar vacío", () => {
    expect(cocinar({ plan, despensa: { arroz: 5 } }, L("0:merienda"), 4)).toEqual({ plan, despensa: { arroz: 5 } });
  });
});

describe("ya lo tengo y sobrantes", () => {
  it("agrega solo lo que falta y lo saca de la compra", () => {
    const despensa = { arroz: 300 };
    const compra = compraDe(plan, prefs, despensa);
    expect(faltante(compra, "arroz")).toBe(900);
    const nueva = sumarADespensa(despensa, { arroz: faltante(compra, "arroz") });
    expect(compraDe(plan, prefs, nueva).yaTengo.map((l) => l.ingrediente.id)).toEqual(["arroz"]);
  });

  it("solo cuenta sobrantes de lo comprado", () => {
    const compra = compraDe(plan, prefs, {});
    expect(sobrantesDe(compra, (id) => id === "arroz")).toEqual([{ id: "arroz", cantidad: 800 }]);
    expect(sobrantesDe(compra, () => false)).toEqual([]);
  });
});

describe("poner platos a mano", () => {
  it("pone el plato, lo fija y recuerda el anterior", () => {
    const n = ponerEnDia(plan, "churrasco", 1);
    expect(n.dias[1]!.segundo).toBe("churrasco");
    expect(n.fijados).toEqual(["1:segundo"]);
    expect(n.descartados).toEqual(["seco-carne"]);
  });

  it("si ya estaba en otro día los intercambia, con sus fijados", () => {
    const n = ponerEnDia({ ...plan, fijados: [L("1:segundo")] }, "seco-pollo", 1);
    expect(n.dias.map((d) => d.segundo)).toEqual(["seco-carne", "seco-pollo", "guatita"]);
    expect([...n.fijados].sort()).toEqual(["0:segundo", "1:segundo"]);
    expect(platosDe(n).sort()).toEqual(platosDe(plan).sort());
  });

  it("no toca un plato cocinado", () => {
    const cocinado = cocinar({ plan, despensa: {} }, L("1:segundo"), 4).plan;
    expect(ponerEnDia(cocinado, "churrasco", 1)).toEqual(cocinado);
    expect(reemplazar(cocinado, L("1:segundo"), "churrasco")).toEqual(cocinado);
    const repetido = ponerEnDia(cocinado, "seco-carne", 0);
    expect(repetido.dias.map((d) => d.segundo)).toEqual(["seco-carne", "seco-carne", "guatita"]);
  });

  it("no crea un tipo de plato que la semana no lleva", () => {
    const sinSopa = { ...plan, dias: plan.dias.map((d) => ({ ...d, sopa: null })) };
    expect(ponerEnDia(sinSopa, "repe", 0)).toEqual(sinSopa);
    expect(receta("repe").tipo).toBe("sopa");
  });
});
