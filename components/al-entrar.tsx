"use client";

import { useEffect } from "react";

/**
 * Avisa al CSS qué está en pantalla, para toda la página de inicio:
 * - `data-ver`: lo que aún no se ve queda en "espera" y pasa a "visto" al entrar. Sin JavaScript no hay espera: todo se ve.
 * - `data-bucle`: lo que se mueve sin parar se marca con `data-fuera` cuando no está en pantalla.
 * - La barra es transparente solo mientras la página está arriba.
 */
export function AlEntrar() {
  useEffect(() => {
    const entradas = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const el = e.target as HTMLElement;
          // Si ya estaba a la vista al empezar, esconderlo para animarlo sería un parpadeo.
          if (!e.isIntersecting) el.dataset.ver = "espera";
          else {
            if (el.dataset.ver === "espera") el.dataset.ver = "visto";
            entradas.unobserve(el);
          }
        }),
      { rootMargin: "0px 0px -22% 0px" },
    );
    const bucles = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute("data-fuera", !e.isIntersecting)));
    const barra = document.querySelector("[data-barra]");
    const arriba = new IntersectionObserver(([e]) => barra?.toggleAttribute("data-arriba", e!.isIntersecting));

    document.querySelectorAll('[data-ver=""]').forEach((el) => entradas.observe(el));
    document.querySelectorAll("[data-bucle]").forEach((el) => bucles.observe(el));
    const tope = document.querySelector("[data-tope]");
    if (tope) arriba.observe(tope);
    return () => [entradas, bucles, arriba].forEach((o) => o.disconnect());
  }, []);
  return null;
}
