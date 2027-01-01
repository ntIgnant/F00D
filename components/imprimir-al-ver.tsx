"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { imprimirLineas } from "@/lib/movimiento";

/** Lista cuyas líneas se imprimen una vez, cuando aparece en pantalla. Sin JavaScript se ve igual, ya impresa. */
export function ImprimirAlVer({ children, className }: { children: ReactNode; className?: string }) {
  const lista = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = lista.current;
    if (!ul) return;
    let primera = true;
    const observador = new IntersectionObserver(([e]) => {
      // Si ya estaba a la vista al abrir la página, borrarla para imprimirla sería un parpadeo.
      if (e!.isIntersecting && !primera) imprimirLineas(ul);
      if (e!.isIntersecting) observador.disconnect();
      primera = false;
    });
    observador.observe(ul);
    return () => observador.disconnect();
  }, []);
  return (
    <ul ref={lista} className={className}>
      {children}
    </ul>
  );
}
