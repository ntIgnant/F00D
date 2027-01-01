import { describe, expect, it } from "vitest";
import { type Estado, leerEstado } from "@/lib/almacen";
import { PREFERENCIAS_INICIALES } from "@/lib/filtros";
import { type Lugar, type Plan, armarMenu, compraDe, platosDe } from "@/lib/menu";
import { claveCompra, cocinar } from "@/lib/semana";
import {
  MAX_PASADAS, alDia, cambiosDe, despensaLibre, empezarSemana, lunesDe, lunesPara, planDePasada, semanaDe, sumarDias, terminada,
} from "@/lib/semanas";

const plan = (sopa: string, segundo: string): Plan => ({
  dias: [{ sopa, segundo, merienda: null }], descartados: [], fijados: [], soltados: [], cocinados: {}, buscado: true,
});
const A = plan("locro-papa", "seco-pollo");
const B = plan("repe", "churrasco");
const estado = (c: Partial<Estado> = {}): Estado => ({ ...leerEstado(null), plan: A, lunes: "2027-01-04", ...c });

describe("fechas", () => {
  it("encuentra el lunes de cualquier día, también entre años", () => {
    expect(lunesDe("2027-01-04")).toBe("2027-01-04");
    expect(lunesDe("2027-01-10")).toBe("2027-01-04");
    expect(lunesDe("2027-01-01")).toBe("2026-12-28");
    expect(sumarDias("2026-12-28", 7)).toBe("2027-01-04");
  });
  it("un menú armado en fin de semana es para la semana que viene", () => {
    expect(lunesPara("2027-01-08")).toBe("2027-01-04");
    expect(lunesPara("2027-01-09")).toBe("2027-01-11");
    expect(lunesPara("2027-01-10")).toBe("2027-01-11");
  });
});

describe("cambio de semana", () => {
  it("no toca nada hasta el lunes siguiente", () => {
    const e = estado({ siguiente: { plan: B, comprados: [] } });
    for (const hoy of ["2027-01-01", "2027-01-04", "2027-01-10"]) expect(alDia(e, hoy)).toBe(e);
  });

  it("el lunes pasa la próxima a actual y guarda la anterior", () => {
    const e = estado({ siguiente: { plan: B, comprados: ["papa-chola:1"] }, comprados: ["arroz:1"] });
    const n = alDia(e, "2027-01-11");
    expect(n).toMatchObject({ plan: B, comprados: ["papa-chola:1"], lunes: "2027-01-11", siguiente: null });
    expect(n.pasadas).toEqual([
      { lunes: "2027-01-04", dias: A.dias, personas: 4, centavos: compraDe(A, e.prefs, {}).centavosTotal },
    ]);
    expect(alDia(n, "2027-01-11")).toBe(n);
  });

  it("propone las sobras de lo comprado sin meterlas solas a la despensa", () => {
    const arroz = compraDe(A, PREFERENCIAS_INICIALES, {}).secciones.flatMap((s) => s.lineas).find((l) => l.ingrediente.id === "arroz")!;
    const e = estado({ siguiente: { plan: B, comprados: [] }, comprados: [claveCompra("arroz", arroz.paquetes)] });
    const n = alDia(e, "2027-01-11");
    expect(n.sobrantes).toEqual({ arroz: Math.round(arroz.sobra) });
    expect(n.despensa).toEqual({});
  });

  it("sin próxima semana conserva el menú y avisa que terminó", () => {
    const e = estado();
    expect(alDia(e, "2027-02-20")).toBe(e);
    expect(terminada(e, "2027-01-10")).toBe(false);
    expect(terminada(e, "2027-01-11")).toBe(true);
  });

  it("quien vuelve semanas después encuentra su última semana, no una vacía", () => {
    const n = alDia(estado({ siguiente: { plan: B, comprados: [] } }), "2027-03-01");
    expect(n).toMatchObject({ plan: B, lunes: "2027-01-11", siguiente: null });
    expect(terminada(n, "2027-03-01")).toBe(true);
  });

  it("guarda solo las últimas ocho", () => {
    const vieja = { lunes: "2026-11-02", dias: B.dias, personas: 2, centavos: 100 };
    const e = estado({ siguiente: { plan: B, comprados: [] }, pasadas: Array.from({ length: MAX_PASADAS }, () => vieja) });
    const { pasadas } = alDia(e, "2027-01-11");
    expect(pasadas).toHaveLength(MAX_PASADAS);
    expect(pasadas[0]!.lunes).toBe("2027-01-04");
  });
});

describe("empezar otra semana", () => {
  it("el mismo lunes no guarda un menú que no se usó", () => {
    expect(empezarSemana(estado(), B, "2027-01-05")).toMatchObject({ plan: B, lunes: "2027-01-04", pasadas: [], comprados: [] });
  });
  it("guarda el anterior si ya se cocinó algo o si su semana pasó", () => {
    const cocinado = cocinar({ plan: A, despensa: {} }, "0:sopa" as Lugar, 4).plan;
    expect(empezarSemana(estado({ plan: cocinado }), B, "2027-01-05").pasadas).toHaveLength(1);
    expect(empezarSemana(estado(), B, "2027-01-20")).toMatchObject({ lunes: "2027-01-18", pasadas: [{ lunes: "2027-01-04" }] });
  });
  it("en fin de semana no pisa la próxima que ya estaba armada", () => {
    const n = empezarSemana(estado({ siguiente: { plan: B, comprados: [] } }), plan("repe", "guatita"), "2027-01-09");
    expect(n.lunes).toBe("2027-01-04");
    expect(n.siguiente?.plan).toBe(B);
  });
});

describe("próxima semana", () => {
  it("solo cuenta con la despensa que esta semana no va a usar", () => {
    const e = estado({ despensa: { arroz: 1000, quinua: 300 } });
    expect(despensaLibre(e)).toEqual({ arroz: 600, quinua: 300 });
    const listo = cocinar({ plan: A, despensa: e.despensa }, "0:segundo" as Lugar, 4);
    expect(despensaLibre({ ...e, ...listo })).toEqual({ arroz: 600, quinua: 300 });
    expect(despensaLibre(estado({ despensa: { arroz: 100 } }))).toEqual({});
  });
  it("cambiar la próxima no toca la actual", () => {
    const e = estado({ siguiente: { plan: B, comprados: ["x:1"] } });
    expect(cambiosDe(e, "proxima", { plan: A })).toEqual({ siguiente: { plan: A, comprados: ["x:1"] } });
    expect(cambiosDe(e, "actual", { plan: B })).toEqual({ plan: B });
    expect(semanaDe(e, "proxima").plan).toBe(B);
    expect(semanaDe(estado(), "proxima").plan).toBeNull();
  });
  it("procura no repetir los platos de esta semana", () => {
    const prefs = { ...PREFERENCIAS_INICIALES, presupuesto: 150 };
    const una = armarMenu(prefs, Math.random);
    if (!una.ok) throw new Error();
    const antes = new Set(platosDe(una.plan));
    const otra = armarMenu(prefs, Math.random, { recientes: [...antes] });
    if (!otra.ok) throw new Error();
    expect(platosDe(otra.plan).filter((id) => antes.has(id)).length).toBeLessThanOrEqual(1);
  });
  it("repetir una semana respeta lo que ahora se evita", () => {
    const pasada = { lunes: "2026-12-07", dias: A.dias, personas: 4, centavos: 1 };
    const prefs = { ...PREFERENCIAS_INICIALES, evitar: ["pollo" as const] };
    const r = armarMenu(prefs, Math.random, { previo: planDePasada(pasada), conservar: "todo" });
    if (!r.ok) throw new Error();
    expect(r.plan.dias[0]!.sopa).toBe("locro-papa");
    expect(platosDe(r.plan)).not.toContain("seco-pollo");
    expect(r.plan.soltados).toEqual(["seco-pollo"]);
  });
});

describe("datos guardados", () => {
  const viejo = JSON.stringify({
    prefs: { personas: 2, presupuesto: 40, dias: 5, conSopa: true, region: "todas", evitar: [], basicosEnCasa: true },
    plan: { dias: [{ sopa: "locro-papa", segundo: "seco-pollo" }], descartados: [] }, comprados: ["arroz:1"], despensa: { arroz: 10 },
  });
  it("un menú sin fecha se conserva y recibe su semana", () => {
    const e = leerEstado(viejo);
    expect(e).toMatchObject({ lunes: null, siguiente: null, pasadas: [], sobrantes: {} });
    const n = alDia(e, "2027-01-01");
    expect(n).toEqual({ ...e, lunes: "2026-12-28" });
  });
  it("vuelve a leer igual la próxima semana y las pasadas", () => {
    const e = alDia(estado({ siguiente: { plan: B, comprados: ["x:1"] }, sobrantes: { arroz: 5 } }), "2027-01-11");
    const f = { ...e, siguiente: { plan: A, comprados: ["y:2"] } };
    expect(leerEstado(JSON.stringify(f))).toEqual(f);
  });
  it("una semana pasada o próxima dañada no borra lo demás", () => {
    const buena = { lunes: "2026-12-07", dias: A.dias, personas: 4, centavos: 1 };
    const mala = { ...buena, dias: [{ sopa: "ya-no-existe", segundo: null, merienda: null }] };
    const e = leerEstado(JSON.stringify({ ...estado(), pasadas: [mala, buena], siguiente: { plan: 3 } }));
    expect(e.plan).toEqual(A);
    expect(e.pasadas).toEqual([buena]);
    expect(e.siguiente).toBeNull();
  });
});
