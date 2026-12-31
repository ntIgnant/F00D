"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { BarraSemana, claveCompra } from "@/components/barra-semana";
import { BOTON, Cargando, ENLACE, SinMenu } from "@/components/sin-menu";
import { Explicacion, Fuente, Renglon, Ticket, useHoy } from "@/components/ticket";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import {
  DIAS_VIGENCIA_PRECIO, NOMBRE_SECCION, cantidad, dolares, fechaCorta, monto, nombreProducto, precioVencido,
} from "@/lib/formato";
import { type LineaCompra, type Plan, compraDe } from "@/lib/menu";
import { faltante, sumarADespensa } from "@/lib/semana";

const clave = (l: LineaCompra) => claveCompra(l.ingrediente.id, l.paquetes);

export function ListaCompras() {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  if (!estado.plan) return <SinMenu texto="Arma un menú y aquí aparecerá todo lo que tienes que comprar." />;
  return <Contenido estado={estado} plan={estado.plan} />;
}

function Contenido({ estado, plan }: { estado: Estado; plan: Plan }) {
  const { prefs, comprados, despensa } = estado;
  const [cambio, setCambio] = useState("");
  const avance = useRef<HTMLParagraphElement>(null);
  const compra = compraDe(plan, prefs, despensa);
  const lineas = compra.secciones.flatMap((s) => s.lineas);
  const listos = lineas.filter((l) => comprados.includes(clave(l)));
  const porComprar = compra.centavosTotal - listos.reduce((t, l) => t + l.centavos, 0);

  const marcar = (l: LineaCompra, si: boolean) =>
    guardar({ comprados: si ? [...comprados, clave(l)] : comprados.filter((c) => c !== clave(l)) });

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
    <>
      <BarraSemana compra={compra} estado={estado} />
      <div className="mx-auto grid max-w-5xl gap-8 px-5 pt-6 pb-12 lg:grid-cols-[1fr_22rem] lg:gap-14 lg:pt-10">
        <div className="lg:col-start-1 lg:row-start-1">
          <h1 className="text-[2rem] leading-[1.1] font-bold sm:text-4xl">Compras</h1>
          <p ref={avance} tabIndex={-1} role="status" className="mt-2 outline-none">
            {cambio} {progreso}
          </p>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="space-y-3 lg:sticky lg:top-32">
            <dl className="border-b-2 border-tinta pb-2 font-ticket">
              <Renglon fuerte nombre="Total, estimado" valor={dolares(compra.centavosTotal)} />
              {listos.length > 0 && <Renglon nombre="Falta comprar" valor={dolares(porComprar)} />}
            </dl>
            <Explicacion compra={compra} />
            <p className="text-base text-tinta-suave">
              Compras paquetes completos; lo que sobra te queda para otra semana. Los precios pueden variar según la tienda y
              el día.
            </p>
          </div>
        </div>

        <div className="space-y-8 lg:col-start-1 lg:row-start-2">
          {lineas.length > 0 && (
            <Ticket>
              {compra.secciones.map(({ seccion, lineas }) => (
                <section key={seccion} className="mb-6" aria-labelledby={seccion}>
                  <h2 id={seccion} className="border-b-2 border-dashed border-corte pb-1 text-base font-bold">
                    {NOMBRE_SECCION[seccion]}
                  </h2>
                  <ul>
                    {lineas.map((l) => (
                      <Linea
                        key={l.ingrediente.id}
                        l={l}
                        lista={comprados.includes(clave(l))}
                        alMarcar={(si) => marcar(l, si)}
                        alTener={() => tener(l, true)}
                      />
                    ))}
                  </ul>
                </section>
              ))}
              <dl className="border-t-2 border-tinta pt-2">
                <Renglon nombre="Frescos" valor={monto(compra.centavosFrescos)} />
                <Renglon nombre="Lo demás" valor={monto(compra.centavosOtros)} />
                <Renglon fuerte nombre="Total, estimado" valor={dolares(compra.centavosTotal)} />
              </dl>
              <p className="mt-2 text-[0.8125rem] text-tinta-suave">Si compras los frescos en el mercado, su costo puede cambiar.</p>
              <Fuente precios={lineas.map((l) => l.precio)} />
            </Ticket>
          )}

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
              <ul className="mt-2">
                {compra.yaTengo.map((l) => (
                  <li key={l.ingrediente.id} className="flex items-center justify-between gap-4 border-t border-corte py-2">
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
              <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
                {compra.enCasa.map((l) => (
                  <li key={l.ingrediente.id} className="flex justify-between gap-4 border-t border-corte py-2">
                    <span>{l.ingrediente.nombre}</span>
                    <span className="shrink-0">{cantidad(l.necesario, l.ingrediente.unidadBase)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

type PropsLinea = { l: LineaCompra; lista: boolean; alMarcar: (si: boolean) => void; alTener: () => void };

function Linea({ l, lista, alMarcar, alTener }: PropsLinea) {
  const hoy = useHoy();
  const { nombre, unidadBase: unidad } = l.ingrediente;
  const paquete = `${l.precio.cantidadEstimada ? "unos " : ""}${cantidad(l.precio.cantidad, unidad)}`;
  const suelto = (unidad === "unidad" || unidad === "atado") && l.precio.cantidad === 1;
  const comprar = suelto
    ? cantidad(l.paquetes, unidad)
    : `${l.paquetes} ${l.paquetes === 1 ? "paquete" : "paquetes"} de ${paquete}`;
  return (
    <li className="border-b border-corte py-3 last:border-b-0">
      <label className={`flex items-start gap-3 ${lista ? "text-tinta-suave" : ""}`}>
        <input
          type="checkbox"
          checked={lista}
          onChange={(e) => alMarcar(e.target.checked)}
          className="size-7 shrink-0 accent-azul"
        />
        <span className="grow pt-0.5">
          <span className={`block font-bold ${lista ? "line-through" : ""}`}>{nombre}</span>
          <span className="block">Compras {comprar}</span>
          <span className="block">Usas {cantidad(l.necesario, unidad)}</span>
          {l.deDespensa > 0 && <span className="block">Tienes {cantidad(l.deDespensa, unidad)}</span>}
        </span>
        <span className="pt-0.5 font-bold tabular-nums">{monto(l.centavos)}</span>
      </label>
      <div className="mt-1 ml-10 font-sans text-[0.9375rem]">
        <p className="text-tinta-suave">{nombreProducto(l.precio.producto)}</p>
        {hoy && precioVencido(l.precio.consultado, hoy) && (
          <p className="font-bold text-rojo">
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
          <button type="button" onClick={alTener} aria-label={`Ya lo tengo: ${nombre}`} className={`${BOTON} no-imprimir`}>
            Ya lo tengo
          </button>
        </div>
      </div>
    </li>
  );
}
