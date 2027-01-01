"use client";

/** Mensaje breve sobre el resultado de una acción. Se queda hasta cerrarlo o hasta el siguiente. */
export function Aviso({ texto, alCerrar }: { texto: string; alCerrar: () => void }) {
  return (
    <div role="status" className="no-imprimir pointer-events-none fixed inset-x-0 bottom-20 z-20 px-4 md:bottom-6 md:left-18 ancho:left-62">
      {texto && (
        <div className="pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-[4px] bg-tinta py-2 pr-2 pl-4 text-base text-white">
          <p className="grow">{texto}</p>
          <button
            type="button"
            onClick={alCerrar}
            className="min-h-11 shrink-0 rounded-[4px] px-3 font-bold underline underline-offset-4 focus-visible:-outline-offset-4 focus-visible:outline-white"
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}
