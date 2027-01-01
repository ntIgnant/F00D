"use client";

import { type ReactNode, useSyncExternalStore } from "react";
import { type Precio, SUPERMERCADOS } from "@/lib/datos";
import {
  DIAS_VIGENCIA_PRECIO, dolares, enumerar, fechaCorta, hoyEnEcuador, medidaCocina, monto, precioVencido,
} from "@/lib/formato";
import type { Compra, CostoPlato, LineaPlato } from "@/lib/menu";

const sinSuscripcion = () => () => {};

/** Fecha de hoy; null al generar la página, porque se publica días antes de que alguien la abra. */
export function useHoy(): string | null {
  return useSyncExternalStore(sinSuscripcion, () => hoyEnEcuador(), () => null);
}

/** Papel del ticket: solo se usa donde hay precios. */
export function Ticket({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`border-y-2 border-dashed border-borde bg-papel px-4 py-4 font-ticket text-[0.9375rem] leading-normal ${className}`}>
      {children}
    </div>
  );
}

/** Línea de cierre: nombre a la izquierda y monto a la derecha. */
export function Renglon({ nombre, valor, fuerte, alerta }: { nombre: string; valor: ReactNode; fuerte?: boolean; alerta?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 py-0.5 ${fuerte ? "font-bold" : ""} ${alerta ? "text-rojo" : ""}`}>
      <dt>{nombre}</dt>
      <dd className="shrink-0 tabular-nums">{valor}</dd>
    </div>
  );
}

/** Cierre obligatorio de todo ticket: de dónde salen los precios, cuándo se vieron y si ya son viejos. */
export function Fuente({ precios }: { precios: readonly Precio[] }) {
  const hoy = useHoy();
  const fechas = precios.map((p) => p.consultado).sort();
  const primera = fechas[0];
  const ultima = fechas.at(-1);
  if (!primera || !ultima) return null;
  const sitios = enumerar([...new Set(precios.map((p) => SUPERMERCADOS[p.supermercado].sitio))]);
  const vencidos = hoy ? fechas.filter((f) => precioVencido(f, hoy)).length : 0;
  return (
    <div className="text-[0.8125rem] text-tinta-suave">
      <p>
        Precios de {sitios}, {primera === ultima ? fechaCorta(primera) : `del ${fechaCorta(primera)} al ${fechaCorta(ultima)}`}
      </p>
      {vencidos > 0 && (
        <p className="mt-1 font-bold text-tinta">
          {vencidos === 1
            ? `1 precio tiene más de ${DIAS_VIGENCIA_PRECIO} días. Puede haber cambiado.`
            : `${vencidos} precios tienen más de ${DIAS_VIGENCIA_PRECIO} días. Pueden haber cambiado.`}
        </p>
      )}
    </div>
  );
}

const VISIBLES = 4;

type PropsTicketPlato = {
  titulo: string;
  costo: CostoPlato;
  personas: number;
  /** Muestra todas las líneas, incluidos los básicos: sirve de lista de ingredientes. */
  completo?: boolean;
  resaltar?: boolean;
};

/** Lo que usa un plato, en proporción. No es lo que se paga en caja: eso está en la lista de compras. */
export function TicketPlato({ titulo, costo, personas, completo, resaltar }: PropsTicketPlato) {
  const { lineas, enCasa, centavos } = costo;
  // Esconder una sola línea ocupa lo mismo que mostrarla.
  const corte = completo || lineas.length <= VISIBLES + 1 ? lineas.length : VISIBLES;
  const resto = lineas.slice(corte);
  const porPersona = dolares(Math.round(centavos / personas));
  return (
    <Ticket>
      <p className="font-bold">{titulo}</p>
      <p>
        {personas} {personas === 1 ? "persona" : "personas"}
      </p>
      <ul className="mt-2 border-t-2 border-dashed border-borde pt-2">
        {lineas.slice(0, corte).map((l) => (
          <Producto key={l.ingrediente.id} l={l} />
        ))}
        {completo && enCasa.map((l) => <Producto key={l.ingrediente.id} l={l} enCasa />)}
      </ul>
      {resto.length > 0 && (
        <details className="group">
          <summary className="flex min-h-11 list-none items-center justify-between gap-4 text-azul underline underline-offset-4 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{resto.length} más</span>
            <span className="hidden group-open:inline">Ver menos</span>
            <span className="tabular-nums group-open:hidden">{monto(resto.reduce((t, l) => t + l.centavos, 0))}</span>
          </summary>
          <ul className="pb-2">
            {resto.map((l) => (
              <Producto key={l.ingrediente.id} l={l} />
            ))}
          </ul>
        </details>
      )}
      <dl className="mt-1 border-t-2 border-tinta pt-2">
        {personas > 1 && <Renglon nombre="Todo el plato" valor={monto(centavos)} />}
        <Renglon fuerte nombre="Por persona, estimado" valor={resaltar ? <mark className="px-1">{porPersona}</mark> : porPersona} />
      </dl>
      <div className="mt-2">
        {enCasa.length > 0 && (
          <p className="text-[0.8125rem] text-tinta-suave">
            Sin básicos: {enumerar(enCasa.map((l) => l.ingrediente.nombre.toLowerCase()))}
          </p>
        )}
        <Fuente precios={lineas.map((l) => l.precio)} />
      </div>
    </Ticket>
  );
}

function Producto({ l, enCasa }: { l: LineaPlato; enCasa?: boolean }) {
  const { id, nombre, unidadBase } = l.ingrediente;
  return (
    <li className="grid grid-cols-[1fr_auto_4.25rem] items-baseline gap-x-3 py-0.5">
      <span>{nombre}</span>
      <span className="text-right">{medidaCocina(id, l.cantidad, unidadBase).replace(/unidad(es)?/, "uni")}</span>
      <span className="text-right tabular-nums">{enCasa ? <span className="text-tinta-suave">en casa</span> : l.centavos === 0 ? "< 0,01" : monto(l.centavos)}</span>
    </li>
  );
}

/** Por qué la compra cuesta más que los platos. Las cifras cuadran: usado + sobrante = total. */
export function Explicacion({ compra: c }: { compra: Compra }) {
  if (c.centavosTotal === 0) return null;
  return (
    <p>
      Tus platos usan <strong>{dolares(c.centavosUsados)}</strong>
      {c.centavosDespensa > 0 && " de lo que compras"}. La compra cuesta <strong>{dolares(c.centavosTotal)}</strong> porque
      los paquetes vienen completos; te sobran <strong>{dolares(c.centavosSobrantes)}</strong> en productos.
      {c.centavosDespensa > 0 && (
        <>
          {" "}
          Además usas <strong>{dolares(c.centavosDespensa)}</strong> de tu despensa, que no se pagan otra vez.
        </>
      )}
    </p>
  );
}

/** Cuentas de la semana: lo que usan los platos, lo que sale de la despensa, lo que sobra y lo que se paga. */
export function TicketSemana({ compra, presupuesto }: { compra: Compra; presupuesto: number }) {
  const diferencia = presupuesto - compra.centavosTotal;
  const lineas = compra.secciones.flatMap((s) => s.lineas);
  return (
    <Ticket>
      <div key={compra.centavosTotal} className="imprimiendo">
        <h2 className="font-bold">Cuentas de la semana</h2>
        <dl className="mt-2 border-t-2 border-dashed border-borde pt-2">
          <Renglon nombre="Lo que usan tus platos" valor={monto(compra.centavosUsados + compra.centavosDespensa)} />
          {compra.centavosDespensa > 0 && <Renglon nombre="De tu despensa" valor={`−${monto(compra.centavosDespensa)}`} />}
          <Renglon nombre="Lo que te sobra" valor={monto(compra.centavosSobrantes)} />
        </dl>
        <dl className="mt-2 border-t-2 border-tinta pt-2">
          <Renglon fuerte nombre="Total, estimado" valor={dolares(compra.centavosTotal)} />
          <Renglon nombre="Tu presupuesto" valor={monto(presupuesto)} />
          <Renglon
            fuerte
            alerta={diferencia < 0}
            nombre={diferencia < 0 ? "Te faltan" : "Te quedan"}
            valor={monto(Math.abs(diferencia))}
          />
        </dl>
        <div className="mt-2">
          {compra.enCasa.length > 0 && (
            <p className="text-[0.8125rem] text-tinta-suave">
              Sin básicos: {enumerar(compra.enCasa.map((l) => l.ingrediente.nombre.toLowerCase()))}
            </p>
          )}
          <Fuente precios={lineas.map((l) => l.precio)} />
        </div>
      </div>
    </Ticket>
  );
}
