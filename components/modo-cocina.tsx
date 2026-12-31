"use client";

import { useEffect, useRef, useState } from "react";
import { Dialogo } from "@/components/dialogo";
import { BOTON, BOTON_PRINCIPAL } from "@/components/sin-menu";
import { type Receta, ingrediente } from "@/lib/datos";
import { medidaCocina } from "@/lib/formato";
import { escalarPaso } from "@/lib/pasos";

type Props = { r: Receta; personas: number; alCocinar?: () => void; alCerrar: () => void };

/** Un paso a la vez, con letra grande. `alCocinar` existe si el plato está en la semana sin cocinar. */
export function ModoCocina({ r, personas, alCocinar, alCerrar }: Props) {
  const [n, setN] = useState(0);
  const encendida = usePantallaEncendida();
  const zona = useRef<HTMLDivElement>(null);
  const factor = personas / r.porciones;
  const ultimo = r.pasos.length;

  function ir(a: number) {
    setN(a);
    zona.current?.focus();
    zona.current?.parentElement?.scrollTo({ top: 0 });
  }

  return (
    <Dialogo completo titulo={r.nombre} alCerrar={alCerrar}>
      <div className="mx-auto flex min-h-full max-w-2xl flex-col">
        <div ref={zona} tabIndex={-1} aria-live="polite" className="grow outline-none">
          <p className="text-lg text-tinta-suave">
            {n === 0 ? `Para ${personas} ${personas === 1 ? "persona" : "personas"}` : `Paso ${n} de ${ultimo}`}
          </p>
          {n === 0 ? (
            <>
              <h3 className="mt-2 text-3xl leading-tight font-bold">Ten esto a la mano</h3>
              <ul className="mt-4 text-xl">
                {r.ingredientes.map((i) => {
                  const { nombre, unidadBase } = ingrediente(i.id);
                  return (
                    <li key={i.id} className="flex justify-between gap-4 border-b border-corte py-2.5">
                      <span>{nombre}</span>
                      <span className="shrink-0 font-bold">{medidaCocina(i.id, i.cantidad * factor, unidadBase)}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="mt-4 text-[1.75rem] leading-snug font-bold sm:text-4xl sm:leading-snug">
              {escalarPaso(r.pasos[n - 1]!, factor)}
            </p>
          )}
        </div>
        <div className="sticky bottom-0 -mx-5 mt-8 -mb-5 border-t border-corte bg-mostrador px-5 py-4">
          {encendida && <p className="mb-3 text-base text-tinta-suave">La pantalla se queda encendida.</p>}
          <div className="flex gap-3">
            {n > 0 && (
              <button type="button" onClick={() => ir(n - 1)} className={`${BOTON} min-h-16 px-5 text-lg`}>
                Anterior
              </button>
            )}
            {n < ultimo ? (
              <button type="button" onClick={() => ir(n + 1)} className={`${BOTON_PRINCIPAL} min-h-16 grow`}>
                {n === 0 ? "Empezar" : "Siguiente"}
              </button>
            ) : (
              <button type="button" onClick={alCocinar ?? alCerrar} className={`${BOTON_PRINCIPAL} min-h-16 grow`}>
                {alCocinar ? "Marcar como cocinado" : "Terminar"}
              </button>
            )}
          </div>
        </div>
      </div>
    </Dialogo>
  );
}

/** true mientras el navegador aceptó no apagar la pantalla. Se pierde al salir de la pestaña y se pide otra vez. */
function usePantallaEncendida(): boolean {
  const [encendida, setEncendida] = useState(false);
  useEffect(() => {
    let cerrado = false;
    let bloqueo: WakeLockSentinel | null = null;
    async function pedir() {
      if (document.visibilityState !== "visible" || (bloqueo && !bloqueo.released)) return;
      try {
        const nuevo = await navigator.wakeLock.request("screen");
        if (cerrado) {
          void nuevo.release();
          return;
        }
        bloqueo = nuevo;
        setEncendida(true);
        nuevo.addEventListener("release", () => setEncendida(false));
      } catch {
        // El navegador no lo permite o la batería está baja: el modo cocina funciona igual.
      }
    }
    void pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      cerrado = true;
      document.removeEventListener("visibilitychange", pedir);
      void bloqueo?.release();
    };
  }, []);
  return encendida;
}
