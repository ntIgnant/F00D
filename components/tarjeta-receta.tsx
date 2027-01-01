"use client";

import Link from "next/link";
import { useState } from "react";
import { BotonFavorito } from "@/components/datos-plato";
import { Dialogo } from "@/components/dialogo";
import { BOTON, ENLACE } from "@/components/sin-menu";
import { BotonRedondo, TarjetaPlato } from "@/components/tarjeta-plato";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import { type Receta, receta } from "@/lib/datos";
import { motivos } from "@/lib/filtros";
import { DIAS, NOMBRE_REGION, NOMBRE_TIPO, enumerar } from "@/lib/formato";
import { type Plan, lugar } from "@/lib/menu";
import { estaCocinado, ponerEnDia } from "@/lib/semana";

export function TarjetaReceta({ r, estado, alAvisar }: { r: Receta; estado: Estado; alAvisar: (t: string) => void }) {
  const m = motivos(r, estado.prefs);
  const todos = [...m.comida, ...m.cocina];
  return (
    <TarjetaPlato
      r={r}
      prefs={estado.prefs}
      etiqueta={
        <>
          <strong className="block">{NOMBRE_TIPO[r.tipo]}</strong>
          {NOMBRE_REGION[r.region]}
        </>
      }
      acciones={
        <>
          <BotonFavorito r={r} />
          <PonerEnSemana redondo r={r} alAvisar={alAvisar} />
        </>
      }
    >
      {todos.length > 0 && <p className="mt-1 text-base font-bold">No va con tus ajustes: {enumerar(todos)}.</p>}
    </TarjetaPlato>
  );
}

/** Botón y ventana para poner una receta en un día. Lo que se evita no se puede poner a mano. */
export function PonerEnSemana({ r, redondo, alAvisar }: { r: Receta; redondo?: boolean; alAvisar: (t: string) => void }) {
  const estado = useEstado();
  const [abierto, setAbierto] = useState(false);
  if (!estado) return null;
  const { comida } = motivos(r, estado.prefs);
  return (
    <>
      {redondo ? (
        <BotonRedondo
          icono="agregar"
          etiqueta={`Poner en mi semana: ${r.nombre}`}
          titulo="Poner en mi semana"
          inactivo={comida.length > 0}
          alTocar={() => setAbierto(true)}
        />
      ) : (
        <button type="button" disabled={comida.length > 0} onClick={() => setAbierto(true)} className={BOTON}>
          Poner en mi semana
        </button>
      )}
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
