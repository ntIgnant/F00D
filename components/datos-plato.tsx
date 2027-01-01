"use client";

import { BotonRedondo } from "@/components/tarjeta-plato";
import { alternarFavorito, useEstado } from "@/lib/almacen";
import type { Receta } from "@/lib/datos";
import type { Preferencias } from "@/lib/filtros";
import { NOMBRE_REGION, dolares } from "@/lib/formato";
import { caloriasPorPorcion, centavosPlato } from "@/lib/menu";

/** Precio por persona de un plato: la parte proporcional que usa. */
export function PrecioPersona({ r, prefs }: { r: Receta; prefs: Pick<Preferencias, "personas" | "basicosEnCasa"> }) {
  return (
    <p className="mt-1 shrink-0 sm:mt-0 sm:text-right">
      <span className="font-ticket text-xl sm:block font-bold tabular-nums">
        {dolares(Math.round(centavosPlato(r, prefs) / prefs.personas))}
      </span>{" "}
      <span className="text-sm text-tinta-suave sm:block">por persona, est.</span>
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

export function BotonFavorito({ r }: { r: Receta }) {
  const guardado = useEstado()?.favoritos.includes(r.id) ?? false;
  return (
    <BotonRedondo
      icono="favorito"
      etiqueta={guardado ? `Quitar ${r.nombre} de favoritos` : `Guardar ${r.nombre} en favoritos`}
      titulo={guardado ? "Quitar de favoritos" : "Guardar en favoritos"}
      activo={guardado}
      alTocar={() => alternarFavorito(r.id)}
    />
  );
}
