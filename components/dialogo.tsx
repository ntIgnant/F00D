"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { Icono } from "@/components/icono";

type Props = { titulo: string; alCerrar: () => void; children: ReactNode; completo?: boolean };

/** Ventana sobre la pantalla: hoja inferior en el celular y centrada en escritorio. Escape la cierra. */
export function Dialogo({ titulo, alCerrar, children, completo }: Props) {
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
    : "mx-0 mt-auto mb-0 max-h-[88dvh] w-screen max-w-none sm:m-auto sm:max-w-xl sm:rounded-2xl";
  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault();
        alCerrar();
      }}
      onClick={(e) => e.target === ref.current && alCerrar()}
      className={`overflow-hidden bg-mostrador p-0 text-tinta ${forma}`}
    >
      <div className={`flex flex-col ${completo ? "h-dvh" : "max-h-[88dvh]"}`}>
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-corte bg-papel py-2 pr-2 pl-5">
          <h2 className="text-xl leading-tight font-bold">{titulo}</h2>
          <button type="button" onClick={alCerrar} className="flex min-h-11 items-center gap-1.5 px-3 text-base font-bold hover:text-azul focus-visible:-outline-offset-2">
            <Icono nombre="cerrar" className="size-5" />
            Cerrar
          </button>
        </div>
        <div className="grow overflow-y-auto overscroll-contain p-5">{children}</div>
      </div>
    </dialog>
  );
}
