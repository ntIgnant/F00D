import Link from "next/link";
import { FotoPlato } from "@/components/foto-plato";
import { ImprimirAlVer } from "@/components/imprimir-al-ver";
import { Independiente } from "@/components/independiente";
import { IrASemana } from "@/components/ir-a-semana";
import { BOTON_PRINCIPAL } from "@/components/sin-menu";
import { Fuente, Ticket } from "@/components/ticket";
import { type PrecioUtil, ingrediente, receta } from "@/lib/datos";
import { cantidad, dolares, enumerar, monto } from "@/lib/formato";
import { PLATOS_INICIO, PLATO_INICIO, centavosPorPersona, preciosInicio, supermercadosDe } from "@/lib/inicio";

const TITULO = "ancha text-[2rem] leading-none sm:text-5xl";
const ANCHO = "mx-auto max-w-6xl px-5 lg:px-8";

const supermercados = supermercadosDe();
const tiendas = enumerar(supermercados.map((s) => s.nombre));
const sitios = enumerar(supermercados.map((s) => s.sitio));

/** Página de inicio: se parece a una hoja de precios del súper. Ningún precio está escrito a mano. */
export function Inicio() {
  return (
    <>
      <IrASemana />
      <Portada />
      <Platos />
      <Precios />
      <Pasos />
    </>
  );
}

function Armar({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <Link href="/empezar" className={`${BOTON_PRINCIPAL} w-full sm:w-auto`}>
        Armar mi semana
      </Link>
      <p className="mt-2 text-base">Gratis y sin crear cuenta.</p>
    </div>
  );
}

function Portada() {
  const r = receta(PLATO_INICIO);
  return (
    <section className="bg-hoja lg:grid lg:min-h-[min(40rem,calc(100dvh-3.5rem))] lg:grid-cols-[1fr_1.15fr]">
      <div className="px-5 pt-4 pb-6 lg:flex lg:flex-col lg:justify-center lg:py-12 lg:pr-12 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))]">
        <h1 className="ancha text-[2.75rem] leading-[0.96] sm:text-7xl lg:text-6xl xl:text-7xl">¿Qué cocinamos esta semana?</h1>
        <p className="mt-4 max-w-[34ch] text-lg leading-snug sm:text-xl">
          Dinos cuánto quieres gastar. Te armamos los almuerzos y la lista de compras con precios de {tiendas}.
        </p>
        <Armar className="mt-5" />
      </div>
      <figure className="relative flex flex-col">
        <div className="entra-foto grow overflow-hidden lg:relative">
          <FotoPlato receta={r} principal sizes="(min-width: 1024px) 60vw, 100vw" className="sm:aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full" />
        </div>
        <div className="entra-precio absolute bottom-0 left-5 bg-papel px-4 pt-3 pb-3.5 lg:bottom-10 lg:left-0 lg:px-6 lg:py-5">
          <Link href={`/receta/${r.id}`} className="font-bold hover:underline lg:text-xl">
            {r.nombre}
          </Link>
          <p className="mt-1 font-ticket text-4xl leading-none font-bold tracking-tighter lg:text-6xl">
            <mark className="inline-block px-1.5 py-1">{dolares(centavosPorPersona(r.id))}</mark>
          </p>
          <p className="mt-1.5 text-[0.9375rem] leading-snug">por persona, estimado</p>
        </div>
        <figcaption className="bg-mostrador px-5 pt-2 text-right text-[0.9375rem] text-tinta-suave lg:absolute lg:right-0 lg:bottom-0 lg:px-3 lg:py-1">Imagen ilustrativa</figcaption>
      </figure>
    </section>
  );
}

/** Dos anchos que se alternan: se ve como una hoja de ofertas y no como cuatro tarjetas iguales. */
const ANCHO_PLATO = ["md:col-span-7", "md:col-span-5", "md:col-span-5", "md:col-span-7"];

function Platos() {
  return (
    <section aria-labelledby="platos" className={`${ANCHO} pt-12 pb-14 lg:pt-16 lg:pb-20`}>
      <h2 id="platos" className={TITULO}>
        Comida de aquí, con su precio
      </h2>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-12 md:gap-x-6 md:gap-y-10 lg:mt-9">
        {PLATOS_INICIO.map((id, n) => {
          const r = receta(id);
          return (
            <li key={id} className={ANCHO_PLATO[n]}>
              <Link href={`/receta/${id}`} className="group block">
                <div className="overflow-hidden">
                  <FotoPlato
                    receta={r}
                    sizes="(min-width: 768px) 42rem, 50vw"
                    className="aspect-square group-hover:scale-[1.03] group-active:scale-[1.03] motion-safe:transition-transform motion-safe:duration-200 md:aspect-auto md:h-72 lg:h-88"
                  />
                </div>
                <div className="mt-3 md:flex md:items-start md:justify-between md:gap-6">
                  <h3 className="text-lg leading-tight font-bold group-hover:underline group-hover:underline-offset-4 md:text-2xl">{r.nombre}</h3>
                  <p className="mt-1.5 shrink-0 font-ticket text-[1.75rem] leading-none font-bold tracking-tighter md:mt-0 md:text-4xl">
                    {dolares(centavosPorPersona(id))}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-7 max-w-[60ch] text-base text-tinta-suave">
        Costo estimado por persona, cocinando para {receta(PLATOS_INICIO[0]).porciones}. No incluye básicos como aceite, sal y comino. Imágenes ilustrativas.
      </p>
    </section>
  );
}

function Precios() {
  const lista = preciosInicio();
  return (
    <section aria-labelledby="precios" className="bg-naranja">
      <div className={`${ANCHO} grid gap-8 py-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:py-20`}>
        <div className="lg:flex lg:flex-col lg:justify-between">
          <h2 id="precios" className={`${TITULO} lg:text-6xl`}>
            Los precios salen de {tiendas}
          </h2>
          <p className="mt-4 max-w-[40ch] text-lg lg:text-xl">
            Anotamos lo que cuesta cada producto en {sitios} y la fecha en que lo vimos. Por ahora trabajamos{" "}
            {supermercados.length === 1 && "solo "}con {tiendas}.
          </p>
        </div>
        <Ticket>
          <ImprimirAlVer>
            {lista.map((p) => (
              <Producto key={p.ingredienteId} p={p} />
            ))}
          </ImprimirAlVer>
          <div className="mt-3 border-t-2 border-tinta pt-3">
            <Fuente precios={lista} />
            <p className="text-[0.8125rem] text-tinta-suave">El precio puede cambiar según el local.</p>
          </div>
        </Ticket>
      </div>
    </section>
  );
}

function Producto({ p }: { p: PrecioUtil }) {
  const { nombre, unidadBase } = ingrediente(p.ingredienteId);
  return (
    <li>
      <a
        href={p.enlace}
        target="_blank"
        rel="noopener noreferrer"
        className="grid min-h-11 grid-cols-[1fr_auto_3.25rem] items-center gap-x-3 py-1.5 hover:text-azul sm:grid-cols-[1fr_auto_5rem]"
      >
        <span className="underline decoration-borde underline-offset-4">{nombre}</span>
        <span className="text-right">
          {p.cantidadEstimada && "unos "}
          {cantidad(p.cantidad, unidadBase).replace(/unidad(es)?/, "uni")}
        </span>
        <span className="text-right font-bold tabular-nums">{monto(Math.round(p.precioUsd * 100))}</span>
        <span className="sr-only">(se abre en otra pestaña)</span>
      </a>
    </li>
  );
}

const PASOS = [
  "Nos dices cuánto quieres gastar y para cuántos cocinas.",
  "Te damos el menú. Si un plato no te gusta, lo cambias.",
  `Vas a ${tiendas} con la lista y sabes más o menos cuánto vas a pagar.`,
];

function Pasos() {
  return (
    <section aria-labelledby="pasos" className={`${ANCHO} pt-12 pb-10 lg:pt-20`}>
      <h2 id="pasos" className={TITULO}>
        Tú pones el presupuesto
      </h2>
      <ol className="mt-6 lg:mt-8">
        {PASOS.map((paso, n) => (
          <li key={paso} className="grid grid-cols-[3rem_1fr] items-baseline border-t-2 border-tinta py-5 sm:grid-cols-[6rem_1fr] lg:py-6">
            <span aria-hidden className="ancha text-4xl leading-none sm:text-6xl">
              {n + 1}
            </span>
            <p className="max-w-[36ch] text-[1.375rem] leading-snug text-balance sm:text-3xl lg:max-w-none">{paso}</p>
          </li>
        ))}
      </ol>
      <Armar className="mt-4" />
      <Independiente className="mt-12" />
    </section>
  );
}
