import type { ReactNode } from "react";
import { Ilustracion } from "@/components/ilustracion";
import { COLOR_DE, type Color, type Dibujo, dibujoDe } from "@/lib/dibujos";
import type { Receta } from "@/lib/datos";

export const FONDO: Record<Color, string> = {
  durazno: "bg-durazno",
  celeste: "bg-celeste",
  hoja: "bg-hoja",
  naranja: "bg-naranja",
  rosado: "bg-rosado",
  arena: "bg-arena",
};

type Props = {
  dibujo: Dibujo;
  /** Queda sobre la ilustración, arriba a la izquierda. */
  etiqueta?: ReactNode;
  /** Con espacio de sobra, el texto va a la izquierda y la ilustración a la derecha. */
  ancho?: boolean;
  className?: string;
  children: ReactNode;
};

/** Color e ilustración, con el texto siempre en su propio espacio para que nunca se encimen. */
export function PanelColor({ dibujo, etiqueta, ancho, className = "", children }: Props) {
  return (
    <div className={`@container relative overflow-hidden ${FONDO[COLOR_DE[dibujo]]} ${className}`}>
      <div className={`flex h-full flex-col ${ancho ? "@2xl:min-h-72 @2xl:flex-row-reverse" : ""}`}>
        <div className={`relative grow ${ancho ? "min-h-44 @2xl:w-2/5 @2xl:grow-0" : "min-h-40"}`}>
          <Ilustracion dibujo={dibujo} className="absolute inset-0 size-full" />
        </div>
        <div className={`relative p-4 pt-2 ${ancho ? "@2xl:flex @2xl:w-3/5 @2xl:flex-col @2xl:justify-end @2xl:p-7 @2xl:pt-16" : ""}`}>{children}</div>
      </div>
      {etiqueta && <p className={`${ETIQUETA} absolute top-3.5 left-3.5`}>{etiqueta}</p>}
    </div>
  );
}

export const ETIQUETA = "rounded-full bg-tinta px-3 py-1 text-sm leading-snug font-bold text-white";

/** Cuadro pequeño para listas de platos. */
export function Miniatura({ r, className = "size-16 rounded-xl" }: { r: Pick<Receta, "id" | "ingredientePrincipal">; className?: string }) {
  const dibujo = dibujoDe(r);
  return (
    <span aria-hidden className={`block shrink-0 overflow-hidden ${FONDO[COLOR_DE[dibujo]]} ${className}`}>
      <Ilustracion dibujo={dibujo} className="size-full" />
    </span>
  );
}

/** Pantalla o sección sin nada que mostrar todavía: qué es y qué se puede hacer. */
export function Vacio({ dibujo, children }: { dibujo: Dibujo; children: ReactNode }) {
  return (
    <PanelColor ancho dibujo={dibujo} className="mt-6 rounded-[20px]">
      <div className="max-w-[46ch] text-lg">{children}</div>
    </PanelColor>
  );
}
