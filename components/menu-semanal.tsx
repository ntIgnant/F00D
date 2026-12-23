"use client";

import Link from "next/link";
import { useState } from "react";
import { Cartel } from "@/components/cartel";
import { Plato } from "@/components/plato";
import { CLASE_BOTON, Cargando, SinMenu } from "@/components/sin-menu";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import { type Receta, fechaPrecios, receta } from "@/lib/datos";
import { DIAS, NOMBRE_REGION, dolares, fechaLarga } from "@/lib/formato";
import { type Plan, armarMenu, calcularCompra, cambiarPlato, centavosPlato, platosDe } from "@/lib/menu";

export function MenuSemanal() {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  if (!estado.plan) return <SinMenu texto="Dinos cuántos son y cuánto quieren gastar para armar la semana." />;
  return <Contenido estado={estado} plan={estado.plan} />;
}

function Contenido({ estado: { prefs }, plan }: { estado: Estado; plan: Plan }) {
  const [aviso, setAviso] = useState("");
  const ids = platosDe(plan);
  const { centavosTotal } = calcularCompra(ids, prefs);
  const diferencia = Math.round(prefs.presupuesto * 100) - centavosTotal;
  const repite = new Set(ids).size < ids.length;

  function cambiar(indice: number, tipo: Receta["tipo"]) {
    const nuevo = cambiarPlato(plan, indice, tipo, prefs);
    if (!nuevo) {
      setAviso("No quedan otros platos con tus preferencias.");
      return;
    }
    guardar({ plan: nuevo });
    const total = calcularCompra(platosDe(nuevo), prefs).centavosTotal;
    setAviso(`${DIAS[indice]}: ahora es ${receta(nuevo.dias[indice]![tipo]!).nombre}. La compra queda en ${dolares(total)}.`);
  }

  function otroMenu() {
    const resultado = armarMenu(prefs);
    if (!resultado.ok) return;
    guardar({ plan: resultado.plan, comprados: [] });
    setAviso("Listo, este es otro menú.");
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-5 pt-8 pb-12 lg:grid-cols-[1fr_20rem] lg:gap-14 lg:pt-12">
      <div className="lg:order-2">
        <div className="lg:sticky lg:top-8">
          <Cartel>
            <p className="font-bold">Compra de la semana</p>
            <p className="font-rotulo text-6xl leading-tight text-cebolla">{dolares(centavosTotal)}</p>
            <p className="text-base">Estimado con precios de Tía al {fechaLarga(fechaPrecios)}</p>
          </Cartel>
          {diferencia >= 0 ? (
            <p className="mt-4 text-center">
              Te sobran <strong>{dolares(diferencia)}</strong> de tu presupuesto de {dolares(prefs.presupuesto * 100)}.
            </p>
          ) : (
            <div role="status" className="mt-4 border-l-4 border-cebolla bg-white px-4 py-3">
              <p className="font-bold text-cebolla">Faltan {dolares(-diferencia)} para cubrir este menú</p>
              <p className="mt-1 text-base">
                Tu presupuesto es de {dolares(prefs.presupuesto * 100)}. Para bajar el costo, cambia algún plato
                {prefs.conSopa ? ", quita la sopa" : ""} o elige menos días en{" "}
                <Link href="/" className="font-bold underline">
                  Preferencias
                </Link>
                .
              </p>
            </div>
          )}
          <Link href="/lista" className={`${CLASE_BOTON} mt-5 w-full`}>
            Ver lista de compras
          </Link>
        </div>
      </div>

      <div>
        <h1 className="font-rotulo text-4xl leading-tight text-hoja sm:text-5xl">Menú de la semana</h1>
        <p className="mt-2">
          Para {prefs.personas} {prefs.personas === 1 ? "persona" : "personas"}. El costo de cada plato cuenta solo lo
          que usa; el total incluye los paquetes completos.
        </p>
        {repite && (
          <p className="mt-4 border-l-4 border-maiz bg-white px-4 py-3">
            Con los alimentos que evitas no hay suficientes platos distintos, así que algunos se repiten.
          </p>
        )}
        <ol className="mt-6">
          {plan.dias.map((dia, i) => (
            <li key={DIAS[i]} className="border-t-2 border-brote py-5">
              <h2 className="font-rotulo text-2xl text-cebolla">{DIAS[i]}</h2>
              <div className="mt-3 space-y-5">
                {dia.sopa && <Fila r={receta(dia.sopa)} prefs={prefs} dia={DIAS[i]!} alCambiar={() => cambiar(i, "sopa")} />}
                <Fila r={receta(dia.segundo)} prefs={prefs} dia={DIAS[i]!} alCambiar={() => cambiar(i, "segundo")} />
              </div>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={otroMenu}
          className="min-h-13 w-full rounded-lg border-2 border-hoja px-6 text-lg font-bold text-hoja hover:bg-brote"
        >
          Armar otro menú
        </button>
      </div>

      <div role="status" className="no-imprimir pointer-events-none fixed inset-x-0 bottom-20 z-10 px-4 sm:bottom-6">
        {aviso && (
          <div className="pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-lg bg-tinta py-2 pr-2 pl-4 text-base text-white">
            <p className="grow">{aviso}</p>
            <button
              type="button"
              onClick={() => setAviso("")}
              className="min-h-11 rounded-md px-3 font-bold text-maiz focus-visible:outline-white"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Fila({ r, prefs, dia, alCambiar }: { r: Receta; prefs: Estado["prefs"]; dia: string; alCambiar: () => void }) {
  return (
    <article className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 sm:grid-cols-[5.5rem_1fr_auto]">
      <Plato receta={r} className="w-full" />
      <div>
        <h3 className="text-xl leading-tight font-bold">
          <Link href={`/receta/${r.id}`} className="underline decoration-hoja/30 decoration-2 underline-offset-4 hover:decoration-hoja">
            {r.nombre}
          </Link>
        </h3>
        <p className="mt-1 text-base">
          {dolares(centavosPlato(r, prefs))} estimado, {r.minutos} min, {NOMBRE_REGION[r.region]}
        </p>
        {r.pasos.some((p) => p.includes("remojo")) && (
          <p className="text-base font-bold text-cebolla">Deja el fréjol en remojo la noche anterior</p>
        )}
      </div>
      <button
        type="button"
        onClick={alCambiar}
        aria-label={`Cambiar ${r.nombre} del ${dia.toLowerCase()}`}
        className="col-start-2 mt-2 min-h-11 justify-self-start rounded-md border-2 border-hoja/30 bg-white px-4 text-base font-bold text-hoja hover:border-hoja sm:col-start-3 sm:mt-0"
      >
        Cambiar plato
      </button>
    </article>
  );
}
