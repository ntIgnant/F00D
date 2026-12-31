"use client";

import Link from "next/link";
import { useState } from "react";
import { FotoPlato } from "@/components/foto-plato";
import { BOTON, BOTON_PRINCIPAL, Cargando, SinMenu } from "@/components/sin-menu";
import { Explicacion, Fuente, Renglon, Ticket, TicketPlato, enumerar } from "@/components/ticket";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import { type Receta, receta } from "@/lib/datos";
import { DIAS, NOMBRE_REGION, dolares, monto } from "@/lib/formato";
import { type Plan, armarMenu, calcularCompra, cambiarPlato, costoPlato, lugar, platosDe } from "@/lib/menu";

export function MenuSemanal() {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  if (!estado.plan) return <SinMenu texto="Dinos cuántos son y cuánto quieren gastar para armar la semana." />;
  return <Contenido estado={estado} plan={estado.plan} />;
}

function Contenido({ estado: { prefs, tengo }, plan }: { estado: Estado; plan: Plan }) {
  const [aviso, setAviso] = useState("");
  const ids = platosDe(plan);
  const compra = calcularCompra(ids, prefs, tengo);
  const presupuesto = Math.round(prefs.presupuesto * 100);
  const diferencia = presupuesto - compra.centavosTotal;
  const repite = new Set(ids).size < ids.length;
  const comprar = compra.secciones.flatMap((s) => s.lineas);

  function cambiar(indice: number, tipo: Receta["tipo"]) {
    const nuevo = cambiarPlato(plan, indice, tipo, prefs, Math.random, tengo);
    if (!nuevo) {
      setAviso("No quedan otros platos con tus preferencias.");
      return;
    }
    guardar({ plan: nuevo });
    const total = calcularCompra(platosDe(nuevo), prefs, tengo).centavosTotal;
    setAviso(`${DIAS[indice]}: ahora es ${receta(nuevo.dias[indice]![tipo]!).nombre}. La compra queda en ${dolares(total)}.`);
  }

  function fijar(indice: number, tipo: Receta["tipo"]) {
    const l = lugar(indice, tipo);
    guardar({
      plan: { ...plan, fijados: plan.fijados.includes(l) ? plan.fijados.filter((x) => x !== l) : [...plan.fijados, l] },
    });
  }

  function otroMenu() {
    if (plan.fijados.length >= ids.length) {
      setAviso("Todos los platos están fijados. Suelta alguno para armar otro menú.");
      return;
    }
    const resultado = armarMenu(prefs, Math.random, { previo: plan });
    if (!resultado.ok) return;
    guardar({ plan: resultado.plan, comprados: [], tengo: [] });
    const antes = new Set(ids);
    const igual = platosDe(resultado.plan).every((id) => antes.has(id));
    const n = resultado.plan.fijados.length;
    setAviso(
      [
        igual ? "No encontramos un menú distinto que convenga más." : "Listo, este es otro menú.",
        n === 1 ? "Conservamos el plato que fijaste." : n > 1 ? `Conservamos los ${n} platos que fijaste.` : "",
        tengo.length > 0 ? "La lista vuelve a contar lo que ya tenías." : "",
      ]
        .filter(Boolean)
        .join(" "),
    );
    window.scrollTo({ top: 0 });
  }

  const fila = (i: number, tipo: Receta["tipo"], id: string) => (
    <Plato
      key={tipo}
      r={receta(id)}
      prefs={prefs}
      dia={DIAS[i]!.toLowerCase()}
      fijado={plan.fijados.includes(lugar(i, tipo))}
      alFijar={() => fijar(i, tipo)}
      alCambiar={() => cambiar(i, tipo)}
    />
  );

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-5 pt-8 pb-12 lg:grid-cols-[1fr_22rem] lg:gap-14 lg:pt-12">
      <div className="lg:col-start-1 lg:row-start-1">
        <h1 className="text-[2rem] leading-[1.1] font-bold sm:text-4xl">Menú de la semana</h1>
        <p className="mt-2">
          Almuerzos para {prefs.personas} {prefs.personas === 1 ? "persona" : "personas"}, {prefs.dias} días.
        </p>
      </div>

      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="lg:sticky lg:top-8">
          <Ticket>
            {/* La clave vuelve a imprimir el ticket cuando cambia el menú. */}
            <div key={ids.join()} className="imprimiendo">
              <p className="font-bold">Compra de la semana</p>
              <dl className="mt-2 border-t-2 border-dashed border-corte pt-2">
                <Renglon nombre="Lo que usan tus platos" valor={monto(compra.centavosUsados)} />
                <Renglon nombre="Lo que te sobra" valor={monto(compra.centavosSobrantes)} />
              </dl>
              <dl className="mt-2 border-t-2 border-tinta pt-2 text-lg">
                <Renglon fuerte nombre="Total, estimado" valor={<mark className="px-1">{dolares(compra.centavosTotal)}</mark>} />
              </dl>
              <dl>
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
                <Fuente precios={comprar.map((l) => l.precio)} />
              </div>
            </div>
          </Ticket>
          {diferencia < 0 && (
            <div role="status" className="mt-4 border-l-4 border-rojo bg-papel px-4 py-3">
              <p className="font-bold text-rojo">
                Te faltan {dolares(-diferencia)}.
                {plan.descartados.length === 0 &&
                  ` Este es el menú más barato que encontramos${plan.fijados.length > 0 ? " con los platos que fijaste" : ""}.`}
              </p>
              <p className="mt-1 text-base">
                {plan.fijados.length > 0 && "Suelta algún plato fijado y arma otro menú. También puedes "}
                {plan.fijados.length === 0 && plan.descartados.length > 0 && "Arma otro menú para buscar uno más barato. También puedes "}
                {plan.fijados.length === 0 && plan.descartados.length === 0 && "Puedes "}
                {prefs.conSopa ? "quitar la sopa" : prefs.dias === 7 ? "elegir menos días" : "subir el presupuesto"}
                {prefs.conSopa && (prefs.dias === 7 ? " o elegir menos días" : " o subir el presupuesto")} en{" "}
                <Link href="/" className="font-bold text-azul underline underline-offset-4">
                  Preferencias
                </Link>
                .
              </p>
            </div>
          )}
          <Explicacion compra={compra} />
          <Link href="/lista" className={`${BOTON_PRINCIPAL} mt-5 w-full`}>
            Ver lista de compras
          </Link>
        </div>
      </div>

      <div className="lg:col-start-1 lg:row-start-2">
        {plan.soltados.length > 0 && (
          <div role="status" className="mb-6 border-l-4 border-azul bg-papel px-4 py-3">
            <p>
              Soltamos {enumerar(plan.soltados.map((id) => receta(id).nombre))} porque ya no{" "}
              {plan.soltados.length === 1 ? "cumple" : "cumplen"} tus preferencias.
            </p>
            <button type="button" onClick={() => guardar({ plan: { ...plan, soltados: [] } })} className={`${BOTON} mt-3`}>
              Entendido
            </button>
          </div>
        )}
        {repite && (
          <p className="mb-6 border-l-4 border-azul bg-papel px-4 py-3">
            Con los alimentos que evitas no hay suficientes platos distintos, así que algunos se repiten.
          </p>
        )}
        <ol>
          {plan.dias.map((dia, i) => (
            <li key={DIAS[i]} className="border-t-2 border-tinta pt-4 pb-8">
              <h2 className="text-2xl leading-tight font-bold">{DIAS[i]}</h2>
              <div className="mt-4 space-y-8">
                {dia.sopa && fila(i, "sopa", dia.sopa)}
                {fila(i, "segundo", dia.segundo)}
              </div>
            </li>
          ))}
        </ol>
        <button type="button" onClick={otroMenu} className={`${BOTON} min-h-13 w-full text-lg`}>
          Armar otro menú
        </button>
        <p className="mt-2 text-base text-tinta-suave">Los platos que fijes se quedan en su día.</p>
      </div>

      <div role="status" className="no-imprimir pointer-events-none fixed inset-x-0 bottom-20 z-10 px-4 sm:bottom-6">
        {aviso && (
          <div className="pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-[4px] bg-tinta py-2 pr-2 pl-4 text-base text-white">
            <p className="grow">{aviso}</p>
            <button
              type="button"
              onClick={() => setAviso("")}
              className="min-h-11 shrink-0 rounded-[4px] px-3 font-bold underline underline-offset-4 focus-visible:-outline-offset-4 focus-visible:outline-white"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

type PropsPlato = {
  r: Receta;
  prefs: Estado["prefs"];
  dia: string;
  fijado: boolean;
  alFijar: () => void;
  alCambiar: () => void;
};

function Plato({ r, prefs, dia, fijado, alFijar, alCambiar }: PropsPlato) {
  const costo = costoPlato(r, prefs);
  const motivo = `motivo-${dia}-${r.id}`;
  return (
    <article>
      <FotoPlato receta={r} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-base text-tinta-suave">{r.tipo === "sopa" ? "Sopa" : "Segundo"}</p>
          <h3 className="text-xl leading-tight font-bold">
            <Link href={`/receta/${r.id}`} className="underline decoration-corte decoration-2 underline-offset-4 hover:text-azul hover:decoration-azul">
              {r.nombre}
            </Link>
          </h3>
          <p className="mt-1 text-base text-tinta-suave">
            {r.minutos} min, {NOMBRE_REGION[r.region]}
          </p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block font-ticket text-xl font-bold tabular-nums">
            {dolares(Math.round(costo.centavos / prefs.personas))}
          </span>
          <span className="block text-sm text-tinta-suave">por persona, est.</span>
        </p>
      </div>
      {r.pasos.some((p) => p.includes("remojo")) && (
        <p className="mt-1 text-base font-bold">Deja el fréjol en remojo la noche anterior</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={alFijar}
          aria-label={fijado ? `Fijado: ${r.nombre} del ${dia}. Tocar para soltar` : `Fijar ${r.nombre} del ${dia}`}
          className={`${BOTON} ${fijado ? "border-azul! text-azul! ring-1 ring-azul ring-inset" : ""}`}
        >
          {fijado ? (
            <>
              <span aria-hidden className="mr-1.5">
                ✓
              </span>
              Fijado
            </>
          ) : (
            "Fijar"
          )}
        </button>
        <button
          type="button"
          onClick={alCambiar}
          disabled={fijado}
          aria-label={`Cambiar plato: ${r.nombre} del ${dia}`}
          aria-describedby={fijado ? motivo : undefined}
          className={BOTON}
        >
          Cambiar plato
        </button>
        {fijado && (
          <span id={motivo} className="text-base text-tinta-suave">
            Suéltalo para poder cambiarlo.
          </span>
        )}
      </div>
      <details className="mt-1">
        <summary className="inline-flex min-h-11 items-center text-base text-azul underline underline-offset-4">
          Ver ticket<span className="sr-only"> de {r.nombre}</span>
        </summary>
        <TicketPlato titulo={r.nombre} costo={costo} personas={prefs.personas} />
      </details>
    </article>
  );
}
