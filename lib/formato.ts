import type { Principal } from "@/lib/filtros";
import type { Equipo, Evitable, Ingrediente, Receta, Seccion, Tipo } from "@/lib/datos";

const usd = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" });
const numero = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 2 });

export const dolares = (centavos: number) => usd.format(centavos / 100).replace(/\s/g, "");

const dosDecimales = new Intl.NumberFormat("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Precio dentro de un ticket, donde el signo $ va solo en el total. */
export const monto = (centavos: number) => dosDecimales.format(centavos / 100);

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return `${dia}\u00a0${MESES[mes! - 1]}\u00a0${anio}`;
}

const MESES_LARGOS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** "del 4 al 8 de enero", o "del 28 de diciembre al 1 de enero" si cambia el mes. */
export function rangoSemana(lunes: string, dias: number): string {
  const inicio = new Date(`${lunes}T00:00:00Z`);
  const fin = new Date(inicio);
  fin.setUTCDate(fin.getUTCDate() + dias - 1);
  const mes = (d: Date) => ` de ${MESES_LARGOS[d.getUTCMonth()]}`;
  const mismoMes = inicio.getUTCMonth() === fin.getUTCMonth();
  return `del ${inicio.getUTCDate()}${mismoMes ? "" : mes(inicio)} al ${fin.getUTCDate()}${mes(fin)}`;
}

export const contarPersonas = (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`;

export function hoyEnEcuador(ahora = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil" }).format(ahora);
}

export const DIAS_VIGENCIA_PRECIO = 30;

export function precioVencido(consultado: string, hoy: string): boolean {
  return (Date.parse(hoy) - Date.parse(consultado)) / 86_400_000 > DIAS_VIGENCIA_PRECIO;
}

const MENORES = new Set(["de", "del", "con", "sin", "en", "por", "para", "al", "y", "g", "kg", "k", "ml", "uni"]);

/** Tía publica los nombres en mayúsculas y a veces con códigos internos al final. */
export function nombreProducto(nombre: string): string {
  return nombre
    .replace(/ (C|S|NV|A\/F)$/, "")
    .toLowerCase()
    .split(" ")
    .map((p) => (p === "l" ? "L" : MENORES.has(p) ? p : p.replace(/^[a-z]/, (c) => c.toUpperCase())))
    .join(" ")
    .replace(/\bG\/(\d)/, "g/$1");
}

const FRACCIONES: [number, string][] = [[0.25, "¼"], [0.5, "½"], [0.75, "¾"]];

function conFraccion(n: number): string {
  const cuartos = Math.max(1, Math.round(n * 4)) / 4;
  const entero = Math.floor(cuartos);
  const fraccion = FRACCIONES.find(([v]) => v === cuartos - entero)?.[1] ?? "";
  return `${entero || ""}${entero && fraccion ? " " : ""}${fraccion}`;
}

/** Cantidad para comprar o pesar. El espacio fijo evita separar el número de su unidad. */
export function cantidad(n: number, unidad: Ingrediente["unidadBase"]): string {
  return cantidadSimple(n, unidad).replaceAll(" ", "\u00a0");
}

function cantidadSimple(n: number, unidad: Ingrediente["unidadBase"]): string {
  if (unidad === "g" || unidad === "ml") {
    if (n >= 1000) return `${numero.format(n / 1000)} ${unidad === "g" ? "kg" : "L"}`;
    return `${numero.format(n < 10 ? Math.round(n * 10) / 10 : Math.round(n))} ${unidad}`;
  }
  if (unidad === "atado" && n < 0.2) return "unas ramas";
  return `${conFraccion(n)} ${n > 1 ? (unidad === "atado" ? "atados" : "unidades") : unidad}`;
}

/** Gramos o mililitros de una cucharadita, para lo que nadie pesa en casa. */
const CUCHARADITA: Record<string, number> = {
  sal: 6, comino: 2, oregano: 1, pimienta: 2, aceite: 5, "aceite-achiote": 5,
  azucar: 4, "salsa-soya": 5, "salsa-tomate": 5, "harina-trigo": 3, aji: 5,
};

/** Cantidad para cocinar: cucharadas y dientes cuando es más práctico que gramos. */
export function medidaCocina(id: string, n: number, unidad: Ingrediente["unidadBase"]): string {
  if (id === "ajo") {
    const dientes = Math.max(1, Math.round(n / 4));
    return `${dientes} ${dientes === 1 ? "diente" : "dientes"}`;
  }
  if (id === "laurel" || id === "canela") {
    const piezas = Math.max(1, Math.round(n / (id === "laurel" ? 0.25 : 3)));
    const pieza = id === "laurel" ? "hoja" : "rama";
    return `${piezas} ${pieza}${piezas === 1 ? "" : "s"}`;
  }
  const cdta = CUCHARADITA[id];
  if (cdta) {
    const cucharaditas = n / cdta;
    if (cucharaditas < 0.2) return "una pizca";
    if (cucharaditas < 3) return `${conFraccion(cucharaditas)} cdta.`;
    return `${conFraccion(cucharaditas / 3)} cda.`;
  }
  return cantidad(n, unidad);
}

export const NOMBRE_SECCION: Record<Seccion, string> = {
  verduras: "Verduras y hierbas",
  frutas: "Frutas",
  carnes: "Carnes",
  pescados: "Pescados y mariscos",
  "lacteos-huevos": "Lácteos y huevos",
  "granos-pastas": "Granos y fideos",
  despensa: "Despensa",
};

export const NOMBRE_REGION: Record<Receta["region"], string> = {
  costa: "Costa",
  sierra: "Sierra",
  amazonia: "Amazonía",
  nacional: "Todo el país",
};

export const NOMBRE_EVITABLE: Record<Evitable, string> = {
  cerdo: "Cerdo",
  res: "Res",
  pollo: "Pollo",
  pescado: "Pescado",
  mariscos: "Mariscos",
  lacteos: "Lácteos",
  huevo: "Huevo",
  mani: "Maní",
  gluten: "Gluten",
};

export const NOMBRE_PRINCIPAL: Record<Principal, string> = {
  pollo: "Pollo",
  res: "Res",
  cerdo: "Cerdo",
  pescado: "Pescado",
  mariscos: "Mariscos",
  granos: "Granos",
  huevo: "Huevo",
  verduras: "Verduras",
};

export const NOMBRE_EQUIPO: Record<Equipo, string> = {
  horno: "Horno",
  licuadora: "Licuadora",
  "olla-presion": "Olla de presión",
};

/** Cómo llega el plato a un almuerzo fuera de casa. */
export const TEXTO_LLEVAR: Record<Receta["llevar"], string> = {
  frio: "Se come frío. Llévalo en un recipiente cerrado con algo congelado al lado y guárdalo en refrigeración si puedes.",
  microondas: "Aguanta bien en vianda. Refrigéralo apenas se enfríe y caliéntalo por completo antes de comer.",
  no: "Es mejor comerlo recién hecho.",
};

export const NOMBRE_TIPO: Record<Tipo, string> = { sopa: "Sopa", segundo: "Segundo", merienda: "Merienda" };

const NINGUNO: Record<Tipo, string> = { sopa: "ninguna sopa", segundo: "ningún segundo", merienda: "ninguna merienda" };

/** Por qué no se pudo armar el menú y qué se puede cambiar. */
export function textoSinPlatos({ falta, limita }: { falta: Tipo; limita: string | null }): string {
  const causa = limita ? `Lo que más limita es ${limita}.` : "Quita alguno de los filtros para armar el menú.";
  return `Con lo que elegiste no queda ${NINGUNO[falta]}. ${causa}`;
}

/** "a, b y c". */
export function enumerar(cosas: readonly string[]): string {
  return new Intl.ListFormat("es", { type: "conjunction" }).format(cosas);
}

export const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;
