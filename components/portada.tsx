"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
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
    <div className="mx-auto grid max-w-5xl gap-8 px-5 pt-8 pb-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 lg:pt-16">
      <div>
        <h1 className="text-[2.5rem] leading-[1.05] font-bold sm:text-6xl">Tu almuerzo, con el precio de cada cosa.</h1>
        <p className="mt-4 max-w-md text-lg">
          Arma los almuerzos de tu semana y mira cuánto cuestan antes de salir a comprar.
        </p>
        <Link href="/empezar" className={`${BOTON_PRINCIPAL} mt-6 w-full sm:w-auto`}>
          Armar mi semana
        </Link>
      </div>
      <div>
        <TicketPlato resaltar titulo={EJEMPLO.nombre} costo={COSTO_EJEMPLO} personas={EJEMPLO.porciones} />
        <p className="mt-2 text-base text-tinta-suave">Así se ve el costo de un plato: solo la parte que usa de cada producto.</p>
      </div>
      <Independiente className="lg:col-span-2" />
    </div>
  );
}
