import Link from "next/link";
import type { ReactNode } from "react";
import { Icono, type NombreIcono } from "@/components/icono";
import { dolares } from "@/lib/formato";
import type { Compra } from "@/lib/menu";
import { avanceDe } from "@/lib/semana";

type PropsEncabezado = {
  icono?: NombreIcono;
  titulo: string;
  detalle: string;
  /** Enlaces de las flechas. Sin destino, la flecha queda desactivada. */
  anterior?: { href: string; nombre: string };
  siguiente?: { href: string; nombre: string };
};

export function EncabezadoSemana({ icono = "tienda", titulo, detalle, anterior, siguiente }: PropsEncabezado) {
  return (
    <div className="flex items-center gap-4">
      <span aria-hidden className="hidden size-13 shrink-0 place-items-center rounded-2xl border border-corte bg-papel sm:grid">
        <Icono nombre={icono} />
      </span>
      <div className="grow">
        <h1 className="text-[1.75rem] leading-[1.1] font-bold sm:text-[2rem]">{titulo}</h1>
        <p className="mt-1">{detalle}</p>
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
    <Link href={destino.href} aria-label={destino.nombre} title={destino.nombre} className={`${forma} border-borde bg-papel hover:border-azul hover:text-azul`}>
      <Icono nombre={icono} className="size-5" />
    </Link>
  );
}

const RADIO = 26;
const VUELTA = 2 * Math.PI * RADIO;

/** Tarjeta con anillo: cuánto del presupuesto usa la compra. */
export function TarjetaPresupuesto({ centavos, presupuesto }: { centavos: number; presupuesto: number }) {
  const parte = centavos / presupuesto;
  const pasado = centavos > presupuesto;
  return (
    <section aria-labelledby="presupuesto-semana" className="flex items-center gap-4 rounded-2xl border border-corte bg-papel p-4">
      <div className="relative grid size-18 shrink-0 place-items-center">
        <svg aria-hidden viewBox="0 0 64 64" fill="none" strokeWidth="7" className="absolute inset-0 -rotate-90">
          <circle cx="32" cy="32" r={RADIO} className="stroke-panel" />
          <circle
            cx="32"
            cy="32"
            r={RADIO}
            strokeDasharray={`${Math.min(1, parte) * VUELTA} ${VUELTA}`}
            className={pasado ? "stroke-rojo" : "stroke-azul"}
          />
        </svg>
        <span className="text-sm font-bold tabular-nums">{Math.round(parte * 100)}%</span>
      </div>
      <div>
        <h2 id="presupuesto-semana" className="text-base text-tinta-suave">
          Presupuesto
        </h2>
        <p className={pasado ? "font-bold text-rojo" : ""}>
          <mark className="px-1 font-ticket text-2xl font-bold text-tinta tabular-nums">{dolares(centavos)}</mark>{" "}
          <span className="whitespace-nowrap">de {dolares(presupuesto)}</span>
          {pasado && <span className="sr-only">, pasa del presupuesto</span>}
        </p>
      </div>
    </section>
  );
}

/** Tarjeta que lleva a las compras y muestra cuántos productos ya están marcados. */
export function TarjetaLista({ compra, comprados, href }: { compra: Compra; comprados: readonly string[]; href: string }) {
  const { listos, total } = avanceDe(compra, comprados);
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-2xl border border-corte bg-papel p-4 hover:text-azul">
      <span className="grow">
        <span className="block text-base text-tinta-suave">Lista de compras</span>
        <span className="block text-lg font-bold">{total === 0 ? "Nada que comprar" : `${listos}/${total} marcados`}</span>
        <Medida parte={total === 0 ? 1 : listos / total} />
      </span>
      <Icono nombre="siguiente" />
    </Link>
  );
}

export function Medida({ parte, alerta }: { parte: number; alerta?: boolean }) {
  return (
    <span aria-hidden className="mt-2 block h-2 overflow-hidden rounded-full bg-panel">
      <span className={`block h-full rounded-full ${alerta ? "bg-rojo" : "bg-azul"}`} style={{ width: `${Math.min(100, parte * 100)}%` }} />
    </span>
  );
}

export function Caja({ color, children }: { color: string; children: ReactNode }) {
  return <div className={`border-l-4 ${color} bg-papel px-4 py-3`}>{children}</div>;
}
