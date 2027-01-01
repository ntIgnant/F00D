import Link from "next/link";
import type { ReactNode } from "react";
import { FotoPlato } from "@/components/foto-plato";
import { Icono, type NombreIcono } from "@/components/icono";
import { ETIQUETA, PanelColor } from "@/components/panel-color";
import { dibujoDe } from "@/lib/dibujos";
import type { Receta } from "@/lib/datos";
import type { Preferencias } from "@/lib/filtros";
import { dolares } from "@/lib/formato";
import { centavosPlato, nutricionPorPorcion } from "@/lib/menu";
import { saltar } from "@/lib/movimiento";

/** La cantidad de columnas depende del espacio que deja el menú lateral, no del ancho de la ventana. */
export const REJILLA = "grid gap-5 @xl:grid-cols-2 @4xl:grid-cols-3";

/** Ancho común de las pantallas con rejilla. El @container va aquí para que REJILLA pueda medirlo. */
export const PANTALLA = "@container mx-auto max-w-6xl px-5 pt-6 pb-12 lg:px-8 lg:pt-8";

type Props = {
  r: Receta;
  prefs: Pick<Preferencias, "personas" | "basicosEnCasa">;
  /** Va sobre el color: "Almuerzo 1, lunes" o "Lunes, sopa". */
  etiqueta: string;
  acciones: ReactNode;
  children?: ReactNode;
};

/** Tarjeta de un plato en Semana, Recetas y Favoritos. */
export function TarjetaPlato({ r, prefs, etiqueta, acciones, children }: Props) {
  const n = nutricionPorPorcion(r);
  const titulo = (
    <h2 className="ancha text-[1.75rem] leading-[1.05] wrap-break-word">
      <Link href={`/receta/${r.id}`} className="hover:underline hover:decoration-3 hover:underline-offset-4">
        {r.nombre}
      </Link>
    </h2>
  );
  return (
    <article className="flex flex-col overflow-hidden rounded-[20px] bg-papel">
      {r.foto ? (
        <div className="relative">
          <FotoPlato receta={r} />
          <p className={`${ETIQUETA} absolute top-3.5 left-3.5`}>{etiqueta}</p>
        </div>
      ) : (
        <PanelColor dibujo={dibujoDe(r)} etiqueta={etiqueta} className="min-h-60 grow">
          {titulo}
        </PanelColor>
      )}
      <div className={`p-4 pt-3.5 ${r.foto ? "flex grow flex-col" : ""}`}>
        {r.foto && <div className="mb-2 grow">{titulo}</div>}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="font-ticket text-[1.5625rem] leading-none font-bold tracking-tighter tabular-nums">
            {dolares(Math.round(centavosPlato(r, prefs) / prefs.personas))}
          </p>
          <div className="no-imprimir flex shrink-0 gap-1">{acciones}</div>
        </div>
        <p className="mt-2 text-[0.9375rem] leading-snug text-tinta-suave">por persona, estimado</p>
        <p className="text-[0.9375rem] leading-snug text-tinta-suave">
          {r.minutos} min, {n.kcal} kcal, {n.proteina} g de proteína
        </p>
        {children}
      </div>
    </article>
  );
}

type PropsBoton = { icono: NombreIcono; etiqueta: string; activo?: boolean; inactivo?: boolean; titulo?: string; alTocar: () => void };

/** Botón redondo con solo icono: la etiqueta dice qué hace y sobre qué plato. */
export function BotonRedondo({ icono, etiqueta, activo, inactivo, titulo, alTocar }: PropsBoton) {
  return (
    <button
      type="button"
      onClick={(e) => {
        saltar(e.currentTarget.firstElementChild);
        alTocar();
      }}
      disabled={inactivo}
      aria-label={etiqueta}
      title={titulo}
      className={`grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:text-borde ${
        activo ? "bg-panel text-azul" : "bg-mostrador enabled:hover:bg-panel enabled:hover:text-azul"
      }`}
    >
      <Icono nombre={icono} lleno={activo && icono !== "cocinado"} className="size-5" />
    </button>
  );
}
