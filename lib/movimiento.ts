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

/** Las líneas de un ticket salen una por una, de izquierda a derecha. Al terminar no queda ningún estilo puesto. */
export function imprimirLineas(lista: Element) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  [...lista.children].forEach((linea, n) =>
    linea.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], {
      duration: 160,
      delay: 200 + n * 130,
      easing: "steps(8)",
      fill: "backwards",
    }),
  );
}
