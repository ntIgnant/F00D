import Link from "next/link";
import type { ReactNode } from "react";
import { Icono } from "@/components/icono";
import { dolares } from "@/lib/formato";
import type { Compra } from "@/lib/menu";
import { avanceDe } from "@/lib/semana";

type PropsEncabezado = {
  titulo: string;
  detalle: string;
  /** Enlaces de las flechas. Sin destino, la flecha queda desactivada. */
  anterior?: { href: string; nombre: string };
  siguiente?: { href: string; nombre: string };
};

export function EncabezadoSemana({ titulo, detalle, anterior, siguiente }: PropsEncabezado) {
  return (
    <div className="flex items-center gap-4">
      <div className="grow">
        <h1 className="ancha text-[2rem] leading-none sm:text-[2.75rem]">{titulo}</h1>
        <p className="mt-2">{detalle}</p>
      </div>
      <div className="no-imprimir flex shrink-0 gap-2 self-start sm:self-center">
        <Flecha icono="anterior" destino={anterior} />
        <Flecha icono="siguiente" destino={siguiente} />
      </div>
    </div>
  );
}

function Flecha({ icono, destino }: { icono: "anterior" | "siguiente"; destino?: { href: string; nombre: string } }) {
  const forma = "grid size-11 place-items-center rounded-full border";
  if (!destino) {
    return (
      <span aria-hidden className={`${forma} border-corte text-borde`}>
        <Icono nombre={icono} className="size-5" />
      </span>
    );
  }
  return (
    <Link href={destino.href} aria-label={destino.nombre} title={destino.nombre} className={`${forma} border-papel bg-papel hover:border-azul hover:text-azul`}>
      <Icono nombre={icono} className="size-5" />
    </Link>
  );
}

/** Cuánto cuesta la compra y cuánto queda del presupuesto. */
export function TarjetaPresupuesto({ centavos, presupuesto }: { centavos: number; presupuesto: number }) {
  return (
    <section aria-label="Presupuesto" className="rounded-[20px] bg-azul p-5 text-white">
      <ResumenCompra centavos={centavos} presupuesto={presupuesto} />
    </section>
  );
}

/** Total resaltado, lo que queda y barra. Va siempre sobre azul. */
export function ResumenCompra({ centavos, presupuesto }: { centavos: number; presupuesto: number }) {
  const queda = presupuesto - centavos;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2>Tu compra, estimada</h2>
        <p className={`font-bold ${queda < 0 ? "rounded-full bg-papel px-3 text-rojo" : ""}`}>
          {queda < 0 ? "Te faltan" : "Te quedan"} {dolares(Math.abs(queda))}
        </p>
      </div>
      <p className="mt-2">
        <mark className="px-2 font-ticket text-[2rem] font-bold tracking-tighter text-tinta tabular-nums">{dolares(centavos)}</mark>{" "}
        <span className="whitespace-nowrap">de {dolares(presupuesto)}</span>
      </p>
      <span aria-hidden className="mt-3 block h-2.5 overflow-hidden rounded-full bg-azul-medio">
        <span className="block h-full rounded-full bg-papel" style={{ width: `${Math.min(100, (centavos / presupuesto) * 100)}%` }} />
      </span>
    </>
  );
}

/** Tarjeta que lleva a las compras y muestra cuántos productos ya están marcados. */
export function TarjetaLista({ compra, comprados, href }: { compra: Compra; comprados: readonly string[]; href: string }) {
  const { listos, total } = avanceDe(compra, comprados);
  return (
    <Link href={href} className="group flex flex-col rounded-[20px] bg-papel p-5">
      <span className="flex flex-wrap justify-between gap-x-4">
        <span>Lista de compras</span>
        {total > 0 && (
          <span className="text-tinta-suave">
            {listos}/{total} marcados
          </span>
        )}
      </span>
      <span className="ancha mt-1 text-[1.875rem] leading-tight">
        {total === 0 ? "Nada que comprar" : total === 1 ? "1 producto" : `${total} productos`}
      </span>
      <span className="mt-auto flex items-center gap-1 font-bold text-azul group-hover:underline group-hover:underline-offset-4">
        Ir a comprar
        <Icono nombre="siguiente" className="size-5" />
      </span>
      <Medida parte={total === 0 ? 1 : listos / total} />
    </Link>
  );
}

function Medida({ parte }: { parte: number }) {
  return (
    <span aria-hidden className="mt-2 block h-2 overflow-hidden rounded-full bg-panel">
      <span className="block h-full rounded-full bg-azul" style={{ width: `${Math.min(100, parte * 100)}%` }} />
    </span>
  );
}

export function Caja({ color, children }: { color: string; children: ReactNode }) {
  return <div className={`rounded-xl border-l-8 ${color} bg-papel px-4 py-3`}>{children}</div>;
}
