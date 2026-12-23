const numero = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 1, useGrouping: false });

/** Ajusta las cantidades escritas en un paso (agua, aceite, porciones). No toca tiempos. */
export function escalarPaso(paso: string, factor: number): string {
  if (factor === 1) return paso;
  return paso
    .replace(/(\d+(?:,\d+)?) (litros?|ml|g)(?=[\s.,])/g, (_, n: string, unidad: string) => {
      const valor = Number(n.replace(",", ".")) * factor;
      if (unidad.startsWith("litro")) {
        if (valor < 1) return `${Math.round((valor * 1000) / 50) * 50} ml`;
        const litros = Math.round(valor * 10) / 10;
        return `${numero.format(litros)} ${litros === 1 ? "litro" : "litros"}`;
      }
      const redondo = valor < 50 ? Math.max(1, Math.round(valor)) : Math.round(valor / 10) * 10;
      return `${redondo} ${unidad}`;
    })
    .replace(/(\d+) (bolas|hojas)/g, (_, n: string, cosa: string) => {
      const total = Math.max(1, Math.round(Number(n) * factor));
      return `${total} ${total === 1 ? cosa.slice(0, -1) : cosa}`;
    })
    .replace(/\b1 (bola|hoja) dobles/g, "1 $1 doble");
}
