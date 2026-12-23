"use client";

import { Cartel } from "@/components/cartel";
import { Cargando, SinMenu } from "@/components/sin-menu";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import { fechaPrecios } from "@/lib/datos";
import { NOMBRE_SECCION, cantidad, dolares, fechaLarga } from "@/lib/formato";
import { type LineaCompra, type Plan, calcularCompra, platosDe } from "@/lib/menu";

const clave = (l: LineaCompra) => `${l.ingrediente.id}:${l.paquetes}`;

export function ListaCompras() {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  if (!estado.plan) return <SinMenu texto="Arma un menú y aquí aparecerá todo lo que tienes que comprar." />;
  return <Contenido estado={estado} plan={estado.plan} />;
}

function Contenido({ estado: { prefs, comprados }, plan }: { estado: Estado; plan: Plan }) {
  const compra = calcularCompra(platosDe(plan), prefs);
  const lineas = compra.secciones.flatMap((s) => s.lineas);
  const listos = lineas.filter((l) => comprados.includes(clave(l)));
  const porComprar = compra.centavosTotal - listos.reduce((t, l) => t + l.centavos, 0);

  const marcar = (l: LineaCompra, si: boolean) =>
    guardar({ comprados: si ? [...comprados, clave(l)] : comprados.filter((c) => c !== clave(l)) });

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-5 pt-8 pb-12 lg:grid-cols-[1fr_20rem] lg:gap-14 lg:pt-12">
      <div className="lg:order-2">
        <div className="lg:sticky lg:top-8">
          <Cartel>
            <p className="font-bold">Total estimado</p>
            <p className="font-rotulo text-6xl leading-tight text-cebolla">{dolares(compra.centavosTotal)}</p>
            <p className="text-base">Precios de Tía al {fechaLarga(fechaPrecios)}</p>
          </Cartel>
          <dl className="mt-4 space-y-2">
            <Subtotal nombre="Frescos" centavos={compra.centavosFrescos} />
            <Subtotal nombre="Lo demás" centavos={compra.centavosOtros} />
            {listos.length > 0 && <Subtotal nombre="Falta comprar" centavos={porComprar} />}
          </dl>
          <p className="mt-4 text-base">
            Si compras los frescos en el mercado, ese subtotal puede cambiar. Los precios varían según la tienda y el día.
          </p>
        </div>
      </div>

      <div>
        <h1 className="font-rotulo text-4xl leading-tight text-hoja sm:text-5xl">Lista de compras</h1>
        <p role="status" className="mt-2">
          {listos.length === lineas.length
            ? "Ya tienes todo."
            : `${listos.length} de ${lineas.length} productos listos.`}
        </p>
        {compra.secciones.map(({ seccion, lineas }) => (
          <section key={seccion} className="mt-8" aria-labelledby={seccion}>
            <h2 id={seccion} className="font-rotulo text-2xl text-cebolla">
              {NOMBRE_SECCION[seccion]}
            </h2>
            <ul className="mt-2">
              {lineas.map((l) => (
                <Linea key={l.ingrediente.id} l={l} lista={comprados.includes(clave(l))} alMarcar={(si) => marcar(l, si)} />
              ))}
            </ul>
          </section>
        ))}
        {compra.enCasa.length > 0 && (
          <section className="mt-10 bg-brote px-5 py-5" aria-labelledby="en-casa">
            <h2 id="en-casa" className="font-rotulo text-2xl text-hoja">
              Revisa que tengas en casa
            </h2>
            <p className="text-base">No están sumados al total.</p>
            <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2">
              {compra.enCasa.map((l) => (
                <li key={l.ingrediente.id} className="flex justify-between gap-4">
                  <span>{l.ingrediente.nombre}</span>
                  <span className="shrink-0">{cantidad(l.necesario, l.ingrediente.unidadBase)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function Subtotal({ nombre, centavos }: { nombre: string; centavos: number }) {
  return (
    <div className="flex justify-between border-b-2 border-brote pb-2">
      <dt>{nombre}</dt>
      <dd className="font-bold tabular-nums">{dolares(centavos)}</dd>
    </div>
  );
}

function Linea({ l, lista, alMarcar }: { l: LineaCompra; lista: boolean; alMarcar: (si: boolean) => void }) {
  const unidad = l.ingrediente.unidadBase;
  const paquete = `${l.precio.cantidadEstimada ? "unos " : ""}${cantidad(l.precio.cantidad, unidad)}`;
  const suelto = (unidad === "unidad" || unidad === "atado") && l.precio.cantidad === 1;
  const comprar = suelto
    ? cantidad(l.paquetes, unidad)
    : `${l.paquetes} ${l.paquetes === 1 ? "paquete" : "paquetes"} de ${paquete}`;
  return (
    <li className="border-b-2 border-brote">
      <label className={`flex items-start gap-4 pt-3 ${lista ? "opacity-75" : ""}`}>
        <input
          type="checkbox"
          checked={lista}
          onChange={(e) => alMarcar(e.target.checked)}
          className="mt-0.5 size-7 shrink-0 accent-hoja"
        />
        <span className="grow">
          <span className={`block font-bold ${lista ? "line-through" : ""}`}>{l.ingrediente.nombre}</span>
          <span className="block text-base">
            {comprar}; usas {cantidad(l.necesario, unidad)}
          </span>
        </span>
        <span className="font-bold tabular-nums">{dolares(l.centavos)}</span>
      </label>
      <a
        href={l.precio.enlace}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ver ${l.ingrediente.nombre} en Tía (se abre en otra pestaña)`}
        className="no-imprimir ml-11 inline-flex min-h-10 items-center text-base text-hoja underline underline-offset-4"
      >
        Ver en Tía
      </a>
    </li>
  );
}
