import Link from "next/link";
import { type CSSProperties, Fragment, type ReactNode } from "react";
import { AlEntrar } from "@/components/al-entrar";
import { FotoPlato } from "@/components/foto-plato";
import { Ilustracion } from "@/components/ilustracion";
import { Independiente } from "@/components/independiente";
import { IrASemana } from "@/components/ir-a-semana";
import { Telefono } from "@/components/marco-telefono";
import { FONDO } from "@/components/panel-color";
import {
  LineaLista, PantallaLista, PantallaPresupuesto, PantallaSemana, TEXTO_LISTA, TEXTO_PRESUPUESTO, TEXTO_SEMANA,
} from "@/components/telefono";
import { Pista } from "@/components/pista";
import { PlatoSuelto } from "@/components/plato-suelto";
import { TelefonoQueCambia } from "@/components/telefono-que-cambia";
import { Fuente, Ticket } from "@/components/ticket";
import { type PrecioUtil, ingrediente, receta } from "@/lib/datos";
import { COLOR_DE, dibujoDe } from "@/lib/dibujos";
import { cantidad, dolares, enumerar, monto } from "@/lib/formato";
import { FILAS_INICIO, PERSONAS_EJEMPLO, PLATO_INICIO, centavosPorPersona, preciosInicio, supermercadosDe } from "@/lib/inicio";

const supermercados = supermercadosDe();
const tiendas = enumerar(supermercados.map((s) => s.nombre));
const sitios = enumerar(supermercados.map((s) => s.sitio));
const soloUno = supermercados.length === 1;

const ANCHO = "mx-auto w-full max-w-[92rem] px-5 lg:px-10";
const GIGANTE = "ancha text-[clamp(min(10.5vw,2.625rem),6.6vw,6rem)] leading-[0.94]";
/** Solo en esta página el botón principal es amarillo: sobre azul, el azul de la app no se ve. */
const AMARILLO = "inline-flex items-center justify-center rounded-xl bg-resaltador font-bold text-tinta responde hover:bg-white active:bg-white";
/** El foco azul no se ve sobre los fondos azules. */
const SOBRE_AZUL = "text-white [&_:focus-visible]:outline-white";

const SOMBRA = "shadow-[0_1.75rem_3rem_-0.5rem_rgb(8_16_40/0.5)]";
const turno = (n: number) => ({ "--n": n }) as CSSProperties;

const Letras = ({ children }: { children: string }) => (
  <span className="letras inline-block" data-texto={children}>
    {children}
  </span>
);

/** Página de inicio. Ningún precio está escrito a mano. */
export function Inicio() {
  return (
    <>
      <IrASemana />
      <AlEntrar />
      <span data-tope aria-hidden className="absolute top-0 h-2 w-px" />
      <Barra />
      <main>
        <div className={`relative -mt-16 overflow-clip bg-azul-oscuro pt-16 ${SOBRE_AZUL}`}>
          <Portada />
          <Platos />
        </div>
        <Problema />
        <Precios />
        <Pasos />
        <Preguntas />
        <Cierre />
      </main>
    </>
  );
}

const SECCIONES = [["#como-funciona", "Cómo funciona"], ["#platos", "Platos"], ["#precios", "Precios"], ["#preguntas", "Preguntas"]] as const;

/** Transparente arriba y sólida al bajar. Sin JavaScript es siempre sólida. */
function Barra() {
  return (
    <header data-barra className={`barra no-imprimir sticky top-0 z-30 ${SOBRE_AZUL}`}>
      <div className={`${ANCHO} flex h-16 items-center justify-between gap-2 sm:gap-6`}>
        <Link href="/" className="ancha flex min-h-11 items-center text-[clamp(1.25rem,6.6vw,1.75rem)] leading-none">
          yatecomo
        </Link>
        <nav aria-label="Secciones" className="hidden gap-7 md:flex">
          {SECCIONES.map(([href, texto]) => (
            <a key={href} href={href} className="flex min-h-11 items-center font-bold underline-offset-4 hover:underline">
              {texto}
            </a>
          ))}
        </nav>
        <Link href="/empezar" className={`${AMARILLO} min-h-11 shrink-0 px-3 text-[0.9375rem] sm:px-4 sm:text-base`}>
          Armar mi semana
        </Link>
      </div>
    </header>
  );
}

const TITULO = ["La comida de", "la semana,", <><Letras>sin pasarte</Letras> del</>, "presupuesto."];

function Portada() {
  const r = receta(PLATO_INICIO);
  return (
    <section className={`${ANCHO} al-abrir relative grid grid-cols-1 gap-x-8 pt-7 pb-20 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1.32fr_1fr] lg:items-center lg:pt-4 lg:pb-16`}>
      <div aria-hidden className="absolute top-[24rem] left-1/2 size-[56rem] -translate-x-1/2 bg-radial from-azul-medio to-transparent to-65% lg:-top-40 lg:right-[-16rem] lg:left-auto lg:size-[72rem] lg:translate-x-0" />
      <Ilustracion dibujo="choclo" className="absolute top-[30rem] -right-8 w-44 sm:w-64 lg:top-2 lg:right-[calc(50%-50vw-1rem)] lg:w-72 2xl:w-[26rem]" />
      <div className="relative">
        <h1 className="ancha text-[clamp(min(10.5vw,2.625rem),5.9vw,5.75rem)] leading-[0.94]">
          {TITULO.map((linea, n) => (
            <Fragment key={n}>
              <span className="sube inline-block whitespace-nowrap [--desde:2rem]" style={{ "--espera": `${n * 70}ms` } as CSSProperties}>
                {linea}
              </span>{" "}
            </Fragment>
          ))}
        </h1>
        <div className="sube [--desde:1.5rem] [--espera:280ms]">
          <p className="mt-5 max-w-[36ch] text-lg leading-snug text-balance sm:text-[1.375rem] lg:mt-7">
            Dinos cuánto quieres gastar. Te armamos los almuerzos y la lista de compras con precios de {tiendas}.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-8">
            <Link href="/empezar" className={`${AMARILLO} min-h-15 w-full px-8 text-xl sm:w-auto`}>
              Armar mi semana
            </Link>
            <a href="#como-funciona" className="inline-flex min-h-11 items-center text-lg font-bold underline decoration-2 underline-offset-4 hover:text-resaltador">
              Ver cómo funciona
            </a>
          </div>
          <p className="mt-2 text-base text-azul-claro lg:mt-4">Gratis y sin crear cuenta.</p>
        </div>
      </div>
      <div data-bucle className="relative mx-auto mt-10 w-fit lg:mt-0">
        <div className="sube absolute top-[46%] left-[38%] w-[30rem] [--espera:300ms] sm:w-[36rem] lg:top-[40%] lg:left-[42%] lg:w-[38rem]">
          <PlatoSuelto id="llapingachos" sizes="48rem" className="-rotate-12" />
        </div>
        <div className="sube relative [--espera:200ms]">
          <Telefono descripcion={TEXTO_SEMANA} className="rotate-3 [--espera:500ms] lg:w-80">
            <PantallaSemana />
          </Telefono>
        </div>
        <div className={`llega-y-flota absolute top-[27%] -right-6 rotate-6 rounded-[20px] bg-resaltador px-5 py-4 text-tinta [--desde:3rem] [--espera:650ms] sm:-right-24 lg:-right-14 xl:-right-20 ${SOMBRA}`}>
          <p className="font-bold">{r.nombre}</p>
          <p className="mt-1 font-ticket text-5xl leading-none font-bold tracking-tighter">{dolares(centavosPorPersona(r.id))}</p>
          <p className="mt-1.5 text-sm">por persona, estimado</p>
        </div>
        <div aria-hidden className={`llega-y-flota absolute -bottom-8 -left-4 w-64 -rotate-4 divide-y divide-corte rounded-[20px] bg-papel px-4 py-2 text-tinta [--desde:3rem] [--espera:800ms] [--ritmo:4.1s] [--sube:-0.625rem] sm:-left-28 lg:-left-32 ${SOMBRA}`}>
          {[1, 2, 3, 4].map((n) => (
            <LineaLista key={n} n={n} />
          ))}
        </div>
      </div>
      <p className="relative mt-16 text-sm text-azul-claro max-lg:max-w-[22rem] lg:absolute lg:bottom-6 lg:left-10 lg:mt-0">
        Ejemplo para {PERSONAS_EJEMPLO} personas, sin contar básicos como aceite y sal. Imágenes ilustrativas.
      </p>
    </section>
  );
}

function Platos() {
  return (
    <section aria-labelledby="titulo-platos" id="platos" data-ver="" className="relative scroll-mt-16 pt-16 pb-20 lg:pt-28 lg:pb-36">
      <div className={`${ANCHO} flex flex-wrap items-end justify-between gap-6`}>
        <h2 id="titulo-platos" className={GIGANTE}>
          Seco, locro, encebollado. <Letras>Lo que sí comes.</Letras>
        </h2>
        <label className="flex min-h-11 items-center gap-3 rounded-xl border-2 border-azul-claro px-4 font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-white motion-reduce:hidden">
          <input id="pausar" type="checkbox" className="size-5 accent-resaltador outline-none" />
          Pausar movimiento
        </label>
      </div>
      <div data-bucle className="mt-6 lg:mt-11">
        <Fila ids={FILAS_INICIO[0]} className="fila" />
        <Fila ids={FILAS_INICIO[1]} className="fila-al-reves" />
      </div>
      <p className={`${ANCHO} mt-7 text-base text-azul-claro`}>
        Costo estimado por persona, cocinando para {PERSONAS_EJEMPLO}. No incluye básicos como aceite, sal y comino. Imágenes ilustrativas.
      </p>
    </section>
  );
}

/** Las copias solo existen para que la fila no tenga fin: no reciben foco ni se leen dos veces. */
function Fila({ ids, className }: { ids: readonly string[]; className: string }) {
  return (
    <Pista>
      <div className={`${className} flex w-max`}>
        {[0, 1, 2].map((copia) => (
          <ul key={copia} inert={copia > 0} aria-hidden={copia > 0} className={`flex shrink-0 ${copia > 0 ? "motion-reduce:hidden" : ""}`}>
            {ids.map((id) => (
              <li key={id} className="w-58 pl-4 lg:w-[max(19rem,14.4vw)] lg:pl-6">
                <Plato id={id} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </Pista>
  );
}

function Plato({ id }: { id: string }) {
  const r = receta(id);
  const dibujo = dibujoDe(r);
  return (
    <Link
      href={`/receta/${id}`}
      className={`responde group flex h-72 flex-col overflow-hidden rounded-[20px] text-tinta lg:h-88 ${r.foto ? "bg-papel" : FONDO[COLOR_DE[dibujo]]}`}
    >
      <span className="relative block grow overflow-hidden">
        {r.foto ? (
          <FotoPlato receta={r} enseguida sizes="(min-width: 1024px) 24rem, 18rem" className="absolute inset-0 aspect-auto h-full motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105" />
        ) : (
          <Ilustracion dibujo={dibujo} className="absolute inset-0 size-full motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105" />
        )}
      </span>
      <span className="block p-4 pt-3">
        <span className="ancha line-clamp-2 min-h-[2.1em] text-xl leading-[1.05] group-hover:underline lg:text-2xl">{r.nombre}</span>
        <span className="mt-1.5 flex items-baseline justify-between">
          <span className="font-ticket text-2xl leading-none font-bold tracking-tighter lg:text-[1.75rem]">{dolares(centavosPorPersona(id))}</span>
          <span className="text-base">{r.minutos} min</span>
        </span>
      </span>
    </Link>
  );
}

const CHAT = [
  { texto: "¿Qué hay de almuerzo?", mio: false },
  { texto: "No sé, ¿qué quieres?", mio: true },
  { texto: "Pero si ayer fui al súper.", mio: false },
  { texto: "Fui por tres cosas y gasté $40.", mio: false },
];

function Problema() {
  return (
    <section aria-labelledby="problema" className="relative overflow-clip bg-mostrador">
      <PlatoSuelto id="menestra-lenteja-carne" sizes="64rem" className="absolute -right-40 bottom-10 w-[27rem] rotate-12 sm:w-[36rem] lg:top-[22rem] lg:right-[calc(50%-50vw-20rem)] lg:bottom-auto lg:w-[54rem] 2xl:w-[60rem]" />
      <div className={`${ANCHO} relative py-20 max-lg:pb-88 sm:max-lg:pb-[30rem] lg:py-36`}>
        <h2 id="problema" data-ver="" className={GIGANTE}>
          ¿Y hoy <mark className="marca inline-block px-[0.12em] whitespace-nowrap">qué hacemos</mark> de almuerzo?
        </h2>
        <ul data-ver="" className="mt-10 flex max-w-2xl flex-col gap-3 lg:mt-16 lg:gap-4">
          {CHAT.map(({ texto, mio }, n) => (
            <li key={texto} style={turno(n)} className={`relative flex max-w-[88%] ${mio ? "justify-end self-end" : "self-start"}`}>
              <span aria-hidden className={`escribiendo absolute bottom-0 rounded-[1.75rem] px-5 py-3 text-base whitespace-nowrap lg:text-lg ${mio ? "right-0 bg-azul text-white" : "left-0 bg-papel"}`}>
                escribiendo…
              </span>
              <span
                className={`burbuja rounded-[1.75rem] px-5 py-3.5 text-xl leading-snug text-balance shadow-[0_1rem_2rem_-0.75rem_rgb(20_32_58/0.25)] lg:px-8 lg:py-5 lg:text-[2rem] ${
                  mio ? "origin-bottom-right rounded-br-md bg-azul text-white" : "origin-bottom-left rounded-bl-md bg-papel"
                }`}
              >
                {texto}
              </span>
            </li>
          ))}
        </ul>
        <p className="ancha mt-14 max-w-[11em] text-[2.5rem] leading-none text-balance sm:text-5xl lg:mt-24 lg:text-[4rem]">Mejor lo dejamos listo el domingo.</p>
        <p className="mt-5 text-sm text-tinta-suave">Imagen ilustrativa.</p>
      </div>
    </section>
  );
}

function Precios() {
  const lista = preciosInicio();
  return (
    <section aria-labelledby="titulo-precios" id="precios" className="relative scroll-mt-16 overflow-x-clip bg-naranja">
      <div aria-hidden className="absolute inset-0 overflow-clip">
        <Ilustracion dibujo="huevo" className="absolute -bottom-8 left-0 hidden w-88 -scale-x-100 lg:block xl:w-[26rem]" />
        <Ilustracion dibujo="papa" className="absolute -top-10 -right-10 w-44 sm:-top-4 sm:-right-6 sm:w-48 lg:w-88" />
      </div>
      <div className={`${ANCHO} relative grid grid-cols-1 gap-12 py-20 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-32`}>
        <div className="lg:pb-80">
          <h2 id="titulo-precios" data-ver="" className={`${GIGANTE} max-lg:pr-20`}>
            Precios de&nbsp;{tiendas}, <span className="whitespace-nowrap"><span className="pinta inline-block bg-tinta px-[0.12em] text-naranja">uno por uno</span>.</span>
          </h2>
          <p className="mt-6 max-w-[34ch] text-xl leading-snug">
            Vemos cada producto en {sitios} y anotamos la fecha. Por ahora trabajamos {soloUno && "solo "}con {tiendas}.
          </p>
        </div>
        <div data-ver="" className="-rotate-2 lg:rotate-3 lg:self-center">
          {/* La ranura de la impresora. */}
          <div aria-hidden className="relative z-10 -mx-3 h-4 rounded-full bg-tinta" />
          <div className="papel -mt-2">
            <Ticket className={`lg:px-8 lg:py-7 lg:text-lg ${SOMBRA}`}>
              <ul>
                {lista.map((p) => (
                  <Producto key={p.ingredienteId} p={p} />
                ))}
              </ul>
              <div className="mt-3 border-t-2 border-tinta pt-3">
                <Fuente precios={lista} />
                <p className="text-[0.8125rem] text-tinta-suave">El precio puede cambiar según el local.</p>
              </div>
            </Ticket>
          </div>
        </div>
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
        className="grid min-h-11 grid-cols-[1fr_auto_3.25rem] items-center gap-x-3 py-1.5 hover:text-azul sm:grid-cols-[1fr_auto_5rem] lg:min-h-13"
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

/** Tarjeta que sobresale del teléfono. Repite algo de la pantalla o del texto: no hace falta leerla. */
const Ficha = ({ children, className }: { children: ReactNode; className: string }) => (
  <p aria-hidden className={`ficha absolute rounded-[20px] px-5 py-3.5 text-lg leading-tight font-bold text-tinta ${SOMBRA} ${className}`}>
    {children}
  </p>
);

const PASOS = [
  { texto: "Pones cuánto quieres gastar.", descripcion: TEXTO_PRESUPUESTO, pantalla: <PantallaPresupuesto />, ficha: <Ficha className="top-[66%] -right-4 rotate-6 bg-hoja lg:-right-16">4 personas, 5 días</Ficha> },
  { texto: "Te damos el menú. Lo que no te gusta, lo cambias.", descripcion: TEXTO_SEMANA, pantalla: <PantallaSemana />, ficha: <Ficha className="top-[39%] -right-4 -rotate-4 bg-azul text-white lg:-right-16">Cambiar</Ficha> },
  { texto: `Vas a ${tiendas} con la lista hecha.`, descripcion: TEXTO_LISTA, pantalla: <PantallaLista />, ficha: <Ficha className="top-[78%] -right-4 rotate-4 bg-naranja lg:-right-20">3 ya están listos</Ficha> },
];

/** Círculo detrás del teléfono, para que no flote en un fondo plano. */
const DISCO = "absolute top-1/2 left-1/2 size-[36rem] -translate-1/2 rounded-full bg-azul-medio lg:size-[min(36rem,92dvh)]";

function Pasos() {
  return (
    <section aria-labelledby="titulo-pasos" id="como-funciona" className={`scroll-mt-16 overflow-x-clip bg-azul ${SOBRE_AZUL}`}>
      <h2 id="titulo-pasos" className="sr-only">
        Cómo funciona
      </h2>
      <div className={`${ANCHO} lg:grid lg:grid-cols-[1fr_1.5fr] lg:gap-16 lg:noscript:block`}>
        <div className="hidden lg:block lg:noscript:hidden">
          <div className="sticky top-16 flex h-[calc(100dvh-4rem)] items-center justify-center">
            <div aria-hidden className={DISCO} />
            <TelefonoQueCambia pasos="pasos" pantallas={PASOS} className="lg:w-[min(21rem,calc((100dvh-8rem)*9/18.5))]" />
          </div>
        </div>
        <ol id="pasos" className="relative max-lg:py-20 lg:pb-[10dvh]">
          {PASOS.map(({ texto, descripcion, pantalla, ficha }, n) => (
            <li key={texto} className="max-lg:mt-24 max-lg:first:mt-0 lg:flex lg:min-h-[95dvh] lg:flex-col lg:justify-center lg:noscript:py-16">
              <span aria-hidden className="ancha block text-[7rem] leading-[0.8] text-resaltador lg:text-[13rem]">
                {n + 1}
              </span>
              <p className="ancha mt-5 text-[min(10.5vw,2.5rem)] leading-none text-balance lg:mt-8 lg:text-[clamp(4rem,5.2vw,5.5rem)]">{texto}</p>
              <div data-ver="" className="relative mx-auto mt-10 w-fit lg:hidden lg:noscript:block">
                <div aria-hidden className={DISCO} />
                <Telefono descripcion={descripcion}>{pantalla}</Telefono>
                {ficha}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className={`${ANCHO} pb-8 text-sm text-azul-claro`}>Pantallas de ejemplo para {PERSONAS_EJEMPLO} personas. Costos estimados, sin contar básicos. Imágenes ilustrativas.</p>
    </section>
  );
}

const PREGUNTAS = [
  { pregunta: "¿Cuánto cuesta?", respuesta: "Por ahora, nada. Tampoco tienes que crear una cuenta." },
  {
    pregunta: "¿Con qué supermercados funciona?",
    respuesta: soloUno
      ? `Por ahora, solo con ${tiendas}. Usamos los precios publicados en ${sitios}.`
      : `Con ${tiendas}. Usamos los precios publicados en ${sitios}.`,
  },
  {
    pregunta: "¿El total es exacto?",
    respuesta: "No, es un estimado. Sumamos paquetes completos con el último precio que vimos, y ese precio puede cambiar según el local.",
  },
  {
    pregunta: "¿Puedo evitar ingredientes?",
    respuesta:
      "Sí. Dinos qué alimentos evitas, como cerdo, mariscos o maní, y quitamos los platos que los llevan. Si tienes una alergia, revisa también las etiquetas.",
  },
  {
    pregunta: "¿Dónde se guardan mis datos?",
    respuesta: "Solo en el navegador donde usas yatecomo. Si borras sus datos o cambias de teléfono, se pierden.",
  },
];

function Preguntas() {
  return (
    <section aria-labelledby="titulo-preguntas" id="preguntas" className="relative scroll-mt-16 overflow-clip bg-papel">
      <div aria-hidden className="absolute inset-x-0 top-0 h-48 overflow-clip bg-azul-claro sm:h-60 lg:inset-y-0 lg:right-[calc(50%+min(50vw,46rem)*0.26)] lg:h-auto">
        <Ilustracion dibujo="camaron" className="absolute -right-4 -bottom-4 w-36 min-[24rem]:w-44 sm:w-72 lg:right-auto lg:-bottom-6 lg:-left-6 lg:w-[30rem] lg:-scale-x-100" />
      </div>
      <div className={`${ANCHO} relative grid gap-20 pt-18 pb-20 sm:gap-28 sm:pt-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-36`}>
        <h2 id="titulo-preguntas" className="ancha text-[clamp(min(10.5vw,2.625rem),5vw,4.75rem)] leading-[0.94]">
          Preguntas
        </h2>
        <div className="border-b-2 border-tinta">
          {PREGUNTAS.map(({ pregunta, respuesta }, n) => (
            <details key={pregunta} open={n === 0} className="group border-t-2 border-tinta">
              <summary className="flex min-h-16 list-none items-center justify-between gap-5 py-4 text-xl leading-tight font-bold hover:text-azul lg:min-h-20 lg:text-[1.75rem] [&::-webkit-details-marker]:hidden">
                {pregunta}
                <span aria-hidden className="ancha shrink-0 text-4xl leading-none group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-200">
                  +
                </span>
              </summary>
              <p className="max-w-[52ch] pb-6 text-lg lg:text-xl">{respuesta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cierre() {
  return (
    <section aria-labelledby="cierre" className={`relative overflow-clip bg-azul-oscuro ${SOBRE_AZUL}`}>
      <PlatoSuelto id="locro-papa" sizes="50rem" className="absolute -top-16 -right-36 w-[24rem] -rotate-12 sm:w-[32rem] lg:-top-24 lg:right-auto lg:left-[calc(50%+24rem)] lg:w-[44rem] 2xl:left-[calc(50%+29rem)] 2xl:w-[52rem]" />
      <PlatoSuelto id="seco-pollo" sizes="50rem" className="absolute -left-40 bottom-28 w-[26rem] rotate-6 sm:w-[34rem] lg:-bottom-24 lg:left-auto lg:right-[calc(50%+21rem)] lg:w-[44rem] 2xl:right-[calc(50%+29rem)] 2xl:w-[52rem]" />
      <div className={`${ANCHO} relative flex flex-col items-center pt-64 pb-96 text-center sm:pt-88 sm:pb-[28rem] lg:pt-60 lg:pb-52`}>
        <h2 id="cierre" data-ver="" className="ancha text-[clamp(min(12vw,3rem),6.6vw,6rem)] leading-[0.92]">
          ¿Qué cocinamos
          <br />
          <Letras>esta semana?</Letras>
        </h2>
        <Link href="/empezar" className={`${AMARILLO} mt-9 min-h-16 px-10 text-xl lg:text-2xl`}>
          Armar mi semana
        </Link>
      </div>
      <footer className={`${ANCHO} relative pb-8 lg:text-center`}>
        <Independiente claro />
        <p className="mt-1 text-sm text-azul-claro">Imágenes ilustrativas.</p>
      </footer>
    </section>
  );
}
