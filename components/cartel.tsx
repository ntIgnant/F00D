import type { ReactNode } from "react";

/** El cartel de precio: es la pieza llamativa de la app, así que hay uno por pantalla. */
export function Cartel({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-sm pb-9">
      <span aria-hidden className="absolute bottom-0 left-1/2 h-16 w-3 -translate-x-1/2 bg-[#8a5a2b]" />
      <div className="clavado relative">
        <div className="cartel bg-maiz px-8 pt-7 pb-8 text-center text-tinta">{children}</div>
      </div>
    </div>
  );
}
