"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  CampoBasicos, CampoComidas, CampoDias, CampoDieta, CampoEquipo, CampoEvitar, CampoLlevar, CampoPersonas, CampoPresupuesto, CampoSopa, CampoTiempo,
  ERROR_PRESUPUESTO, PlatosQueQuedan, leerPresupuesto, textoPresupuesto,
} from "@/components/campos";
import { useIrASemana } from "@/components/portada";
import { BOTON, BOTON_PRINCIPAL, Cargando } from "@/components/sin-menu";
import { type Estado, guardar } from "@/lib/almacen";
import type { Preferencias } from "@/lib/filtros";
import { textoSinPlatos } from "@/lib/formato";
import { armarMenu } from "@/lib/menu";

const PASOS = ["Supermercado", "Presupuesto", "Personas y días", "Tu comida", "Tiempo y cocina"] as const;

export function Cuestionario() {
  const { estado, tieneMenu } = useIrASemana();
  if (!estado || tieneMenu) return <Cargando />;
  return <Pasos estado={estado} />;
}

function Pasos({ estado }: { estado: Estado }) {
  const [paso, setPaso] = useState(0);
  const [prefs, setPrefs] = useState(estado.prefs);
  const [presupuesto, setPresupuesto] = useState(textoPresupuesto(estado.prefs.presupuesto));
  const [error, setError] = useState("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const primero = useRef(true);
  useEffect(() => {
    if (!primero.current) titulo.current?.focus();
    primero.current = false;
  }, [paso]);

  const cambiar = (c: Partial<Preferencias>) => {
    setPrefs((p) => ({ ...p, ...c }));
    setError("");
  };

  function avanzar(e: FormEvent) {
    e.preventDefault();
    const monto = leerPresupuesto(presupuesto);
    if (paso === 1 && monto === null) {
      setError(ERROR_PRESUPUESTO);
      document.getElementById("presupuesto")?.focus();
      return;
    }
    setError("");
    if (paso < PASOS.length - 1) {
      setPaso(paso + 1);
      return;
    }
    const finales = { ...prefs, presupuesto: monto! };
    const { despensa, favoritos } = estado;
    const resultado = armarMenu(finales, Math.random, { despensa, favoritos });
    if (!resultado.ok) {
      setError(textoSinPlatos(resultado));
      return;
    }
    // Al guardar el menú, useIrASemana lleva a la semana.
    guardar({ prefs: finales, plan: resultado.plan, comprados: [] });
  }

  const campos = { prefs, cambiar };
  return (
    <form onSubmit={avanzar} noValidate className="mx-auto max-w-xl px-5 pt-6 pb-12">
      <p className="text-base text-tinta-suave">
        Paso {paso + 1} de {PASOS.length}
      </p>
      <div aria-hidden className="mt-2 grid grid-cols-5 gap-1">
        {PASOS.map((p, n) => (
          <span key={p} className={`h-1.5 ${n <= paso ? "bg-azul" : "bg-corte"}`} />
        ))}
      </div>
      <h1 ref={titulo} tabIndex={-1} className="mt-6 text-[2rem] leading-[1.1] font-bold outline-none">
        {PASOS[paso]}
      </h1>
      <div className="mt-6 space-y-8">
        {paso === 0 && (
          <div className="rounded-2xl border border-corte bg-papel p-5">
            <p className="text-2xl leading-tight font-bold">Tía</p>
            <p className="mt-2">
              Usamos los precios publicados en tia.com.ec, con la fecha en que los vimos. Por ahora es el único supermercado
              disponible.
            </p>
          </div>
        )}
        {paso === 1 && (
          <>
            <CampoPresupuesto
              texto={presupuesto}
              error={error !== ""}
              alCambiar={(t) => {
                setPresupuesto(t);
                setError("");
              }}
            />
            <CampoBasicos {...campos} />
          </>
        )}
        {paso === 2 && (
          <>
            <CampoPersonas {...campos} />
            <CampoDias {...campos} />
            <CampoComidas {...campos} />
            <CampoLlevar {...campos} />
            <CampoSopa {...campos} />
          </>
        )}
        {paso === 3 && (
          <>
            <CampoEvitar {...campos} />
            <CampoDieta {...campos} />
          </>
        )}
        {paso === 4 && (
          <>
            <CampoTiempo {...campos} />
            <CampoEquipo {...campos} />
          </>
        )}
        {paso >= 3 && <PlatosQueQuedan prefs={prefs} />}
      </div>
      {error && (
        <p id="error" role="alert" className="mt-6 border-l-4 border-rojo pl-4 font-bold text-rojo">
          {error}
        </p>
      )}
      <div className="mt-8 flex gap-3">
        {paso > 0 && (
          <button
            type="button"
            onClick={() => {
              setPaso(paso - 1);
              setError("");
            }}
            className={`${BOTON} min-h-13`}
          >
            Atrás
          </button>
        )}
        <button type="submit" className={`${BOTON_PRINCIPAL} grow`}>
          {paso === PASOS.length - 1 ? "Armar mi semana" : "Siguiente"}
        </button>
      </div>
      {paso > 0 && <p className="mt-4 text-base text-tinta-suave">Puedes cambiar todo después en Ajustes.</p>}
    </form>
  );
}
