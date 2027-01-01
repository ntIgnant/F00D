import { describe, expect, it } from "vitest";
import { precios, receta } from "@/lib/datos";
import { FILAS_INICIO, PLATO_INICIO, SEMANA_EJEMPLO, centavosPorPersona, ejemploSemana, preciosInicio, supermercadosDe } from "@/lib/inicio";
import { costoPlato } from "@/lib/menu";

describe("página de inicio", () => {
  it("muestra los diez productos con precio y enlace a su tienda", () => {
    const lista = preciosInicio();
    expect(lista).toHaveLength(10);
    for (const p of lista) expect(new URL(p.enlace).hostname, p.ingredienteId).toBe("www.tia.com.ec");
  });

  it("no muestra un producto agotado ni uno sin precio", () => {
    const cambiados = precios.map((p) =>
      p.ingredienteId === "arroz" ? { ...p, disponible: false } : p.ingredienteId === "leche" ? { ...p, precioUsd: null } : p,
    );
    const ids = preciosInicio(cambiados).map((p) => p.ingredienteId);
    expect(ids).toHaveLength(8);
    expect(ids).not.toContain("arroz");
    expect(ids).not.toContain("leche");
  });

  it.each([PLATO_INICIO, ...SEMANA_EJEMPLO])("%s tiene foto y el mismo costo que en la app", (id) => {
    const r = receta(id);
    expect(r.foto).toBeTruthy();
    expect(centavosPorPersona(id)).toBe(Math.round(costoPlato(r, { personas: r.porciones, basicosEnCasa: true }).centavos / r.porciones));
  });

  it("la semana de ejemplo cuadra con la lista y cabe en su presupuesto", () => {
    const { compra, presupuesto, lineas } = ejemploSemana();
    expect(lineas.reduce((t, l) => t + l.centavos, 0)).toBe(compra.centavosTotal);
    expect(compra.centavosTotal).toBeLessThan(presupuesto);
  });

  it("las filas no repiten platos y mezclan fotos con ilustraciones", () => {
    const ids = FILAS_INICIO.flat();
    expect(new Set(ids).size).toBe(ids.length);
    for (const fila of FILAS_INICIO) {
      const fotos = fila.filter((id) => receta(id).foto).length;
      expect(fotos).toBeGreaterThan(0);
      expect(fotos).toBeLessThan(fila.length);
      // La fila da la vuelta: la última también queda al lado de la primera.
      fila.forEach((id, n) => expect(receta(id).foto && receta(fila[(n + 1) % fila.length]!).foto).toBeFalsy());
    }
  });

  it("lee de los datos los supermercados disponibles", () => {
    expect(supermercadosDe().map((s) => s.nombre)).toEqual(["Tía"]);
  });
});
