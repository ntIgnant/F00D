"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useEstado } from "@/lib/almacen";

/** Abre la página de inicio sin pasar a Semana, para poder revisarla con un menú guardado. */
export const RUTA_VER_INICIO = "/?ver=inicio";

/** Quien ya tiene menú no necesita la página de inicio ni el cuestionario. */
export function useIrASemana() {
  const router = useRouter();
  const estado = useEstado();
  const tieneMenu = Boolean(estado?.plan);
  useEffect(() => {
    const revisando = window.location.pathname + window.location.search === RUTA_VER_INICIO;
    if (tieneMenu && !revisando) router.replace("/menu");
  }, [tieneMenu, router]);
  return { estado, tieneMenu };
}

export function IrASemana() {
  useIrASemana();
  return null;
}
