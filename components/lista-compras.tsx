"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Medida } from "@/components/resumen-semana";
import { BOTON, Cargando, ENLACE, SinMenu } from "@/components/sin-menu";
import { Explicacion, Fuente, Renglon, Ticket, useHoy } from "@/components/ticket";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import {
  DIAS_VIGENCIA_PRECIO, NOMBRE_SECCION, cantidad, contarPersonas, dolares, fechaCorta, monto, nombreProducto, precioVencido,
} from "@/lib/formato";
import { type LineaCompra, type Plan, compraDe } from "@/lib/menu";
import { claveCompra, faltante, sumarADespensa } from "@/lib/semana";
import { type Cual, cambiosDe, semanaDe } from "@/lib/semanas";

const clave = (l: LineaCompra) => claveCompra(l.ingrediente.id, l.paquetes);

export function ListaCompras({ cual = "actual" }: { cual?: Cual }) {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  const { plan } = semanaDe(estado, cual);
  if (plan) return <Contenido key={cual} todo={estado} plan={plan} cual={cual} />;
  if (!estado.plan) return <SinMenu texto="Arma un menú y aquí aparecerá todo lo que tienes que comprar." />;
  return (
    <div className="mx-auto max-w-[41.5rem] px-5 pt-8 pb-12">
      <h1 className="text-[2rem] leading-[1.1] font-bold">Compras de la próxima semana</h1>
      <p className="mt-3">
        Primero{" "}
        <Link href="/proxima" className={ENLACE}>
          arma la próxima semana
        </Link>
        .
      </p>
    </div>
  );
}

function Contenido({ todo, plan, cual }: { todo: Estado; plan: Plan; cual: Cual }) {
  const { prefs } = todo;
  const { comprados, despensa } = semanaDe(todo, cual);
  const esActual = cual === "actual";
  const [cambio, setCambio] = useState("");
  const avance = useRef<HTMLParagraphElement>(null);
  const compra = compraDe(plan, prefs, despensa);
  const lineas = compra.secciones.flatMap((s) => s.lineas);
  const listos = lineas.filter((l) => comprados.includes(clave(l)));
  const porComprar = compra.centavosTotal - listos.reduce((t, l) => t + l.centavos, 0);
  const presupuesto = Math.round(prefs.presupuesto * 100);
  const queda = presupuesto - compra.centavosTotal;

  const marcar = (l: LineaCompra, si: boolean) =>
    guardar(cambiosDe(todo, cual, { comprados: si ? [...comprados, clave(l)] : comprados.filter((c) => c !== clave(l)) }));

  function tener(l: LineaCompra, si: boolean) {
    const { id, nombre } = l.ingrediente;
    const { [id]: _, ...sinEl } = despensa;
    guardar({
      despensa: si ? sumarADespensa(despensa, { [id]: faltante(compra, id) }) : sinEl,
      comprados: comprados.filter((c) => c !== clave(l)),
    });
    setCambio(si ? `${nombre}: ya está en tu despensa y no suma al total.` : `${nombre}: ya no está en tu despensa.`);
    // El botón tocado desaparece: sin esto, quien usa teclado vuelve al inicio de la página.
    avance.current?.focus({ preventScroll: true });
  }

  const progreso =
    lineas.length === 0
      ? "Ya tienes todo. No necesitas comprar nada."
      : listos.length === lineas.length
        ? "Compraste todo."
        : `${listos.length} de ${lineas.length} productos comprados.`;

  return (
    <div className="mx-auto max-w-[41.5rem] px-5 pt-6 pb-12 lg:pt-8">
      <h1 className="text-[2rem] leading-[1.1] font-bold sm:text-4xl">{esActual ? "Compras" : "Compras de la próxima semana"}</h1>
      <p className="mt-2">
        {lineas.length === 1 ? "1 producto" : `${lineas.length} productos`} para {contarPersonas(prefs.personas)}
        {!esActual && (
          <>
            .{" "}
            <Link href="/proxima" className={ENLACE}>
              Ver el menú
            </Link>
          </>
        )}
      </p>

      <section aria-label="Total y avance" className="mt-5 rounded-2xl border border-corte bg-papel p-5">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <p>
            <span className="block text-base text-tinta-suave">Total, estimado</span>
            <mark className="px-1 font-ticket text-3xl font-bold tabular-nums">{dolares(compra.centavosTotal)}</mark> de {dolares(presupuesto)}
          </p>
          <p className={`font-bold ${queda < 0 ? "text-rojo" : ""}`}>
            {queda < 0 ? "Te faltan" : "Te quedan"} {dolares(Math.abs(queda))}
          </p>
        </div>
        <Medida parte={compra.centavosTotal / presupuesto} alerta={queda < 0} />
        <p ref={avance} tabIndex={-1} role="status" className="mt-4 outline-none">
          {cambio} {progreso}
          {listos.length > 0 && porComprar > 0 && ` Te falta comprar ${dolares(porComprar)}.`}
        </p>
        <div className="mt-3 border-t border-corte pt-3 text-base">
          <Explicacion compra={compra} />
        </div>
      </section>

      <div className="mt-8 space-y-8">
        {compra.secciones.map(({ seccion, lineas }) => (
          <section key={seccion} aria-labelledby={seccion}>
            <h2 id={seccion} className="text-2xl leading-tight font-bold">
              {NOMBRE_SECCION[seccion]}
            </h2>
            <ul className="mt-3 space-y-3">
              {lineas.map((l) => (
                <Linea
                  key={l.ingrediente.id}
                  l={l}
                  lista={comprados.includes(clave(l))}
                  alMarcar={(si) => marcar(l, si)}
                  alTener={esActual ? () => tener(l, true) : undefined}
                />
              ))}
            </ul>
          </section>
        ))}

        {compra.yaTengo.length > 0 && (
          <section aria-labelledby="ya-tengo">
            <h2 id="ya-tengo" className="text-2xl leading-tight font-bold">
              Ya lo tienes
            </h2>
            <p className="text-base text-tinta-suave">
              Sale de tu{" "}
              <Link href="/despensa" className={ENLACE}>
                despensa
              </Link>{" "}
              y no está sumado al total.
            </p>
            <ul className="mt-3 space-y-3">
              {compra.yaTengo.map((l) => (
                <li key={l.ingrediente.id} className="flex items-center justify-between gap-4 rounded-2xl border border-corte bg-papel p-4">
                  <span>
                    <span className="block font-bold">{l.ingrediente.nombre}</span>
                    <span className="block text-base">Necesitas {cantidad(l.necesario, l.ingrediente.unidadBase)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => tener(l, false)}
                    aria-label={`Ya no lo tengo: ${l.ingrediente.nombre}`}
                    className={`${BOTON} no-imprimir shrink-0`}
                  >
                    Ya no lo tengo
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {compra.enCasa.length > 0 && (
          <section aria-labelledby="en-casa">
            <h2 id="en-casa" className="text-2xl leading-tight font-bold">
              Revisa que tengas en casa
            </h2>
            <p className="text-base text-tinta-suave">Son tus básicos. No están sumados al total.</p>
            <ul className="mt-3 rounded-2xl border border-corte bg-papel px-4">
              {compra.enCasa.map((l) => (
                <li key={l.ingrediente.id} className="flex justify-between gap-4 border-b border-corte py-3 last:border-b-0">
                  <span>{l.ingrediente.nombre}</span>
                  <span className="shrink-0">{cantidad(l.necesario, l.ingrediente.unidadBase)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {lineas.length > 0 && (
          <Ticket>
            <dl>
              <Renglon nombre="Frescos" valor={monto(compra.centavosFrescos)} />
              <Renglon nombre="Lo demás" valor={monto(compra.centavosOtros)} />
            </dl>
            <dl className="mt-2 border-t-2 border-tinta pt-2">
              <Renglon fuerte nombre="Total, estimado" valor={dolares(compra.centavosTotal)} />
            </dl>
            <p className="mt-2 text-[0.8125rem] text-tinta-suave">
              Si compras los frescos en el mercado, su costo puede cambiar. Los precios pueden variar según la tienda y el día.
            </p>
            <Fuente precios={lineas.map((l) => l.precio)} />
          </Ticket>
        )}
      </div>
    </div>
  );
}

type PropsLinea = {
  l: LineaCompra;
  lista: boolean;
  alMarcar: (si: boolean) => void;
  /** Solo en la semana actual: la despensa de la próxima depende de lo que se cocine en esta. */
  alTener?: () => void;
};

function Linea({ l, lista, alMarcar, alTener }: PropsLinea) {
  const hoy = useHoy();
  const { nombre, unidadBase: unidad } = l.ingrediente;
  const paquete = `${l.precio.cantidadEstimada ? "unos " : ""}${cantidad(l.precio.cantidad, unidad)}`;
  const suelto = (unidad === "unidad" || unidad === "atado") && l.precio.cantidad === 1;
  const comprar = suelto
    ? cantidad(l.paquetes, unidad)
    : `${l.paquetes} ${l.paquetes === 1 ? "paquete" : "paquetes"} de ${paquete}`;
  return (
    <li className="rounded-2xl border border-corte bg-papel p-4">
      <label className={`flex items-start gap-3 ${lista ? "text-tinta-suave" : ""}`}>
        <input
          type="checkbox"
          checked={lista}
          onChange={(e) => alMarcar(e.target.checked)}
          className="size-7 shrink-0 accent-azul"
        />
        <span className="grow pt-0.5">
          <span className={`block font-bold ${lista ? "line-through" : ""}`}>{nombre}</span>
          <span className="block text-base">
            Compras {comprar}, usas {cantidad(l.necesario, unidad)}
            {l.deDespensa > 0 && ` y tienes ${cantidad(l.deDespensa, unidad)}`}
          </span>
        </span>
        <span className="pt-0.5 font-ticket font-bold tabular-nums">{monto(l.centavos)}</span>
      </label>
      <div className="mt-1 ml-10 text-[0.9375rem]">
        <p className="text-tinta-suave">{nombreProducto(l.precio.producto)}</p>
        {hoy && precioVencido(l.precio.consultado, hoy) && (
          <p className="font-bold">
            Este precio tiene más de {DIAS_VIGENCIA_PRECIO} días. Puede haber cambiado.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <a
            href={l.precio.enlace}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-azul underline underline-offset-4"
          >
            <span>
              Precio en tia.com.ec, visto el {fechaCorta(l.precio.consultado)}
              <span className="sr-only">: {nombre} (se abre en otra pestaña)</span>
            </span>
          </a>
          {alTener && (
            <button type="button" onClick={alTener} aria-label={`Ya lo tengo: ${nombre}`} className={`${BOTON} no-imprimir`}>
              Ya lo tengo
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
