"use client";

import Link from "next/link";
import { useState } from "react";
import { FotoPlato } from "@/components/foto-plato";
import { BOTON } from "@/components/sin-menu";
import { TicketPlato } from "@/components/ticket";
import { useEstado } from "@/lib/almacen";
import type { Receta } from "@/lib/datos";
import { NOMBRE_REGION } from "@/lib/formato";
import { caloriasPorPorcion, costoPlato } from "@/lib/menu";
import { escalarPaso } from "@/lib/pasos";

export function DetalleReceta({ receta: r }: { receta: Receta }) {
  const estado = useEstado();
  const [elegidas, setElegidas] = useState<number | null>(null);
  const personas = elegidas ?? estado?.prefs.personas ?? r.porciones;
  const factor = personas / r.porciones;
  const costo = costoPlato(r, { personas, basicosEnCasa: estado?.prefs.basicosEnCasa ?? true });

  return (
    <article className="mx-auto max-w-5xl px-5 pt-8 pb-12 lg:pt-12">
      <FotoPlato receta={r} principal />
      <h1 className="text-[2rem] leading-[1.1] font-bold sm:text-4xl">{r.nombre}</h1>
      <p className="mt-3 max-w-[60ch]">{r.descripcion}</p>
      <p className="mt-2 text-tinta-suave">
        {r.minutos} min, {NOMBRE_REGION[r.region]}, unas {caloriasPorPorcion(r)} kcal por porción
      </p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[24rem_1fr] lg:gap-14">
        <section aria-labelledby="ingredientes">
          <h2 id="ingredientes" className="text-2xl leading-tight font-bold">
            Ingredientes y costo
          </h2>
          <div className="my-4 flex items-center gap-3">
            <Paso texto="−" etiqueta="Una persona menos" inactivo={personas <= 1} alTocar={() => setElegidas(personas - 1)} />
            <span aria-live="polite" className="min-w-28 text-center font-bold">
              {personas} {personas === 1 ? "persona" : "personas"}
            </span>
            <Paso texto="+" etiqueta="Una persona más" inactivo={personas >= 6} alTocar={() => setElegidas(personas + 1)} />
          </div>
          <TicketPlato completo resaltar titulo={r.nombre} costo={costo} personas={personas} />
          <p className="mt-3 text-base text-tinta-suave">
            Cuenta solo la parte que usa la receta; en la tienda pagas paquetes completos. Las calorías son aproximadas.
          </p>
        </section>
        <section aria-labelledby="preparacion">
          <h2 id="preparacion" className="text-2xl leading-tight font-bold">
            Preparación
          </h2>
          {factor !== 1 && (
            <p className="mt-3 text-base text-tinta-suave">
              Las cantidades están ajustadas. Los tiempos son para {r.porciones} porciones y pueden variar un poco.
            </p>
          )}
          <ol className="mt-4 space-y-5">
            {r.pasos.map((p, n) => (
              <li key={n} className="grid grid-cols-[2rem_1fr] gap-3">
                <span aria-hidden className="text-2xl leading-tight font-bold">
                  {n + 1}
                </span>
                <p className="max-w-[60ch]">{escalarPaso(p, factor)}</p>
              </li>
            ))}
          </ol>
          <Link href="/menu" className="mt-8 inline-flex min-h-11 items-center font-bold text-azul underline underline-offset-4">
            Volver al menú
          </Link>
        </section>
      </div>
    </article>
  );
}

function Paso(p: { texto: string; etiqueta: string; inactivo: boolean; alTocar: () => void }) {
  return (
    <button type="button" onClick={p.alTocar} disabled={p.inactivo} aria-label={p.etiqueta} className={`${BOTON} size-11 px-0 text-2xl leading-none`}>
      {p.texto}
    </button>
  );
}
