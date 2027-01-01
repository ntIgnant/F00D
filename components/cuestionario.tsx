"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  CampoBasicos, CampoComidas, CampoDias, CampoDieta, CampoEquipo, CampoEvitar, CampoLlevar, CampoPersonas, CampoPresupuesto, CampoSopa, CampoTiempo,
  ERROR_PRESUPUESTO, PlatosQueQuedan, leerPresupuesto, textoPresupuesto,
} from "@/components/campos";
import { Ilustracion } from "@/components/ilustracion";
import { useIrASemana } from "@/components/ir-a-semana";
import { BOTON, BOTON_PRINCIPAL, Cargando } from "@/components/sin-menu";
import { type Estado, guardar } from "@/lib/almacen";
import type { Preferencias } from "@/lib/filtros";
import { textoSinPlatos } from "@/lib/formato";
import { armarMenu } from "@/lib/menu";

const PASOS = ["Supermercado", "Presupuesto", "Personas y días", "Tu comida", "Tiempo y cocina"] as const;
const DIBUJO_DEL_PASO = ["pan", "choclo", "huevo", "pescado", "zanahoria"] as const;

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
    <div className="min-h-[calc(100dvh-3.5rem)] overflow-hidden bg-hoja pb-10 sm:px-5">
      <div className="relative mx-auto flex max-w-2xl items-end justify-between gap-4 px-5 sm:px-0">
        <div className="pt-6 pb-5">
          <p>
            Paso {paso + 1} de {PASOS.length}
          </p>
          <h1 ref={titulo} tabIndex={-1} className="ancha mt-1 text-[1.75rem] min-[360px]:text-[2rem] leading-none outline-none sm:text-5xl">
            {PASOS[paso]}
          </h1>
        </div>
        <Ilustracion dibujo={DIBUJO_DEL_PASO[paso]!} className="-mr-5 -mb-3 w-28 shrink-0 sm:mr-0 sm:w-52" />
      </div>
      <form onSubmit={avanzar} noValidate className="relative mx-auto max-w-2xl rounded-t-[20px] bg-papel p-5 pb-8 sm:rounded-[20px] sm:p-7">
      <div aria-hidden className="grid grid-cols-5 gap-1">
        {PASOS.map((p, n) => (
          <span key={p} className={`h-2 rounded-full ${n <= paso ? "bg-azul" : "bg-corte"}`} />
        ))}
      </div>
      <div className="mt-6 space-y-8">
        {paso === 0 && (
          <div>
            <p className="ancha text-3xl leading-tight">Tía</p>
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
    </div>
  );
}
