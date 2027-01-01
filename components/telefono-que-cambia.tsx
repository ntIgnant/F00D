"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Telefono } from "@/components/marco-telefono";
import { pasarPantalla } from "@/lib/movimiento";

type Props = { pasos: string; pantallas: { descripcion: string; pantalla: ReactNode; ficha: ReactNode }[]; className?: string };

/** Teléfono fijo a un lado: muestra la pantalla del paso que está a media altura. `pasos` es el id de la lista. */
export function TelefonoQueCambia({ pasos, pantallas, className }: Props) {
  const [activa, setActiva] = useState(0);
  const anterior = useRef(0);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const items = [...(document.getElementById(pasos)?.children ?? [])];
    const observador = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setActiva(items.indexOf(e.target))),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((i) => observador.observe(i));
    return () => observador.disconnect();
  }, [pasos]);

  useLayoutEffect(() => {
    const capas = caja.current?.children;
    if (capas && anterior.current !== activa) pasarPantalla(capas[anterior.current]!, capas[activa]!);
    anterior.current = activa;
  }, [activa]);

  return (
    <div className="relative">
      <Telefono descripcion={pantallas[activa]!.descripcion} className={className}>
        <div ref={caja} className="size-full" data-activa={activa}>
          {pantallas.map(({ descripcion, pantalla }, n) => (
            <div
              key={descripcion}
              data-ver={n === activa ? "visto" : "espera"}
              className={`absolute inset-0 motion-safe:transition-opacity motion-safe:duration-300 ${n === activa ? "" : "opacity-0"}`}
            >
              {pantalla}
            </div>
          ))}
        </div>
      </Telefono>
      {pantallas.map(({ descripcion, ficha }, n) => (
        <div key={descripcion} data-ver={n === activa ? "visto" : "espera"} className={n === activa ? "" : "opacity-0"}>
          {ficha}
        </div>
      ))}
    </div>
  );
}
