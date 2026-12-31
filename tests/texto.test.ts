import { describe, expect, it } from "vitest";
import * as formato from "@/lib/formato";
import { escalarPaso } from "@/lib/pasos";

const { dolares } = formato;
const simple = (s: string) => s.replaceAll("\u00a0", " ");
const cantidad = (...a: Parameters<typeof formato.cantidad>) => simple(formato.cantidad(...a));
const medidaCocina = (...a: Parameters<typeof formato.medidaCocina>) => simple(formato.medidaCocina(...a));

describe("escalarPaso", () => {
  it("ajusta agua y porciones, pero no los tiempos", () => {
    expect(escalarPaso("Agrega 1,8 litros de agua. Cocina 20 minutos.", 0.5)).toBe("Agrega 900 ml de agua. Cocina 20 minutos.");
    expect(escalarPaso("Cocina con 800 ml de agua por 20 minutos.", 1.5)).toBe("Cocina con 1200 ml de agua por 20 minutos.");
    expect(escalarPaso("Añade 2 litros de agua", 0.5)).toBe("Añade 1 litro de agua");
    expect(escalarPaso("Forma 12 bolas", 0.25)).toBe("Forma 3 bolas");
    expect(escalarPaso("Usa 4 hojas dobles de aluminio", 0.25)).toBe("Usa 1 hoja doble de aluminio");
    expect(escalarPaso("Retira 5 minutos", 2)).toBe("Retira 5 minutos");
  });
  it("no cambia nada con el número original de porciones", () => {
    expect(escalarPaso("Añade 1 litro de agua", 1)).toBe("Añade 1 litro de agua");
  });
});

describe("formato", () => {
  it("muestra dinero y cantidades legibles", () => {
    expect(dolares(1050)).toBe("$10,50");
    expect(cantidad(1500, "g")).toBe("1,5 kg");
    expect(cantidad(500, "ml")).toBe("500 ml");
    expect(cantidad(0.5, "atado")).toBe("½ atado");
    expect(cantidad(1.25, "atado")).toBe("1 ¼ atados");
    expect(cantidad(0.1, "atado")).toBe("unas ramas");
    expect(cantidad(4, "unidad")).toBe("4 unidades");
  });
  it("usa medidas de cocina", () => {
    expect(medidaCocina("ajo", 12, "g")).toBe("3 dientes");
    expect(medidaCocina("aceite", 15, "ml")).toBe("1 cda.");
    expect(medidaCocina("sal", 3, "g")).toBe("½ cdta.");
    expect(medidaCocina("arroz", 400, "g")).toBe("400 g");
  });
});

describe("fechas de precios", () => {
  it("avisa solo después de 30 días", () => {
    expect(formato.precioVencido("2026-12-23", "2026-12-31")).toBe(false);
    expect(formato.precioVencido("2026-12-23", "2027-01-22")).toBe(false);
    expect(formato.precioVencido("2026-12-23", "2027-01-23")).toBe(true);
  });
  it("escribe la fecha corta", () => {
    expect(simple(formato.fechaCorta("2026-12-23"))).toBe("23 dic 2026");
    expect(simple(formato.fechaCorta("2027-01-05"))).toBe("5 ene 2027");
  });
  it("usa el día de Ecuador, no el de Londres", () => {
    expect(formato.hoyEnEcuador(new Date("2027-01-23T03:00:00Z"))).toBe("2027-01-22");
  });
});

describe("productos y montos", () => {
  it("no grita los nombres de Tía", () => {
    expect(formato.nombreProducto("ALAS DE POLLO 500 G/5 UNI")).toBe("Alas de Pollo 500 g/5 uni");
    expect(formato.nombreProducto("CHORIZO CRIOLLO TA'RIKO 350 G")).toBe("Chorizo Criollo Ta'riko 350 g");
  });
  it("muestra montos sin signo y sin esconder los muy pequeños", () => {
    expect(formato.monto(427)).toBe("4,27");
    expect(formato.monto(0)).toBe("< 0,01");
  });
});
