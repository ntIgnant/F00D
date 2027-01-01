import { describe, expect, it } from "vitest";
import { precios, receta } from "@/lib/datos";
import { PLATOS_INICIO, PLATO_INICIO, centavosPorPersona, preciosInicio, supermercadosDe } from "@/lib/inicio";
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

  it.each([PLATO_INICIO, ...PLATOS_INICIO])("%s tiene foto y el mismo costo que en la app", (id) => {
    const r = receta(id);
    expect(r.foto).toBeTruthy();
    expect(centavosPorPersona(id)).toBe(Math.round(costoPlato(r, { personas: r.porciones, basicosEnCasa: true }).centavos / r.porciones));
  });

  it("lee de los datos los supermercados disponibles", () => {
    expect(supermercadosDe().map((s) => s.nombre)).toEqual(["Tía"]);
  });
});
