import Link from "next/link";

/** Acción principal: una sola por pantalla. */
export const BOTON_PRINCIPAL =
  "inline-flex min-h-13 items-center justify-center rounded-[4px] bg-azul px-6 text-lg font-bold text-white hover:bg-azul-oscuro active:bg-azul-oscuro";

export const BOTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border border-borde bg-papel px-4 text-base font-bold text-tinta hover:border-azul hover:text-azul disabled:cursor-not-allowed disabled:border-corte disabled:text-tinta-suave disabled:hover:border-corte";

export const ENLACE = "font-bold text-azul underline underline-offset-4";

export const CAMPO = "min-h-11 w-full rounded-[4px] border border-borde bg-papel px-3 text-base text-tinta";

export function SinMenu({ texto }: { texto: string }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="text-3xl leading-[1.1] font-bold">Todavía no hay menú</h1>
      <p className="mt-3 mb-6">{texto}</p>
      <Link href="/empezar" className={BOTON_PRINCIPAL}>
        Armar mi semana
      </Link>
    </div>
  );
}

export function Cargando() {
  return (
    <p role="status" className="mx-auto max-w-5xl px-5 py-16">
      Cargando…
    </p>
  );
}
