import Image from "next/image";
import { receta } from "@/lib/datos";

/** Borde del plato en cada foto, en % del ancho y del alto: centro y radios. Un poco hacia adentro, para que no asome la mesa.
    Si cambia una foto, hay que medirla de nuevo. El encebollado no está porque su tazón no es un óvalo. */
const BORDE = {
  "locro-papa": { cx: 56.5, cy: 51, rx: 35.4, ry: 37.2 },
  "seco-pollo": { cx: 50.4, cy: 53.7, rx: 37.2, ry: 39.2 },
  "menestra-lenteja-carne": { cx: 50.8, cy: 50.1, rx: 41.6, ry: 42 },
  llapingachos: { cx: 52.3, cy: 51, rx: 39.2, ry: 39.2 },
} as const;

/** El plato de la foto sin la mesa. Es adorno: el plato con su descripción está en las filas. */
export function PlatoSuelto({ id, sizes, className = "" }: { id: keyof typeof BORDE; sizes: string; className?: string }) {
  const foto = receta(id).foto!;
  const { cx, cy, rx, ry } = BORDE[id];
  return (
    <div
      aria-hidden
      className={`overflow-hidden rounded-[50%] shadow-[0_2.5rem_4rem_-0.5rem_rgb(8_16_40/0.5)] ${className}`}
      style={{ aspectRatio: (rx * foto.ancho) / (ry * foto.alto) }}
    >
      <div
        className="relative"
        style={{ width: `${5000 / rx}%`, height: `${5000 / ry}%`, left: `${(-50 * (cx - rx)) / rx}%`, top: `${(-50 * (cy - ry)) / ry}%` }}
      >
        <Image src={foto.archivo} alt="" fill sizes={sizes} className="object-fill" />
      </div>
    </div>
  );
}
