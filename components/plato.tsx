import type { ReactNode } from "react";
import type { Receta, Topping } from "@/lib/datos";

/** Cada dibujo se centra en 0,0 y mide unas 26 unidades. */
const DIBUJOS: Record<Topping, ReactNode> = {
  aguacate: (
    <>
      <ellipse rx="8" ry="13" fill="#4F7A2B" />
      <ellipse rx="6" ry="11" fill="#D6E08A" />
      <circle cy="4" r="4" fill="#7A4A24" />
    </>
  ),
  arroz: (
    <>
      <circle r="15" fill="#FFFDF4" />
      <path d="M-8-4l4 2M2-9l4 1M5 3l3-3M-6 6l4-1M0 1l3 2M-1 11l4-2M-11 2l1 3M9-4l2 3" stroke="#D9D2B8" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  arveja: (
    <g fill="#6FA637">
      <circle cx="-7" cy="-4" r="4" />
      <circle cx="3" cy="-7" r="4" />
      <circle cx="7" cy="3" r="4" />
      <circle cx="-3" cy="6" r="4" />
    </g>
  ),
  bola: (
    <>
      <circle r="12" fill="#E3B65C" />
      <path d="M-6-4q5-5 11-2" stroke="#F6DB97" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  camaron: (
    <g fill="none" strokeLinecap="round">
      <path d="M8-8A10 10 0 1 0 6 8" stroke="#F2764B" strokeWidth="7" />
      <path d="M-3-10l1 6M-10-1l6 1M-5 8l3-5" stroke="#FFC2A3" strokeWidth="2" />
    </g>
  ),
  carne: (
    <>
      <path d="M-13-3C-12-12 2-13 9-9s7 14-1 18-22 2-21-12z" fill="#7A3A1D" />
      <path d="M-7-4l5 9M0-7l5 10" stroke="#4E210E" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  cebolla: (
    <g fill="none" stroke="#B8306F" strokeWidth="2.5">
      <circle cx="-3" cy="-2" r="8" />
      <circle cx="-3" cy="-2" r="4" stroke="#E79ABB" />
      <path d="M2 9a8 8 0 0 0 9-9" strokeLinecap="round" />
    </g>
  ),
  fideo: (
    <g fill="none" stroke="#FFE59A" strokeWidth="3" strokeLinecap="round">
      <path d="M-13-5c6-8 9 6 14-1s8 0 11-3" />
      <path d="M-12 3c5-7 9 5 13-1s8 1 11-2" />
      <path d="M-9 10c5-6 8 3 11-1s6 0 8-2" />
    </g>
  ),
  frejol: (
    <g fill="#5B1F17">
      <ellipse cx="-6" cy="-3" rx="6" ry="4" transform="rotate(30 -6 -3)" />
      <ellipse cx="6" cy="-5" rx="6" ry="4" transform="rotate(-35 6 -5)" />
      <ellipse cx="2" cy="7" rx="6" ry="4" />
    </g>
  ),
  hierbas: (
    <g fill="#2F7D3B">
      <path d="M0 10C-1 2-1-2 0-9" stroke="#2F7D3B" strokeWidth="2" />
      <circle cx="0" cy="-9" r="4.5" />
      <circle cx="-6" cy="-3" r="4.5" />
      <circle cx="6" cy="-2" r="4.5" />
    </g>
  ),
  huevo: (
    <>
      <path d="M-13 1c-2-9 6-15 14-12s14 6 11 14-8 10-15 9-9-4-10-11z" fill="#fff" />
      <circle cx="0" cy="-1" r="6" fill="#FFB21A" />
    </>
  ),
  limon: (
    <>
      <circle r="11" fill="#5F9A2A" />
      <circle r="9" fill="#E7F0A8" />
      <path d="M0-8V8M-7-4L7 4M-7 4L7-4" stroke="#A9C655" strokeWidth="1.8" />
    </>
  ),
  maiz: (
    <g fill="#FFE27A" stroke="#D99E1B" strokeWidth="1">
      <circle cx="-7" cy="-4" r="4.5" />
      <circle cx="3" cy="-8" r="4.5" />
      <circle cx="8" cy="2" r="4.5" />
      <circle cx="-2" cy="5" r="4.5" />
    </g>
  ),
  papa: (
    <g fill="#FBE08C" stroke="#D3A73C" strokeWidth="1.2">
      <rect x="-12" y="-9" width="12" height="11" rx="3" transform="rotate(-12)" />
      <rect x="0" y="0" width="12" height="10" rx="3" transform="rotate(14)" />
    </g>
  ),
  pescado: (
    <>
      <path d="M-14 0C-7-11 7-10 11-1L16-7V8L11 2C6 10-8 10-14 0z" fill="#F4E7DA" stroke="#C79F80" strokeWidth="1.5" />
      <path d="M-4-5q3 5 0 10M2-5q3 5 0 10" stroke="#C79F80" strokeWidth="1.5" fill="none" />
    </>
  ),
  queso: (
    <g fill="#FFFDF2" stroke="#D8CDA4" strokeWidth="1.2">
      <rect x="-11" y="-8" width="10" height="10" rx="1.5" transform="rotate(10)" />
      <rect x="2" y="-4" width="10" height="10" rx="1.5" transform="rotate(-14)" />
      <rect x="-6" y="4" width="8" height="8" rx="1.5" />
    </g>
  ),
  tomate: (
    <>
      <circle r="11" fill="#D93B25" />
      <circle r="8" fill="#F26A4B" />
      <path d="M0-6v4M5 3L2 1M-5 3l3-2" stroke="#FFD9A0" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  verde: (
    <g fill="#EBD48A" stroke="#7F8F35" strokeWidth="2">
      <circle cx="-6" cy="-3" r="7" />
      <circle cx="6" cy="4" r="7" />
    </g>
  ),
  yuca: (
    <g fill="#FFFBEA" stroke="#CFC39A" strokeWidth="1.2">
      <rect x="-13" y="-6" width="22" height="8" rx="4" transform="rotate(-20)" />
      <rect x="-7" y="1" width="20" height="8" rx="4" transform="rotate(12)" />
    </g>
  ),
  zanahoria: (
    <g fill="#F27A1A" stroke="#C95706" strokeWidth="1.2">
      <circle cx="-6" cy="-4" r="6" />
      <circle cx="6" cy="-1" r="6" />
      <circle cx="-1" cy="8" r="5" />
    </g>
  ),
};

const POSICIONES = [
  [44, 45],
  [77, 50],
  [56, 77],
] as const;

/** Plato visto desde arriba. Es decorativo: el nombre siempre va escrito al lado. */
export function Plato({ receta, className }: { receta: Pick<Receta, "tipo" | "dibujo">; className?: string }) {
  const sopa = receta.tipo === "sopa";
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={className}>
      <circle cx="60" cy="60" r="58" fill={sopa ? "#0B4F34" : "#FFFFFF"} stroke="#0B4F34" strokeWidth="2" />
      <circle cx="60" cy="60" r="46" fill={sopa ? receta.dibujo.color : "#EEF4E6"} />
      {!sopa && (
        <path d="M24 64c-3-22 14-39 38-38s37 17 34 38-18 32-38 31-32-12-34-31z" fill={receta.dibujo.color} />
      )}
      {receta.dibujo.encima.slice(0, 3).map((t, i) => (
        <g key={t} transform={`translate(${POSICIONES[i]!.join(" ")})`}>
          {DIBUJOS[t]}
        </g>
      ))}
    </svg>
  );
}
