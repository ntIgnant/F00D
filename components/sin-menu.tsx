import Link from "next/link";
import { Vacio } from "@/components/panel-color";

/** Acción principal: una sola por pantalla. */
export const BOTON_PRINCIPAL =
  "inline-flex min-h-13 items-center justify-center rounded-xl bg-azul px-6 text-lg font-bold text-white hover:bg-azul-oscuro active:bg-azul-oscuro";

export const BOTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-borde bg-papel px-4 text-base font-bold text-tinta hover:border-azul hover:text-azul disabled:cursor-not-allowed disabled:border-corte disabled:text-tinta-suave disabled:hover:border-corte";

export const ENLACE = "font-bold text-azul underline underline-offset-4";

export const CAMPO = "min-h-11 w-full rounded-xl border border-borde bg-papel px-3 text-base text-tinta";

export function SinMenu({ texto }: { texto: string }) {
  return (
    <div className="mx-auto max-w-4xl px-5 pt-6 pb-12 lg:pt-8">
      <h1 className="ancha text-[2rem] leading-none sm:text-[2.75rem]">Todavía no hay menú</h1>
      <Vacio dibujo="choclo">
        <p>{texto}</p>
        <Link href="/empezar" className={`${BOTON_PRINCIPAL} mt-5`}>
          Armar mi semana
        </Link>
      </Vacio>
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
