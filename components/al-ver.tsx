"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { type Entrada, entrarEnOrden } from "@/lib/movimiento";

/** Lista cuyos elementos entran en orden, una vez, cuando aparece en pantalla. Sin JavaScript se ve completa. */
export function AlVer({ entrada, children, className }: { entrada: Entrada; children: ReactNode; className?: string }) {
  const lista = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = lista.current;
    if (!ul) return;
    let primera = true;
    const observador = new IntersectionObserver(([e]) => {
      // Si ya estaba a la vista al abrir la página, esconderla para animarla sería un parpadeo.
      if (e!.isIntersecting && !primera) entrarEnOrden(ul, entrada);
      if (e!.isIntersecting) observador.disconnect();
      primera = false;
    });
    observador.observe(ul);
    return () => observador.disconnect();
  }, [entrada]);
  return (
    <ul ref={lista} className={className}>
      {children}
    </ul>
  );
}
