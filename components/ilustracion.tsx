import type { ReactNode } from "react";
import type { Dibujo } from "@/lib/dibujos";

/** Mueve, gira y escala una pieza dibujada alrededor del punto 0,0. */
const en = (x: number, y: number, giro = 0, escala = 1) => `translate(${x} ${y}) rotate(${giro}) scale(${escala})`;

type Lugar = readonly [x: number, y: number, giro: number, escala: number, tono?: number];

const repartir = (lugares: readonly Lugar[], pieza: (tono: number) => ReactNode) =>
  lugares.map(([x, y, giro, escala, tono = 0], n) => (
    <g key={n} transform={en(x, y, giro, escala)}>
      {pieza(tono)}
    </g>
  ));

const GRANO_FREJOL = "M-34 4C-36-18-17-28 0-26 20-24 36-12 34 6 33 21 20 25 11 16 4 9-4 9-11 16-20 25-33 21-34 4Z";
const CURVA_VERDE = "M-92-24C-78 34 12 58 84 18 92 13 90 1 80 2 24 18-40 0-72-40-80-48-95-38-92-24Z";
const HOJA = "M0-78C34-60 46-16 30 16 22 32 8 38 0 40-8 38-22 32-30 16-46-16-34-60 0-78Z";
const PAPA = "M-44 6C-50-20-26-36 0-34 28-32 50-20 46 6 42 30 18 36-6 34-28 32-40 26-44 6Z";
const REBANADA = "M-46-34C-58-62-24-70 0-68 24-70 58-62 46-34 43-27 44-20 44 34 44 44 38 48 30 48H-30C-38 48-44 44-44 34-44-20-43-27-46-34Z";

/** Centro y radio de cada anillo del camarón, de la cabeza a la cola. */
const ANILLOS = [[-34, -34, 29], [-8, -46, 30], [20, -42, 28], [42, -24, 25], [50, 2, 21], [43, 26, 17], [27, 42, 13]] as const;

/** Granos por fila del choclo: menos en las puntas. */
const FILAS = [1, 3, 4, 4, 4, 4, 4, 4, 3] as const;

/** Granos de la quinua: tres ramas que se abren desde el tallo. */
const PANOJA = [
  [0, -92], [-7, -79], [8, -78], [0, -66], [-16, -64], [15, -62], [-9, -52], [7, -50], [-25, -48], [24, -46], [-17, -37], [0, -37], [16, -33],
  [-33, -31], [32, -29], [-25, -20], [-8, -22], [8, -19], [24, -16], [-38, -13], [38, -10], [-30, -2], [-14, -6], [1, -5], [16, -2], [30, 3],
  [-22, 12], [-7, 9], [9, 12], [22, 17], [-13, 26], [2, 25], [13, 29],
] as const;

const PIEZAS: Record<Dibujo, ReactNode> = {
  frejol: repartir(
    [[112, 34, -24, 0.86], [176, 20, 38, 1.05, 1], [60, 96, 150, 0.7, 1], [118, 104, 12, 1.1, 1], [186, 92, -62, 1.05], [164, 152, 20, 0.8, 1]],
    (t) => (
      <>
        <path d={GRANO_FREJOL} fill={["#8A2B20", "#B23F2C"][t]} />
        <path d="M-22-4C-19-14-10-17-2-17" fill="none" stroke={["#B5503E", "#DB7257"][t]} strokeWidth="6" strokeLinecap="round" />
        <ellipse cy="5" rx="8" ry="3.5" fill="#FBE3CF" />
      </>
    ),
  ),
  lenteja: repartir(
    [
      [116, 24, 0, 1], [164, 14, 20, 1.15, 1], [200, 44, 0, 1.1], [142, 58, -15, 1.15, 1], [92, 72, 10, 0.95], [184, 92, 10, 1.15, 1],
      [134, 106, 0, 1.1], [58, 112, 0, 0.8, 1], [92, 128, 20, 1, 1], [172, 142, 0, 1.1],
    ],
    (t) => (
      <>
        <ellipse rx="23" ry="19" fill={["#7A4A22", "#9C6530"][t]} />
        <ellipse cx="-3" cy="-3" rx="14" ry="10.5" fill={["#9C6530", "#C08A4A"][t]} />
      </>
    ),
  ),
  garbanzo: repartir(
    [[110, 36, -20, 0.95], [168, 24, 30, 1.15, 1], [64, 100, -50, 0.75, 1], [122, 104, 10, 1.15, 1], [188, 92, -25, 1.1], [160, 152, 40, 0.85]],
    (t) => (
      <>
        <path d="M2-26C19-26 30-13 29 3 28 20 15 28-1 28-17 28-30 18-29 2-28-10-20-19-11-23L-9-34C-7-38-2-37 0-33Z" fill={["#D69A45", "#EDBE6E"][t]} />
        <path d="M-5-27C0-16 0-8-6 2M-6 2C-2 8 4 10 11 9" fill="none" stroke={["#AD7227", "#CC9443"][t]} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  ),
  chocho: repartir(
    [[110, 34, -18, 0.95], [170, 22, 24, 1.1, 1], [62, 102, 40, 0.75, 1], [122, 102, -8, 1.15, 1], [188, 88, 60, 1.05], [160, 148, -30, 0.9]],
    (t) => (
      <>
        <path d="M-32-4C-32-24-14-28 4-26 24-25 34-14 33 4 32 22 18 27-2 26-22 26-32 16-32-4Z" fill={["#F6DFAF", "#FFF4DA"][t]} />
        <path d="M-16-6C-12-12-2-12 4-8" fill="none" stroke={["#DDBB7C", "#EBD3A0"][t]} strokeWidth="5" strokeLinecap="round" />
        <circle cx="21" cy="2" r="4.5" fill="#B98444" />
      </>
    ),
  ),
  res: (
    <g transform={en(132, 70, -10, 1.12)}>
      <path d="M-78-6C-82-46-40-64-4-58 30-66 82-58 84-16 86 22 54 30 34 44 12 66-22 66-40 46-54 32-76 28-78-6Z" fill="#FBE6D6" />
      <path d="M-66-6C-68-38-36-52-4-46 28-54 70-48 72-15 73 14 46 20 27 34 8 52-18 52-31 38-46 24-64 22-66-6Z" fill="#B5322B" />
      <path d="M-40-12C-26-26-10-20 2-30M-34 12C-16 2-4 12 12 2M20 16C34 10 46 4 54-10" fill="none" stroke="#E88F80" strokeWidth="6" strokeLinecap="round" />
      <circle cx="36" cy="-24" r="14" fill="#FBE6D6" />
      <circle cx="36" cy="-24" r="6.5" fill="#D9A58C" />
    </g>
  ),
  pescado: (
    <>
      <g transform={en(122, 74, -14, 1.2)}>
        <path d="M46 0C60-10 74-26 90-34 84-12 84 12 92 34 74 26 60 10 46 0Z" fill="#134B73" />
        <path d="M-22-28C-8-50 20-48 30-22ZM-6 28C2 42 16 42 22 24Z" fill="#134B73" />
        <path d="M-78 2C-52-36 12-44 58 0 12 42-52 38-78 2Z" fill="#1F6A9C" />
        <path d="M-78 2C-52 38 12 42 58 0 20 14-40 18-78 2Z" fill="#CFE8F5" />
        <path d="M-36-22C-26-8-26 10-36 23" fill="none" stroke="#134B73" strokeWidth="5" strokeLinecap="round" />
        <path d="M-10-14q9 8 0 16M10-16q9 8 0 16M30-12q7 6 0 12" fill="none" stroke="#5FA6CF" strokeWidth="5" strokeLinecap="round" />
        <circle cx="-52" cy="-6" r="7" fill="#FFF" />
        <circle cx="-52" cy="-6" r="3.2" fill="#14203A" />
      </g>
      {repartir([[30, 78, 20, 1], [58, 132, -30, 1], [160, 146, 15, 1], [98, 150, 60, 1]], () => (
        <ellipse rx="10" ry="4" fill="#FFF" />
      ))}
    </>
  ),
  camaron: (
    <g transform={en(140, 92, 6, 1.1)}>
      <path d="M-52-46C-74-66-86-50-96-62M-54-38C-76-44-84-28-98-34" fill="none" stroke="#C94A26" strokeWidth="4" strokeLinecap="round" />
      <path d="M-20-16-26 4M2-20-2 0M22-14 14 4M34 0 22 12" fill="none" stroke="#C94A26" strokeWidth="6" strokeLinecap="round" />
      <path d="M26 42C10 40-6 46-14 56-4 58 4 58 8 64 14 72 22 68 30 48Z" fill="#C94A26" />
      {ANILLOS.map(([x, y, r], n) => (
        <circle key={r} cx={x} cy={y} r={r} fill={n % 2 ? "#F2704A" : "#FA9270"} />
      ))}
      <path d="M-36-63C-58-60-72-42-70-28-58-22-42-12-26-8-10-18-8-50-36-63Z" fill="#F2704A" />
      <circle cx="-52" cy="-36" r="4.5" fill="#14203A" />
    </g>
  ),
  zapallo: (
    <g transform={en(132, 34, -16, 1.16)}>
      <path d="M-96-8A96 96 0 0 0 96-8Z" fill="#C74E0C" />
      <path d="M-84-8A84 84 0 0 0 84-8Z" fill="#FFB041" />
      <path d="M-46-8C-44 24-22 40 0 40S44 24 46-8Z" fill="#F07A23" />
      {repartir([[-26, 4, 30, 1], [-10, 20, 10, 1], [10, 20, -12, 1], [27, 5, -32, 1], [0, 2, 0, 0.9]], () => (
        <path d="M0-10C7-4 7 9 0 9S-7-4 0-10Z" fill="#FFF0CF" />
      ))}
    </g>
  ),
  verde: (
    <>
      <g transform={en(128, 28, 8, 1)}>
        <path d={CURVA_VERDE} fill="#2F6B34" />
      </g>
      <g transform={en(122, 72, 2, 1.06)}>
        <path d={CURVA_VERDE} fill="#4C8F3C" />
        <path d="M-78-16C-56 22 14 38 72 16" fill="none" stroke="#7DB958" strokeWidth="8" strokeLinecap="round" />
        <path d="M-92-24C-94-34-86-46-76-43L-69-36C-76-34-84-28-90-16ZM74 3 86 2C92 6 90 14 84 18L72 23Z" fill="#24401F" />
      </g>
      {repartir([[66, 132, 0, 1], [122, 142, 0, 0.9]], () => (
        <>
          <circle r="25" fill="#4C8F3C" />
          <circle r="20" fill="#FFF3C9" />
          <path d="M0-9V9M-8-5 8 5M-8 5 8-5" stroke="#E0C272" strokeWidth="4" strokeLinecap="round" />
        </>
      ))}
    </>
  ),
  aguacate: (
    <>
      <g transform={en(184, 46, 34, 0.92)}>
        <path d="M0-84C22-84 28-54 42-26 62 14 46 66 0 66S-62 14-42-26C-28-54-22-84 0-84Z" fill="#24502C" />
        <path d="M-20-44C-28-20-40-6-38 18" fill="none" stroke="#4C8246" strokeWidth="9" strokeLinecap="round" />
      </g>
      <g transform={en(98, 92, -18, 0.95)}>
        <path d="M0-84C22-84 28-54 42-26 62 14 46 66 0 66S-62 14-42-26C-28-54-22-84 0-84Z" fill="#24502C" />
        <path d="M0-74C16-74 20-48 34-22 51 14 38 57 0 57S-51 14-34-22C-20-48-16-74 0-74Z" fill="#8DB83F" />
        <path d="M0-64C11-64 14-42 27-18 42 12 32 48 0 48S-42 12-27-18C-14-42-11-64 0-64Z" fill="#F3F2B3" />
        <circle cy="17" r="23" fill="#7B4526" />
        <path d="M-13 12C-11 4-5 1 1 1" fill="none" stroke="#B0764C" strokeWidth="6" strokeLinecap="round" />
      </g>
    </>
  ),
  hojas: repartir([[178, 78, 34, 1.05, 1], [72, 104, -42, 0.85, 1], [126, 84, -4, 1.12]], (t) => (
    <>
      <path d={HOJA} fill={["#3C9146", "#226B35"][t]} />
      <path d="M0-58V74" stroke="#F0F6D8" strokeWidth="8" strokeLinecap="round" />
      <path d="M0-22 18-40M0-22-18-40M0 6 21-13M0 6-21-13" stroke="#F0F6D8" strokeWidth="4.5" strokeLinecap="round" />
    </>
  )),
  haba: (
    <>
      <g transform={en(132, 36, 14, 1.05)}>
        <path d={CURVA_VERDE} fill="#2F7A38" />
        <path d="M-60-20C-36 14 10 26 54 14" fill="none" stroke="#5AA24B" strokeWidth="7" strokeLinecap="round" />
      </g>
      <g transform={en(118, 92, -12, 1.1)}>
        <path d="M-94-4C-70-38 66-40 94-6 66 36-66 38-94-4Z" fill="#3F8F40" />
        <path d="M-78-4C-56-25 54-27 78-5 54 21-54 23-78-4Z" fill="#9CCB6B" />
        {repartir([[-44, -2, 0, 0.86], [0, -2, 0, 1], [44, -2, 0, 0.86]], () => (
          <>
            <path d="M-19 2C-20-14-8-20 2-19 14-18 21-10 20 2 19 15 10 19 0 19S-18 15-19 2Z" fill="#E6F2B4" />
            <path d="M-8-10H6" stroke="#5B7F35" strokeWidth="5" strokeLinecap="round" />
          </>
        ))}
      </g>
    </>
  ),
  brocoli: (
    <g transform={en(132, 66, 10, 1.12)}>
      <path d="M-20 10C-14 34-18 52-22 74H24C18 52 18 34 24 10L48-10-46-12Z" fill="#A9CF6B" />
      <path d="M-4 26C-6 44-6 54-8 68M10 26C10 40 10 50 12 62" stroke="#83B04A" strokeWidth="5" strokeLinecap="round" />
      <g fill="#226B35">
        <circle cx="-54" cy="-8" r="25" />
        <circle cx="54" cy="-10" r="26" />
        <circle cx="-26" cy="4" r="22" />
        <circle cx="22" cy="4" r="24" />
      </g>
      <g fill="#3C9146">
        <circle cx="-40" cy="-32" r="25" />
        <circle cx="-4" cy="-48" r="30" />
        <circle cx="36" cy="-36" r="27" />
        <circle cx="-2" cy="-16" r="24" />
      </g>
      <g fill="#6DB85F">
        <circle cx="-46" cy="-38" r="6" />
        <circle cx="-12" cy="-58" r="7" />
        <circle cx="6" cy="-44" r="5" />
        <circle cx="32" cy="-44" r="6" />
        <circle cx="-8" cy="-20" r="5" />
        <circle cx="48" cy="-30" r="4" />
      </g>
    </g>
  ),
  zanahoria: (
    <>
      {repartir([[150, 46, 52, 1.02, 1], [112, 82, 62, 1.1]], (t) => (
        <>
          <path d="M-4-50C-26-62-30-84-26-98-14-92-8-84-6-74-8-92-2-106 6-114 12-100 12-86 8-74 14-86 24-90 34-90 32-72 20-58 4-50Z" fill={["#3C9146", "#226B35"][t]} />
          <path d="M0-56C20-58 30-46 27-28 22 16 12 62 0 92-12 62-22 16-27-28-30-46-20-58 0-56Z" fill={["#F47B20", "#D95F0E"][t]} />
          <path d="M-25-24H-8M23-8H8M-19 12H-4M15 32H4" stroke={["#C9540B", "#B04706"][t]} strokeWidth="5" strokeLinecap="round" />
        </>
      ))}
    </>
  ),
  pollo: (
    <>
      <g transform={en(128, 74, 48, 1.16)}>
        <path d="M-8 34H8L9 72C20 70 26 82 18 90 12 96 4 94 0 88-4 94-12 96-18 90-26 82-20 70-9 72Z" fill="#FFF8EA" />
        <path d="M0-72C34-72 52-44 48-14 44 16 22 30 12 50 8 56-8 56-12 50-22 30-44 16-48-14-52-44-34-72 0-72Z" fill="#B4532A" />
        <path d="M6-62C30-58 42-38 38-14 35 6 22 18 12 32 22 4 24-32 6-62Z" fill="#8F3D1C" />
        <path d="M-32-18C-34-36-26-50-12-55" fill="none" stroke="#E08D5B" strokeWidth="9" strokeLinecap="round" />
      </g>
    </>
  ),
  huevo: (
    <>
      <g transform={en(176, 52, 22, 1.02)}>
        <path d="M0-60C28-60 48-20 48 10 48 38 27 54 0 54S-48 38-48 10C-48-20-28-60 0-60Z" fill="#B5673A" />
        <path d="M-30 4C-29-14-22-30-12-38" fill="none" stroke="#DB9A6C" strokeWidth="9" strokeLinecap="round" />
      </g>
      <g transform={en(96, 92, -20, 1.04)}>
        <path d="M0-60C28-60 48-20 48 10 48 38 27 54 0 54S-48 38-48 10C-48-20-28-60 0-60Z" fill="#FFF" />
        <circle cy="10" r="27" fill="#F29100" />
        <path d="M-15 8C-14-1-8-6 0-7" fill="none" stroke="#FFC65C" strokeWidth="7" strokeLinecap="round" />
      </g>
    </>
  ),
  cerdo: (
    <g transform={en(124, 76, -6, 1.14)}>
      <path d="M34 32C50 40 62 52 74 62 84 58 94 68 86 78 88 90 72 92 68 82 52 72 36 62 20 54Z" fill="#FFF8EA" />
      <path d="M-74 2C-80-38-46-62-8-60 36-60 68-40 62-4 58 24 38 30 26 46 10 66-22 64-40 48-56 36-72 26-74 2Z" fill="#FFF1E4" />
      <path d="M-60 4C-64-28-38-48-8-47 30-47 54-32 49-5 45 16 28 22 16 36 4 50-16 50-30 38-44 28-58 22-60 4Z" fill="#D8566F" />
      <path d="M-34-14C-18-30 2-28 16-34M-36 10C-20 4-12 16 4 10" fill="none" stroke="#F3A3B1" strokeWidth="7" strokeLinecap="round" />
    </g>
  ),
  fideo: (
    <g transform={en(128, 78, 32, 1.14)}>
      {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((n) => (
        <path
          key={n}
          d={`M${n * 9}-88 ${n * 3.4} 4 ${n * 7.5} 78`}
          fill="none"
          stroke={["#E39A1C", "#FFC94D", "#F4B02E"][(n + 6) % 3]}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      <rect x="-25" y="-8" width="50" height="23" rx="7" fill="#8C2A4D" />
      <path d="M-16 0H14" stroke="#C25A80" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  pina: (
    <g transform={en(128, 84, 30, 1.06)}>
      <path d="M-6-36C-30-44-44-62-46-82-32-78-22-70-16-60-22-80-16-102-4-116 8-102 14-82 10-62 16-74 28-82 42-84 40-62 26-44 6-36Z" fill="#226B35" />
      <path d="M-4-38C-14-54-16-72-10-88 2-78 8-58 6-38Z" fill="#4FA04A" />
      <path d="M0-42C30-42 44-16 44 14 44 48 26 72 0 72S-44 48-44 14C-44-16-30-42 0-42Z" fill="#F5AE1C" />
      <path d="M-34-20 26 58M-10-36 42 32M-42 10 4 66M34-20-26 58M10-36-42 32M42 10-4 66" stroke="#C97A0A" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  papa: (
    <>
      <g transform={en(168, 34, 24, 1.05)}>
        <path d={PAPA} fill="#9B6430" />
        <path d="M-18-8h8M10 8h9M16-16h7" stroke="#6F431B" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g transform={en(86, 92, -16, 1.12)}>
        <path d={PAPA} fill="#B87F40" />
        <path d="M-26-10C-20-20-10-23 0-23" fill="none" stroke="#D9A868" strokeWidth="7" strokeLinecap="round" />
        <path d="M-20 8h8M6-6h8M14 14h8M-2 20h6" stroke="#8A5826" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g transform={en(172, 120, 10, 1)}>
        <path d={PAPA} fill="#9B6430" />
        <path d="M-37 5C-41-15-22-28 0-27 24-26 42-16 39 5 35 24 15 29-5 28-24 26-34 21-37 5Z" fill="#FFE9A6" />
        <path d="M-20-2C-14-12-4-14 6-13" fill="none" stroke="#F3CF70" strokeWidth="6" strokeLinecap="round" />
      </g>
    </>
  ),
  yuca: (
    <>
      <g transform={en(140, 38, -14, 1.12)}>
        <path d="M-64-22C-20-32 40-28 76-16 96-8 108-4 118 4 104 10 92 12 74 18 40 30-24 32-64 24Z" fill="#6E4023" />
        <path d="M-30-14C-24-6-24 6-30 14M8-20C14-10 14 2 10 10M44-14C50-6 50 6 44 14" fill="none" stroke="#4B2812" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="-64" cy="1" rx="14" ry="23" fill="#A8745A" />
        <ellipse cx="-64" cy="1" rx="10" ry="18" fill="#FFFBF0" />
      </g>
      <g transform={en(104, 104, 10, 1.14)}>
        <path d="M-52-24C-10-32 44-28 78-14 92-8 102-2 110 6 96 10 84 14 70 18 36 28-20 32-52 26Z" fill="#8B5632" />
        <path d="M-14-16C-8-8-8 6-14 14M24-20C30-10 30 2 26 10M58-10C62-4 62 4 58 10" fill="none" stroke="#5F371B" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="-52" cy="1" rx="16" ry="25" fill="#C08C70" />
        <ellipse cx="-52" cy="1" rx="12" ry="20" fill="#FFFBF0" />
        <path d="M-52-8V10" stroke="#DCCBA8" strokeWidth="4" strokeLinecap="round" />
      </g>
    </>
  ),
  choclo: (
    <g transform={en(126, 78, 48, 1.12)}>
      <path d="M0-84C22-84 36-58 36-18 36 24 24 62 0 62S-36 24-36-18C-36-58-22-84 0-84Z" fill="#DB9410" />
      {FILAS.map((cuantos, fila) =>
        Array.from({ length: cuantos }, (_, n) => (
          <rect key={`${fila}-${n}`} x={(n - cuantos / 2) * 16.5 + 1} y={-79 + fila * 14.5} width="14.5" height="12.5" rx="5.5" fill={(fila + n) % 4 === 0 ? "#FFDF75" : "#FFC62E"} />
        )),
      )}
      <path d="M-2 88C-46 74-60 26-48-30-34-8-20 22 2 50Z" fill="#3C8A3E" />
      <path d="M2 88C48 74 60 30 46-20 32 2 18 28-4 52Z" fill="#6BAE4C" />
      <path d="M-36 2C-30 34-18 56-2 74" fill="none" stroke="#6BAE4C" strokeWidth="5" strokeLinecap="round" />
      <path d="M-7 78H7L9 104H-9Z" fill="#3C8A3E" />
    </g>
  ),
  quinua: (
    <>
      <g transform={en(138, 82, 24, 1.14)}>
        <path d="M0-60C2-10 0 40-3 78" fill="none" stroke="#5E8B3A" strokeWidth="7" strokeLinecap="round" />
        <path d="M-2 60C-22 56-34 44-38 28-20 28-6 40-2 60Z" fill="#5E8B3A" />
        {PANOJA.map(([x, y], n) => (
          <circle key={n} cx={x} cy={y} r="8.5" fill={["#B03A52", "#E08A3C", "#CF5A48"][n % 3]} />
        ))}
      </g>
      {repartir([[40, 88, 0, 1], [66, 64, 0, 1], [70, 110, 0, 1], [34, 126, 0, 1], [96, 140, 0, 1], [62, 148, 0, 1]], () => (
        <>
          <circle r="8" fill="#FFF8E4" />
          <circle r="3.5" fill="#E6C98F" />
        </>
      ))}
    </>
  ),
  avena: (
    <g transform={en(124, 84, 30, 1.1)}>
      <path d="M0-84C2-20 0 40-5 84" fill="none" stroke="#8A6220" strokeWidth="6" strokeLinecap="round" />
      {repartir(
        [
          [0, -84, 0, 1.05], [-20, -58, -38, 1], [21, -50, 38, 1, 1], [-24, -22, -42, 1.05, 1], [24, -14, 42, 1.05],
          [-25, 14, -46, 1.05], [23, 22, 46, 1.05, 1],
        ],
        (t) => (
          <>
            <path d="M0-26C13-14 14 8 0 20-14 8-13-14 0-26Z" fill={["#BF8420", "#9C6613"][t]} />
            <path d="M0-20C6-10 6 4 0 12-3 2-3-10 0-20Z" fill={["#EDBE62", "#CE962F"][t]} />
            <path d="M0-26V-44" stroke="#8A6220" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ),
      )}
      <path d="M-4 70C10 54 28 50 44 54 36 70 16 80-4 78Z" fill="#7F9A3C" />
    </g>
  ),
  pan: repartir([[166, 62, 16, 1.06, 1], [98, 92, -10, 1.06]], (t) => (
    <>
      <path d={REBANADA} fill={["#A85A22", "#84420F"][t]} />
      <path d="M-37-36C-46-56-20-60 0-58 20-60 46-56 37-36 34-29 35-20 35 31 35 37 32 39 26 39H-26C-32 39-35 37-35 31-35-20-34-29-37-36Z" fill={["#FFE7B8", "#F2CE91"][t]} />
      <path d="M-16-34h7M10-20h8M-20-4h6M6 8h7M-12 22h8M20 24h3" stroke={["#E3B772", "#D3A35B"][t]} strokeWidth="5.5" strokeLinecap="round" />
    </>
  )),
};

/** Ilustración propia del ingrediente. Es decorativa: el nombre del plato siempre va en texto. */
export function Ilustracion({ dibujo, className = "" }: { dibujo: Dibujo; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 180" preserveAspectRatio="xMaxYMid meet" className={`overflow-visible ${className}`}>
      {PIEZAS[dibujo]}
    </svg>
  );
}
