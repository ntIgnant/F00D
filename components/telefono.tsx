import type { ReactNode } from "react";
import { FotoPlato } from "@/components/foto-plato";
import { Icono, type NombreIcono } from "@/components/icono";
import { receta } from "@/lib/datos";
import { DIAS, cantidad, contarPersonas, dolares, monto } from "@/lib/formato";
import { PERSONAS_EJEMPLO, SEMANA_EJEMPLO, centavosPorPersona, ejemploSemana } from "@/lib/inicio";

const { compra, presupuesto, lineas } = ejemploSemana();

/** Marco propio con una pantalla de ejemplo. Para lectores de pantalla es una sola imagen con su descripción. */
export function Telefono({ descripcion, children, className = "" }: { descripcion: string; children: ReactNode; className?: string }) {
  return (
    <div role="img" aria-label={descripcion} className={`aspect-[9/18.5] w-[min(19rem,100vw-2.5rem)] rounded-[3rem] bg-tinta p-2.5 ring-2 ring-azul-medio ${className}`}>
      <div className="relative size-full overflow-hidden rounded-[2.4rem] bg-mostrador text-tinta">
        {children}
        <span className="absolute top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-tinta" />
      </div>
    </div>
  );
}

const SECCIONES: [NombreIcono, string][] = [
  ["semana", "Semana"], ["compras", "Compras"], ["recetas", "Recetas"], ["despensa", "Despensa"], ["favorito", "Favoritos"],
];

function Barra({ activa }: { activa: string }) {
  return (
    <div className="absolute inset-x-0 bottom-0 grid grid-cols-5 border-t border-corte bg-papel pt-1.5 pb-4 text-[0.625rem]">
      {SECCIONES.map(([icono, texto]) => (
        <span key={texto} className={`flex flex-col items-center ${texto === activa ? "font-bold text-azul" : ""}`}>
          <Icono nombre={icono} className="size-5" />
          {texto}
        </span>
      ))}
    </div>
  );
}

function Total() {
  return (
    <>
      <p className="flex justify-between text-xs">
        <span>Tu compra, estimada</span>
        <strong>Te quedan {dolares(presupuesto - compra.centavosTotal)}</strong>
      </p>
      <p className="mt-1.5 text-sm">
        <span className="bg-resaltador px-1.5 font-ticket text-[1.75rem] leading-tight font-bold tracking-tighter text-tinta">{dolares(compra.centavosTotal)}</span>{" "}
        de {dolares(presupuesto)}
      </p>
      <span className="mt-2.5 block h-2 overflow-hidden rounded-full bg-azul-medio">
        <span className="block h-full rounded-full bg-papel" style={{ width: `${(compra.centavosTotal / presupuesto) * 100}%` }} />
      </span>
    </>
  );
}

export const TEXTO_SEMANA = `Ejemplo de la app: menú de cinco almuerzos para ${contarPersonas(PERSONAS_EJEMPLO)}. La compra cuesta ${dolares(compra.centavosTotal)}, estimado, de un presupuesto de ${dolares(presupuesto)}.`;

export function PantallaSemana() {
  return (
    <>
      <div className="bg-azul px-4 pt-10 pb-4 text-white">
        <p className="ancha mb-3 text-xl leading-none">5 almuerzos</p>
        <Total />
      </div>
      <div className="space-y-2.5 p-3">
        {SEMANA_EJEMPLO.map((id, n) => {
          const r = receta(id);
          return (
            <div key={id} className="flex items-center gap-3 rounded-2xl bg-papel p-2">
              <FotoPlato receta={r} miniatura />
              <div className="min-w-0">
                <p className="text-[0.6875rem] text-tinta-suave">{DIAS[n]}</p>
                <p className="text-[0.9375rem] leading-tight font-bold">{r.nombre}</p>
                <p className="mt-0.5 font-ticket text-base leading-tight font-bold tracking-tighter">
                  {dolares(centavosPorPersona(id))} <span className="font-sans text-[0.6875rem] font-normal tracking-normal text-tinta-suave">por persona</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <Barra activa="Semana" />
    </>
  );
}

export const TEXTO_PRESUPUESTO = `Ejemplo de la app: eliges un presupuesto de ${dolares(presupuesto)} para ${contarPersonas(PERSONAS_EJEMPLO)}.`;

export function PantallaPresupuesto() {
  return (
    <div className="flex h-full flex-col bg-hoja pt-10">
      <p className="ancha px-4 pt-1 pb-5 text-[1.75rem] leading-none">Presupuesto</p>
      <div className="flex grow flex-col rounded-t-[20px] bg-papel p-4 pb-7">
        <span className="grid grid-cols-5 gap-1">
          {[0, 1, 2, 3, 4].map((n) => (
            <span key={n} className={`h-1.5 rounded-full ${n < 2 ? "bg-azul" : "bg-corte"}`} />
          ))}
        </span>
        <p className="mt-6 font-bold">¿Cuánto quieres gastar?</p>
        <p className="mt-2 rounded-xl border-2 border-azul px-3 py-3 font-ticket text-[2.5rem] leading-none font-bold tracking-tighter">{dolares(presupuesto)}</p>
        <p className="mt-7 font-bold">¿Para cuántos cocinas?</p>
        <p className="mt-2 grid grid-cols-6 gap-1.5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span key={n} className={`grid h-10 place-items-center rounded-xl border ${n === PERSONAS_EJEMPLO ? "border-azul bg-azul font-bold text-white" : "border-borde"}`}>
              {n}
            </span>
          ))}
        </p>
        <p className="mt-7 font-bold">¿Cuántos días?</p>
        <p className="mt-2 grid grid-cols-2 gap-1.5">
          <span className="grid h-10 place-items-center rounded-xl border border-azul bg-azul font-bold text-white">5 días</span>
          <span className="grid h-10 place-items-center rounded-xl border border-borde">7 días</span>
        </p>
        <span className="mt-auto grid h-12 place-items-center rounded-xl bg-azul font-bold text-white">Siguiente</span>
      </div>
    </div>
  );
}

export const TEXTO_LISTA = `Ejemplo de la app: lista de compras con ${lineas.length} productos. Total estimado: ${dolares(compra.centavosTotal)}.`;
const MARCADOS = 3;

/** Una línea de la lista, como en Compras. */
export function LineaLista({ n }: { n: number }) {
  const l = lineas[n]!;
  const listo = n < MARCADOS;
  const { nombre, unidadBase } = l.ingrediente;
  return (
    <p className="flex items-center gap-2.5 py-2 text-sm leading-tight">
      <span className={`grid size-5 shrink-0 place-items-center rounded-md ${listo ? "bg-azul text-white" : "border-2 border-borde"}`}>
        {listo && <Icono nombre="cocinado" className="size-4" />}
      </span>
      <span className={`grow ${listo ? "text-tinta-suave line-through" : "font-bold"}`}>{nombre}</span>
      <span className="shrink-0 text-xs text-tinta-suave">{cantidad(l.paquetes * l.precio.cantidad, unidadBase).replace(/unidad(es)?/, "uni")}</span>
      <span className="w-9 shrink-0 text-right font-ticket font-bold tracking-tighter">{monto(l.centavos)}</span>
    </p>
  );
}

export function PantallaLista() {
  return (
    <>
      <div className="bg-azul px-4 pt-10 pb-4 text-white">
        <p className="ancha mb-3 text-xl leading-none">{lineas.length} productos</p>
        <Total />
      </div>
      <div className="m-3 divide-y divide-corte rounded-2xl bg-papel px-3 py-1">
        {lineas.map((l, n) => (
          <LineaLista key={l.ingrediente.id} n={n} />
        ))}
      </div>
      <Barra activa="Compras" />
    </>
  );
}
