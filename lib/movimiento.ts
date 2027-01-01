/** Respuesta breve a una acción de la persona. No hace nada si pidió menos movimiento. */
export function saltar(elemento: Element | null | undefined, fuerza = 1.25) {
  if (!elemento || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  elemento.animate([{ transform: "scale(1)" }, { transform: `scale(${fuerza})` }, { transform: "scale(1)" }], {
    duration: 240,
    easing: "ease-out",
  });
}

/** Lo mismo, pero sobre algo que cambia con la acción: espera a que la pantalla nueva esté dibujada. */
export function saltarDespues(id: string, fuerza = 1.03) {
  requestAnimationFrame(() => requestAnimationFrame(() => saltar(document.getElementById(id), fuerza)));
}

/**
 * Cambio de pantalla en el teléfono de la página de inicio: lo que sigue sale de lo que había.
 * El presupuesto viaja de una pantalla a la otra, y los productos salen de los platos.
 */
export function pasarPantalla(antes: Element, ahora: Element) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const easing = "cubic-bezier(0.3, 0, 0.1, 1)";
  const desde = (origen: Element, destino: Element) => {
    const a = origen.getBoundingClientRect();
    const b = destino.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, escala: a.height / b.height };
  };
  const cifraAntes = antes.querySelector("[data-cifra]");
  const cifra = ahora.querySelector("[data-cifra]");
  // Entre el menú y la lista la cifra está en el mismo sitio: no se mueve.
  if (cifraAntes && cifra) {
    const { x, y, escala } = desde(cifraAntes, cifra);
    if (Math.abs(y) > 4)
      cifra.animate([{ transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${escala})` }, { transformOrigin: "0 0", transform: "none" }], {
        duration: 650,
        easing,
      });
  }
  const platos = antes.querySelectorAll("[data-plato]");
  const productos = ahora.querySelectorAll("[data-producto]");
  if (!platos.length) return;
  productos.forEach((p, n) => {
    const { y } = desde(platos[n % platos.length]!, p);
    p.animate([{ opacity: 0, transform: `translateY(${y}px) scale(0.8)` }, { opacity: 1, transform: "none" }], {
      duration: 450,
      delay: n * 30,
      easing,
      fill: "backwards",
    });
  });
}
