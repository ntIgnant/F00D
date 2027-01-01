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

const ENTRADAS = {
  /** Las líneas de un ticket salen una por una, como en la caja. */
  lineas: { desde: { opacity: 0, transform: "translateY(-0.75rem)" }, duration: 140, cada: 120 },
  /** Mensajes que llegan uno tras otro. */
  mensajes: { desde: { opacity: 0, transform: "translateY(1.5rem) scale(0.9)" }, duration: 280, cada: 550 },
};
export type Entrada = keyof typeof ENTRADAS;

/** Los hijos entran uno tras otro. Al terminar no queda ningún estilo puesto. */
export function entrarEnOrden(lista: Element, entrada: Entrada) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { desde, duration, cada } = ENTRADAS[entrada];
  [...lista.children].forEach((hijo, n) =>
    hijo.animate([desde, { opacity: 1, transform: "none" }], { duration, delay: 200 + n * cada, easing: "ease-out", fill: "backwards" }),
  );
}
