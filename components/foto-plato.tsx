import Image from "next/image";
import type { Receta } from "@/lib/datos";

/** Mientras un plato no tenga foto propia no se muestra nada en su lugar. */
export function FotoPlato({ receta: { foto }, principal }: { receta: Receta; principal?: boolean }) {
  if (!foto) return null;
  return (
    <Image
      src={foto.archivo}
      alt={foto.descripcion}
      width={foto.ancho}
      height={foto.alto}
      sizes="(min-width: 1024px) 40rem, 100vw"
      loading={principal ? "eager" : "lazy"}
      className="mb-4 aspect-[3/2] w-full object-cover"
    />
  );
}
