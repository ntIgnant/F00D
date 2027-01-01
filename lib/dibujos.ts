import type { Receta } from "@/lib/datos";

export type Color = "durazno" | "celeste" | "hoja" | "naranja" | "rosado" | "arena";

/** Cada ilustración de components/ilustracion.tsx, con el color de fondo que le toca. */
export const COLOR_DE = {
  frejol: "durazno",
  lenteja: "durazno",
  garbanzo: "durazno",
  chocho: "durazno",
  res: "durazno",
  pescado: "celeste",
  camaron: "celeste",
  zapallo: "hoja",
  verde: "hoja",
  aguacate: "hoja",
  hojas: "hoja",
  haba: "hoja",
  brocoli: "hoja",
  zanahoria: "hoja",
  pollo: "naranja",
  huevo: "naranja",
  cerdo: "rosado",
  fideo: "rosado",
  pina: "rosado",
  papa: "arena",
  yuca: "arena",
  choclo: "arena",
  quinua: "arena",
  avena: "arena",
  pan: "arena",
} as const satisfies Record<string, Color>;

export type Dibujo = keyof typeof COLOR_DE;

/** Qué ilustración lleva cada ingrediente principal. Una receta con otro ingrediente falla en las pruebas. */
const DIBUJO_DE: Record<string, Dibujo> = {
  "frejol-canario": "frejol",
  "frejol-rojo": "frejol",
  "frejol-negro": "frejol",
  lenteja: "lenteja",
  garbanzo: "garbanzo",
  chochos: "chocho",
  "res-estofado": "res",
  "res-bistec": "res",
  "res-molida": "res",
  albacora: "pescado",
  atun: "pescado",
  corvina: "pescado",
  sardina: "pescado",
  tilapia: "pescado",
  camaron: "camaron",
  mariscos: "camaron",
  zapallo: "zapallo",
  "platano-verde": "verde",
  aguacate: "aguacate",
  acelga: "hojas",
  espinaca: "hojas",
  haba: "haba",
  brocoli: "brocoli",
  zanahoria: "zanahoria",
  "pollo-presas": "pollo",
  "pechuga-pollo": "pollo",
  "muslo-pollo": "pollo",
  huevo: "huevo",
  "cerdo-asadero": "cerdo",
  "chuleta-cerdo": "cerdo",
  "fritada-cerdo": "cerdo",
  "fideo-cabello": "fideo",
  "fideo-spaghetti": "fideo",
  "fideo-tornillo": "fideo",
  pina: "pina",
  "papa-chola": "papa",
  yuca: "yuca",
  choclo: "choclo",
  mote: "choclo",
  morocho: "choclo",
  "harina-maiz": "choclo",
  quinua: "quinua",
  avena: "avena",
  "pan-molde": "pan",
};

export function dibujoDe({ id, ingredientePrincipal }: Pick<Receta, "id" | "ingredientePrincipal">): Dibujo {
  const dibujo = DIBUJO_DE[ingredientePrincipal];
  if (!dibujo) throw new Error(`Sin ilustración para ${ingredientePrincipal}, de ${id}`);
  return dibujo;
}
