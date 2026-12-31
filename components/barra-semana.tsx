"use client";

import type { Estado } from "@/lib/almacen";
import { dolares } from "@/lib/formato";
import type { Compra } from "@/lib/menu";

export const claveCompra = (id: string, paquetes: number) => `${id}:${paquetes}`;

/** Presupuesto usado y avance de compras, siempre a la vista en Semana y Compras. */
export function BarraSemana({ compra, estado: { prefs, comprados } }: { compra: Compra; estado: Estado }) {
  const presupuesto = Math.round(prefs.presupuesto * 100);
  const lineas = compra.secciones.flatMap((s) => s.lineas);
  const listos = lineas.filter((l) => comprados.includes(claveCompra(l.ingrediente.id, l.paquetes))).length;
  const pasado = compra.centavosTotal > presupuesto;
  return (
    <section aria-label="Presupuesto y compras" className="no-imprimir sticky top-14 z-20 border-b border-corte bg-papel">
      <div className="mx-auto grid max-w-5xl grid-cols-[1.4fr_1fr] gap-5 px-5 py-2">
        <div>
          <p className={`text-[0.9375rem] ${pasado ? "font-bold text-rojo" : ""}`}>
            <mark className="px-1 font-ticket text-lg font-bold text-tinta tabular-nums">{dolares(compra.centavosTotal)}</mark> de{" "}
            <span className="font-ticket tabular-nums">{dolares(presupuesto)}</span>
            {pasado && <span className="sr-only">, pasa del presupuesto</span>}
          </p>
          <Medida parte={compra.centavosTotal / presupuesto} color={pasado ? "bg-rojo" : "bg-azul"} />
        </div>
        <div>
          <p className="flex h-7 items-center text-[0.9375rem]">
            {lineas.length === 0 ? "Nada que comprar" : `${listos} de ${lineas.length} comprados`}
          </p>
          <Medida parte={lineas.length === 0 ? 1 : listos / lineas.length} color="bg-tinta" />
        </div>
      </div>
    </section>
  );
}

function Medida({ parte, color }: { parte: number; color: string }) {
  return (
    <div aria-hidden className="mt-1 h-1.5 bg-mostrador">
      <div className={`h-full ${color}`} style={{ width: `${Math.min(100, parte * 100)}%` }} />
    </div>
  );
}
