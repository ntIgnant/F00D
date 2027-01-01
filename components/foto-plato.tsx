import Image from "next/image";
import type { Receta } from "@/lib/datos";

type Props = { receta: Receta; principal?: boolean; className?: string };

/** Mientras un plato no tenga foto propia no se muestra nada en su lugar. */
export function FotoPlato({ receta: { foto }, principal, className = "" }: Props) {
  if (!foto) return null;
  return (
    <Image
      src={foto.archivo}
      alt={foto.descripcion}
      width={foto.ancho}
      height={foto.alto}
      sizes="(min-width: 1200px) 22rem, (min-width: 768px) 50vw, 100vw"
      loading={principal ? "eager" : "lazy"}
      className={`aspect-[3/2] w-full object-cover ${className}`}
    />
  );
}
