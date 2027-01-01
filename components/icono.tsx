/** Trazos propios de 24 × 24. Siempre acompañan a un texto o a un aria-label. */
const TRAZOS = {
  semana: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3M8 17h6",
  compras: "M3 4h3l2.2 11h9.6L20 7.5H7M9.5 19.5h.01M16.5 19.5h.01",
  recetas: "M12 6.5C10 5 7 4.5 4 5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v14",
  despensa: "M7 3h10v4H7zM6 7h12v14H6zM6 12h12M9 16h6",
  favorito: "M12 20S4 15 4 9.2C4 6.5 6 4.8 8.2 4.8c1.6 0 3 .9 3.8 2.4.8-1.5 2.2-2.4 3.8-2.4C18 4.8 20 6.5 20 9.2 20 15 12 20 12 20z",
  ajustes: "M4 7h9M19 7h1M4 17h1M11 17h9M13 4.5v5h6v-5zM5 14.5v5h6v-5z",
  fijar: "M9 3h6l-1 7 4 4H6l4-4zM12 14v7",
  cambiar: "M4 8h14l-3.5-3.5M20 16H6l3.5 3.5",
  cocinado: "M4 12.5l5.5 5.5L20 7",
  cerrar: "M6 6l12 12M18 6L6 18",
  proxima: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15h6M13 13l2 2-2 2",
  pasadas: "M4.5 9A8 8 0 1112 20a8 8 0 01-7.5-5.2M4 4.5V9h4.5M12 8v4.5l3 2",
  agregar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M12 12.5v5M9.5 15h5",
  menu: "M4 7h16M4 12h16M4 17h16",
  lateral: "M4 5h16v14H4zM9.5 5v14",
  tienda: "M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5",
  anterior: "M14.5 5l-7 7 7 7",
  siguiente: "M9.5 5l7 7-7 7",
  buscar: "M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L20 20",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, lleno, className = "size-6" }: { nombre: NombreIcono; lleno?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill={lleno ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
