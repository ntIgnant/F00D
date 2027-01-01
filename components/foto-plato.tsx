import Image from "next/image";
import type { Receta } from "@/lib/datos";

type Props = {
  receta: Receta;
  /** La grande de la receta: se carga enseguida y con más resolución. */
  principal?: boolean;
  /** Se carga sin esperar a verse, con menos prioridad: en una fila en movimiento llegaría tarde. */
  enseguida?: boolean;
  /** Cuadrada y pequeña, del tamaño de la miniatura ilustrada. */
  miniatura?: boolean;
  /** Ancho que ocupa, si no es el de una tarjeta ni el de la receta. */
  sizes?: string;
  className?: string;
};

/** Imagen del plato, generada o propia. Si no tiene, no muestra nada: quien la usa pone la ilustración. */
export function FotoPlato({ receta: { foto }, principal, enseguida, miniatura, sizes, className = "" }: Props) {
  if (!foto) return null;
  return (
    <Image
      src={foto.archivo}
      alt={foto.descripcion}
      width={foto.ancho}
      height={foto.alto}
      sizes={sizes ?? (miniatura ? "8rem" : principal ? "(min-width: 1280px) 30rem, 100vw" : "(min-width: 1200px) 22rem, (min-width: 768px) 50vw, 100vw")}
      loading={principal || enseguida ? "eager" : "lazy"}
      fetchPriority={enseguida ? "low" : undefined}
      className={`${miniatura ? "size-20 shrink-0 rounded-xl" : "aspect-[3/2] w-full"} object-cover ${className}`}
    />
  );
}
