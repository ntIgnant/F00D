"use client";

import { type ReactNode, useEffect, useState } from "react";

/** Teléfono fijo a un lado: muestra la pantalla del paso que está a media altura. `pasos` es el id de la lista. */
export function TelefonoQueCambia({ pasos, pantallas }: { pasos: string; pantallas: ReactNode[] }) {
  const [activa, setActiva] = useState(0);
  useEffect(() => {
    const items = [...(document.getElementById(pasos)?.children ?? [])];
    const observador = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setActiva(items.indexOf(e.target))),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((i) => observador.observe(i));
    return () => observador.disconnect();
  }, [pasos]);
  return (
    <div className="relative" data-activa={activa}>
      {pantallas.map((p, n) => (
        <div
          key={n}
          aria-hidden={n !== activa}
          className={`${n > 0 ? "absolute inset-0" : ""} motion-safe:transition-[opacity,transform] motion-safe:duration-300 ${
            n === activa ? "" : `opacity-0 ${n < activa ? "-translate-y-6" : "translate-y-6"}`
          }`}
        >
          {p}
        </div>
      ))}
    </div>
  );
}
