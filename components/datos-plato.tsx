"use client";

import { Icono } from "@/components/icono";
import { alternarFavorito, useEstado } from "@/lib/almacen";
import type { Receta } from "@/lib/datos";
import type { Preferencias } from "@/lib/filtros";
import { NOMBRE_REGION, dolares } from "@/lib/formato";
import { caloriasPorPorcion, centavosPlato } from "@/lib/menu";

/** Precio por persona de un plato: la parte proporcional que usa. */
export function PrecioPersona({ r, prefs }: { r: Receta; prefs: Pick<Preferencias, "personas" | "basicosEnCasa"> }) {
  return (
    <p className="shrink-0 text-right">
      <span className="block font-ticket text-xl font-bold tabular-nums">
        {dolares(Math.round(centavosPlato(r, prefs) / prefs.personas))}
      </span>
      <span className="block text-sm text-tinta-suave">por persona, est.</span>
    </p>
  );
}

export function Resumen({ r }: { r: Receta }) {
  return (
    <p className="text-base text-tinta-suave">
      {r.minutos} min, {NOMBRE_REGION[r.region]}, unas {caloriasPorPorcion(r)} kcal
    </p>
  );
}

export function BotonFavorito({ r, className = "" }: { r: Receta; className?: string }) {
  const guardado = useEstado()?.favoritos.includes(r.id) ?? false;
  return (
    <button
      type="button"
      onClick={() => alternarFavorito(r.id)}
      aria-label={guardado ? `Quitar ${r.nombre} de favoritos` : `Guardar ${r.nombre} en favoritos`}
      className={`grid size-11 shrink-0 place-items-center rounded-[4px] hover:text-azul ${guardado ? "text-azul" : ""} ${className}`}
    >
      <Icono nombre="favorito" lleno={guardado} />
    </button>
  );
}
