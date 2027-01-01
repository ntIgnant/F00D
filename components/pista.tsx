"use client";

import type { ReactNode } from "react";

/** Fila que se desplaza. Al llegar con el teclado centra la tarjeta: el navegador no lo hace si ya se ve una parte. */
export function Pista({ children }: { children: ReactNode }) {
  return (
    <div
      className="pista overflow-x-auto py-1 [scrollbar-width:none]"
      onFocus={(e) => e.target.matches(":focus-visible") && e.target.scrollIntoView({ inline: "center", block: "nearest" })}
    >
      {children}
    </div>
  );
}
