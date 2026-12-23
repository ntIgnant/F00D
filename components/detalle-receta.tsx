"use client";

import Link from "next/link";
import { useState } from "react";
import { Plato } from "@/components/plato";
import { useEstado } from "@/lib/almacen";
import { type Receta, fechaPrecios, ingrediente } from "@/lib/datos";
import { NOMBRE_REGION, dolares, fechaLarga, medidaCocina } from "@/lib/formato";
import { caloriasPorPorcion, centavosPlato } from "@/lib/menu";
import { escalarPaso } from "@/lib/pasos";

export function DetalleReceta({ receta: r }: { receta: Receta }) {
  const estado = useEstado();
  const [elegidas, setElegidas] = useState<number | null>(null);
  const personas = elegidas ?? estado?.prefs.personas ?? r.porciones;
  const factor = personas / r.porciones;
  const costo = centavosPlato(r, { personas, basicosEnCasa: estado?.prefs.basicosEnCasa ?? true });

  return (
    <article className="pb-12">
      <div className="bg-maiz">
        <div className="mx-auto grid max-w-5xl items-center gap-6 px-5 py-8 sm:grid-cols-[1fr_auto] sm:py-10">
          <div>
            <h1 className="font-rotulo text-5xl leading-none sm:text-6xl">{r.nombre}</h1>
            <p className="mt-4 max-w-lg">{r.descripcion}</p>
          </div>
          <Plato receta={r} className="w-44 justify-self-center sm:w-56" />
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-b-2 border-brote py-6 sm:grid-cols-4">
          <Dato nombre="Tiempo" valor={`${r.minutos} min`} />
          <Dato nombre="Región" valor={NOMBRE_REGION[r.region]} />
          <Dato nombre="Por porción" valor={`Unas ${caloriasPorPorcion(r)} kcal`} />
          <Dato nombre="Costo estimado" valor={dolares(costo)} />
        </dl>
        <div className="grid gap-10 pt-8 lg:grid-cols-[20rem_1fr] lg:gap-14">
          <section aria-labelledby="ingredientes">
            <h2 id="ingredientes" className="font-rotulo text-3xl text-hoja">
              Ingredientes
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <Paso texto="−" etiqueta="Una persona menos" inactivo={personas <= 1} alTocar={() => setElegidas(personas - 1)} />
              <span aria-live="polite" className="min-w-28 text-center font-bold">
                {personas} {personas === 1 ? "persona" : "personas"}
              </span>
              <Paso texto="+" etiqueta="Una persona más" inactivo={personas >= 6} alTocar={() => setElegidas(personas + 1)} />
            </div>
            <ul className="mt-4">
              {r.ingredientes.map(({ id, cantidad }) => {
                const i = ingrediente(id);
                return (
                  <li key={id} className="flex justify-between gap-4 border-b-2 border-brote py-2">
                    <span>{i.nombre}</span>
                    <span className="shrink-0 font-bold">{medidaCocina(id, cantidad * factor, i.unidadBase)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-base">
              Costo según precios de Tía al {fechaLarga(fechaPrecios)}. Cuenta solo lo que usa la receta. Las calorías son
              aproximadas.
            </p>
          </section>
          <section aria-labelledby="preparacion">
            <h2 id="preparacion" className="font-rotulo text-3xl text-hoja">
              Preparación
            </h2>
            {factor !== 1 && (
              <p className="mt-3 text-base">
                Las cantidades están ajustadas. Los tiempos son para {r.porciones} porciones y pueden variar un poco.
              </p>
            )}
            <ol className="mt-4 space-y-5">
              {r.pasos.map((p, n) => (
                <li key={n} className="grid grid-cols-[2.5rem_1fr] gap-3">
                  <span aria-hidden className="font-rotulo text-3xl leading-none text-cebolla">
                    {n + 1}
                  </span>
                  <p className="max-w-[60ch]">{escalarPaso(p, factor)}</p>
                </li>
              ))}
            </ol>
            <Link href="/menu" className="mt-8 inline-flex min-h-11 items-center font-bold text-hoja underline underline-offset-4">
              Volver al menú
            </Link>
          </section>
        </div>
      </div>
    </article>
  );
}

function Dato({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <div>
      <dt className="text-base">{nombre}</dt>
      <dd className="text-xl font-bold">{valor}</dd>
    </div>
  );
}

function Paso(p: { texto: string; etiqueta: string; inactivo: boolean; alTocar: () => void }) {
  return (
    <button
      type="button"
      onClick={p.alTocar}
      disabled={p.inactivo}
      aria-label={p.etiqueta}
      className="size-11 rounded-md border-2 border-hoja bg-white text-2xl leading-none font-bold text-hoja hover:bg-brote disabled:cursor-not-allowed disabled:opacity-35"
    >
      {p.texto}
    </button>
  );
}
