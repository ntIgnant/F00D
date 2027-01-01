import type { ReactNode } from "react";

/** Marco propio. Para lectores de pantalla, el teléfono es una sola imagen con su descripción. */
export function Telefono({ descripcion, children, className = "" }: { descripcion: string; children: ReactNode; className?: string }) {
  return (
    <div
      role="img"
      aria-label={descripcion}
      className={`relative aspect-[9/18.5] w-[min(19rem,100vw-2.5rem)] rounded-[3.25rem] bg-tinta p-2.5 shadow-[0_3.5rem_5rem_-1rem_rgb(8_16_40/0.6)] ring-3 ring-borde ring-inset ${className}`}
    >
      <span className="absolute top-[18%] -left-1 h-[5%] w-1 rounded-l bg-borde" />
      <span className="absolute top-[25%] -left-1 h-[9%] w-1 rounded-l bg-borde" />
      <span className="absolute top-[22%] -right-1 h-[12%] w-1 rounded-r bg-borde" />
      <div className="relative size-full overflow-hidden rounded-[2.6rem] bg-mostrador text-tinta">
        {children}
        <span className="absolute top-2.5 left-1/2 h-5.5 w-21 -translate-x-1/2 rounded-full bg-tinta" />
        <span className="absolute bottom-1.5 left-1/2 h-1 w-28 -translate-x-1/2 rounded-full bg-tinta" />
      </div>
    </div>
  );
}
