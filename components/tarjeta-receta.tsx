"use client";

import Link from "next/link";
import { useState } from "react";
import { BotonFavorito, PrecioPersona, Resumen } from "@/components/datos-plato";
import { Dialogo } from "@/components/dialogo";
import { FotoPlato } from "@/components/foto-plato";
import { BOTON, ENLACE } from "@/components/sin-menu";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import { type Receta, receta } from "@/lib/datos";
import { motivos } from "@/lib/filtros";
import { DIAS, NOMBRE_TIPO, enumerar } from "@/lib/formato";
import { type Plan, lugar } from "@/lib/menu";
import { estaCocinado, ponerEnDia } from "@/lib/semana";

export function TarjetaReceta({ r, estado, alAvisar }: { r: Receta; estado: Estado; alAvisar: (t: string) => void }) {
  const m = motivos(r, estado.prefs);
  const todos = [...m.comida, ...m.cocina];
  return (
    <article className="flex flex-col overflow-hidden rounded-[8px] bg-papel">
      <FotoPlato receta={r} />
      <div className="flex grow flex-col p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-base text-tinta-suave">{NOMBRE_TIPO[r.tipo]}</p>
            <h2 className="text-[1.375rem] leading-tight font-bold">
              <Link href={`/receta/${r.id}`} className="underline decoration-corte decoration-2 underline-offset-4 hover:text-azul hover:decoration-azul">
                {r.nombre}
              </Link>
            </h2>
          </div>
          <PrecioPersona r={r} prefs={estado.prefs} />
        </div>
        <Resumen r={r} />
        {todos.length > 0 && <p className="mt-1 text-base font-bold">No va con tus ajustes: {enumerar(todos)}.</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <PonerEnSemana r={r} alAvisar={alAvisar} />
          <BotonFavorito r={r} />
        </div>
      </div>
    </article>
  );
}

/** Botón y ventana para poner una receta en un día. Lo que se evita no se puede poner a mano. */
export function PonerEnSemana({ r, alAvisar }: { r: Receta; alAvisar: (t: string) => void }) {
  const estado = useEstado();
  const [abierto, setAbierto] = useState(false);
  if (!estado) return null;
  const { comida } = motivos(r, estado.prefs);
  return (
    <>
      <button
        type="button"
        disabled={comida.length > 0}
        onClick={() => setAbierto(true)}
        aria-label={`Poner en mi semana: ${r.nombre}`}
        className={BOTON}
      >
        Poner en mi semana
      </button>
      {abierto && (
        <Dialogo titulo="¿Qué día lo comes?" alCerrar={() => setAbierto(false)}>
          <ElegirDia
            r={r}
            plan={estado.plan}
            alElegir={(plan, dia) => {
              guardar({ plan: ponerEnDia(plan, r.id, dia) });
              setAbierto(false);
              alAvisar(`${r.nombre} quedó fijado el ${DIAS[dia]!.toLowerCase()}.`);
            }}
          />
        </Dialogo>
      )}
    </>
  );
}

function ElegirDia({ r, plan, alElegir }: { r: Receta; plan: Plan | null; alElegir: (plan: Plan, dia: number) => void }) {
  if (!plan) {
    return (
      <p>
        Todavía no tienes una semana.{" "}
        <Link href="/empezar" className={ENLACE}>
          Arma la primera
        </Link>{" "}
        y vuelve para poner este plato.
      </p>
    );
  }
  if (plan.dias.every((d) => !d[r.tipo])) {
    return (
      <p>
        Tu semana no lleva {NOMBRE_TIPO[r.tipo].toLowerCase()}. Puedes cambiarlo en{" "}
        <Link href="/ajustes" className={ENLACE}>
          Ajustes
        </Link>
        .
      </p>
    );
  }
  return (
    <>
      <p>
        <strong>{r.nombre}</strong> reemplaza al plato de ese día y queda fijado. Si ya está en otro día, los dos se
        intercambian.
      </p>
      <ul className="mt-4 space-y-2">
        {plan.dias.map((d, dia) => {
          const actual = d[r.tipo];
          const cocinado = estaCocinado(plan, lugar(dia, r.tipo));
          return (
            <li key={dia}>
              <button
                type="button"
                disabled={cocinado || !actual}
                onClick={() => alElegir(plan, dia)}
                className="flex min-h-14 w-full items-center gap-4 rounded-[4px] border border-borde bg-papel px-4 py-2 text-left enabled:hover:border-azul disabled:cursor-not-allowed disabled:border-corte disabled:text-tinta-suave"
              >
                <span className="w-24 shrink-0 font-bold">{DIAS[dia]}</span>
                <span className="text-base">
                  {actual && receta(actual).nombre}
                  {cocinado && ", ya cocinado"}
                  {!cocinado && actual === r.id && ", ya está aquí"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
