import Link from "next/link";
import type { ReactNode } from "react";
import { FotoPlato } from "@/components/foto-plato";
import { Icono, type NombreIcono } from "@/components/icono";
import type { Receta } from "@/lib/datos";
import type { Preferencias } from "@/lib/filtros";
import { dolares } from "@/lib/formato";
import { centavosPlato, nutricionPorPorcion } from "@/lib/menu";

/** La cantidad de columnas depende del espacio que deja el menú lateral, no del ancho de la ventana. */
export const REJILLA = "grid gap-5 @xl:grid-cols-2 @4xl:grid-cols-3";

/** Ancho común de las pantallas con rejilla. El @container va aquí para que REJILLA pueda medirlo. */
export const PANTALLA = "@container mx-auto max-w-6xl px-5 pt-6 pb-12 lg:px-8 lg:pt-8";

type Props = {
  r: Receta;
  prefs: Pick<Preferencias, "personas" | "basicosEnCasa">;
  /** Línea a la izquierda de los botones: "Almuerzo 1" o "Lunes, sopa". */
  etiqueta: ReactNode;
  acciones: ReactNode;
  children?: ReactNode;
};

/** Tarjeta de un plato en Semana, Recetas y Favoritos. */
export function TarjetaPlato({ r, prefs, etiqueta, acciones, children }: Props) {
  const n = nutricionPorPorcion(r);
  const cifras: [string, string][] = [
    [String(n.kcal), "kcal"],
    [`${n.proteina} g`, "proteína"],
    [`${n.carbohidratos} g`, "carbos"],
    [`${n.grasa} g`, "grasa"],
  ];
  const titulo = (
    <h2 className={`leading-tight font-bold ${r.foto ? "mt-2 text-xl" : "text-[1.75rem]"}`}>
      <Link href={`/receta/${r.id}`} className="hover:text-azul hover:underline hover:underline-offset-4">
        {r.nombre}
      </Link>
    </h2>
  );
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-corte bg-papel">
      {r.foto ? (
        <FotoPlato receta={r} />
      ) : (
        // En una sola columna no hay nada que alinear, así que el panel ocupa menos.
        <div className="flex aspect-[2/1] items-end bg-panel p-5 @xl:aspect-[3/2]">{titulo}</div>
      )}
      <div className="flex grow flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.9375rem] leading-tight">{etiqueta}</p>
          <div className="no-imprimir flex shrink-0 gap-1">{acciones}</div>
        </div>
        {r.foto && titulo}
        <p className="mt-2 text-base">
          {r.minutos} min, <strong className="font-ticket tabular-nums">{dolares(Math.round(centavosPlato(r, prefs) / prefs.personas))}</strong> por
          persona, est.
        </p>
        {children}
        <dl className="mt-auto grid grid-cols-4 pt-4 text-center">
          {cifras.map(([valor, nombre]) => (
            <div key={nombre} className="flex flex-col-reverse border-l border-corte first:border-l-0">
              <dt className="text-sm leading-tight text-tinta-suave">{nombre}</dt>
              <dd className="leading-tight font-bold tabular-nums">{valor}</dd>
            </div>
          ))}
        </dl>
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
      onClick={alTocar}
      disabled={inactivo}
      aria-label={etiqueta}
      title={titulo}
      className={`grid size-11 shrink-0 place-items-center rounded-full border focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:border-transparent disabled:text-borde ${
        activo ? "border-azul bg-panel text-azul" : "border-borde bg-papel enabled:hover:border-azul enabled:hover:text-azul"
      }`}
    >
      <Icono nombre={icono} lleno={activo && icono !== "cocinado"} className="size-5" />
    </button>
  );
}
