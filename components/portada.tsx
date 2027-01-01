"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Ilustracion } from "@/components/ilustracion";
import { Independiente } from "@/components/independiente";
import { BOTON_PRINCIPAL } from "@/components/sin-menu";
import { TicketPlato } from "@/components/ticket";
import { useEstado } from "@/lib/almacen";
import { receta } from "@/lib/datos";
import { costoPlato } from "@/lib/menu";

const EJEMPLO = receta("seco-pollo");
const COSTO_EJEMPLO = costoPlato(EJEMPLO, { personas: EJEMPLO.porciones, basicosEnCasa: true });

/** Quien ya tiene menú no necesita la portada ni el cuestionario. */
export function useIrASemana() {
  const router = useRouter();
  const estado = useEstado();
  const tieneMenu = Boolean(estado?.plan);
  useEffect(() => {
    if (tieneMenu) router.replace("/menu");
  }, [tieneMenu, router]);
  return { estado, tieneMenu };
}

export function Portada() {
  useIrASemana();
  return (
    <div className="min-h-[calc(100dvh-3.5rem)] overflow-hidden bg-hoja">
      <div className="mx-auto grid max-w-6xl gap-x-16 px-5 pt-6 pb-10 lg:min-h-[calc(100dvh-3.5rem)] lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[1fr_auto] lg:items-center lg:px-8">
        <div>
          <h1 className="ancha text-[2.75rem] leading-[0.98] sm:text-7xl lg:text-6xl xl:text-[4.25rem]">Tu almuerzo, con el precio de cada cosa.</h1>
          <p className="mt-5 max-w-md text-xl">
            Arma los almuerzos de tu semana y mira cuánto cuestan antes de salir a comprar.
          </p>
          <Link href="/empezar" className={`${BOTON_PRINCIPAL} mt-6 w-full sm:w-auto`}>
            Armar mi semana
          </Link>
        </div>
        <div className="mx-auto w-full max-w-md">
          <div className="relative py-32">
            <Ilustracion dibujo="choclo" className="absolute -top-2 -right-10 w-64 sm:-right-24 sm:w-80" />
            <Ilustracion dibujo="huevo" className="absolute top-2 -left-16 w-52 sm:-left-28 sm:w-64" />
            <Ilustracion dibujo="pescado" className="absolute bottom-3 -left-16 w-64 sm:-left-32 sm:w-80" />
            <Ilustracion dibujo="zapallo" className="absolute -right-16 bottom-0 w-52 sm:-right-28 sm:w-72" />
            <div className="relative">
              <TicketPlato resaltar titulo={EJEMPLO.nombre} costo={COSTO_EJEMPLO} personas={EJEMPLO.porciones} />
            </div>
          </div>
        </div>
        <div className="space-y-1 lg:col-span-2 lg:flex lg:justify-between lg:gap-8 lg:space-y-0">
          <Independiente />
          <p className="text-base">En el ticket: solo la parte que el plato usa de cada producto.</p>
        </div>
      </div>
    </div>
  );
}
