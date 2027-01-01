"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { Icono } from "@/components/icono";

type Props = { titulo: string; alCerrar: () => void; children: ReactNode; completo?: boolean; azul?: boolean };

/** Ventana sobre la pantalla: hoja inferior en el celular y centrada en escritorio. Escape la cierra. */
export function Dialogo({ titulo, alCerrar, children, completo, azul }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    const antes = document.activeElement;
    d?.showModal();
    d?.querySelector<HTMLElement>("[data-foco]")?.focus();
    return () => {
      d?.close();
      // La ventana ya salió de la página, así que el navegador no devuelve el foco por su cuenta.
      if (antes instanceof HTMLElement) antes.focus({ preventScroll: true });
    };
  }, []);
  const forma = completo
    ? "m-0 h-dvh max-h-none w-screen max-w-none"
    : "mx-0 mt-auto mb-0 max-h-[88dvh] w-screen max-w-none sm:m-auto sm:max-w-xl sm:rounded-[20px]";
  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault();
        alCerrar();
      }}
      onClick={(e) => e.target === ref.current && alCerrar()}
      className={`overflow-hidden p-0 ${azul ? "bg-azul text-white" : "bg-mostrador text-tinta"} ${forma}`}
    >
      <div className={`flex flex-col ${completo ? "h-dvh" : "max-h-[88dvh]"}`}>
        <div className={`flex shrink-0 items-center justify-between gap-4 py-2 pr-2 pl-5 ${azul ? "" : "bg-papel"}`}>
          <h2 className="ancha text-xl leading-tight">{titulo}</h2>
          <button type="button" onClick={alCerrar} className="flex min-h-11 items-center gap-1.5 px-3 text-base font-bold hover:underline hover:underline-offset-4 focus-visible:-outline-offset-2 focus-visible:outline-current">
            <Icono nombre="cerrar" className="size-5" />
            Cerrar
          </button>
        </div>
        <div className="grow overflow-y-auto overscroll-contain p-5">{children}</div>
      </div>
    </dialog>
  );
}
