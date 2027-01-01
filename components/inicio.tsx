import Link from "next/link";
import type { ReactNode } from "react";
import { AlVer } from "@/components/al-ver";
import { FotoPlato } from "@/components/foto-plato";
import { Ilustracion } from "@/components/ilustracion";
import { Independiente } from "@/components/independiente";
import { IrASemana } from "@/components/ir-a-semana";
import { FONDO } from "@/components/panel-color";
import {
  LineaLista, PantallaLista, PantallaPresupuesto, PantallaSemana, TEXTO_LISTA, TEXTO_PRESUPUESTO, TEXTO_SEMANA, Telefono,
} from "@/components/telefono";
import { Pista } from "@/components/pista";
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
const GIGANTE = "ancha text-[clamp(min(10.5vw,2.625rem),6.6vw,6.25rem)] leading-[0.94]";
/** Solo en esta página el botón principal es amarillo: sobre azul, el azul de la app no se ve. */
const AMARILLO = "inline-flex items-center justify-center rounded-xl bg-resaltador font-bold text-tinta hover:bg-white active:bg-white";
/** El foco azul no se ve sobre los fondos azules. */
const SOBRE_AZUL = "text-white [&_:focus-visible]:outline-white";

const Letras = ({ children }: { children: ReactNode }) => <span className="text-resaltador">{children}</span>;
const Marca = ({ children }: { children: ReactNode }) => <mark className="inline-block px-[0.12em] whitespace-nowrap">{children}</mark>;

/** Página de inicio. Ningún precio está escrito a mano. */
export function Inicio() {
  return (
    <>
      <IrASemana />
      <Barra />
      <main>
        <div className={`relative overflow-clip bg-azul-oscuro ${SOBRE_AZUL}`}>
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

/** Del mismo azul que el inicio: arriba parece transparente y al bajar se ve sólida. */
function Barra() {
  return (
    <header className={`no-imprimir sticky top-0 z-30 bg-azul-oscuro ${SOBRE_AZUL}`}>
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

function Portada() {
  const r = receta(PLATO_INICIO);
  return (
    <section className={`${ANCHO} relative grid gap-x-8 pt-7 pb-16 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1.32fr_1fr] lg:items-center lg:pt-4 lg:pb-14`}>
      <Ilustracion dibujo="choclo" className="absolute top-[31rem] -right-8 w-44 sm:w-64 lg:top-0 lg:right-[calc(50%-50vw-1rem)] lg:w-80 2xl:w-[28rem]" />
      <Ilustracion dibujo="verde" className="absolute top-[56rem] -left-10 w-48 -scale-x-100 sm:top-[46rem] sm:w-72 lg:hidden" />
      <Ilustracion dibujo="zapallo" className="absolute right-[calc(50%-50vw-2.5rem)] bottom-10 hidden w-80 lg:block 2xl:w-[26rem]" />
      <div className="relative">
        <h1 className="ancha text-[clamp(min(10.5vw,2.625rem),5.9vw,5.75rem)] leading-[0.94]">
          La comida de la semana, <span className="whitespace-nowrap"><Letras>sin pasarte</Letras></span> del presupuesto.
        </h1>
        <p className="mt-5 max-w-[36ch] text-balance text-lg leading-snug sm:text-[1.375rem] lg:mt-7">
          Dinos cuánto quieres gastar. Te armamos los almuerzos y la lista de compras con precios de {tiendas}.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-8">
          <Link href="/empezar" className={`${AMARILLO} min-h-15 w-full px-8 text-xl sm:w-auto`}>
            Armar mi semana
          </Link>
          <a href="#como-funciona" className="inline-flex min-h-11 items-center text-lg font-bold underline underline-offset-4">
            Ver cómo funciona
          </a>
        </div>
        <p className="mt-2 text-base text-azul-claro lg:mt-4">Gratis y sin crear cuenta.</p>
      </div>
      <div className="relative mx-auto mt-10 w-fit lg:mt-0">
        <div className="entra">
          <Telefono descripcion={TEXTO_SEMANA} className="rotate-3 lg:w-80">
            <PantallaSemana />
          </Telefono>
        </div>
        <div className="entra-y-flota absolute top-[38%] -right-6 rotate-6 rounded-[20px] bg-resaltador px-5 py-4 text-tinta ring-6 ring-azul-oscuro sm:-right-24 lg:-right-12 xl:-right-20">
          <p className="font-bold">{r.nombre}</p>
          <p className="mt-1 font-ticket text-5xl leading-none font-bold tracking-tighter">{dolares(centavosPorPersona(r.id))}</p>
          <p className="mt-1.5 text-sm">por persona, estimado</p>
        </div>
        <div aria-hidden className="entra-y-flota absolute -bottom-8 -left-4 w-64 -rotate-4 divide-y divide-corte rounded-[20px] bg-papel px-4 py-2 text-tinta ring-6 ring-azul-oscuro [--espera:600ms] [--ritmo:3.7s] sm:-left-28 lg:-left-32">
          {[1, 2, 3, 4].map((n) => (
            <LineaLista key={n} n={n} />
          ))}
        </div>
      </div>
      <p className="relative mt-16 text-sm text-azul-claro lg:absolute lg:bottom-6 lg:left-10 lg:mt-0">
        Ejemplo para {PERSONAS_EJEMPLO} personas, sin contar básicos como aceite y sal. Imágenes ilustrativas.
      </p>
    </section>
  );
}

function Platos() {
  return (
    <section aria-labelledby="titulo-platos" id="platos" className="relative scroll-mt-16 pt-8 pb-16 lg:pb-24">
      <div className={`${ANCHO} flex flex-wrap items-end justify-between gap-6`}>
        <h2 id="titulo-platos" className={GIGANTE}>
          Seco, locro, encebollado. <Letras>Lo que sí comes.</Letras>
        </h2>
        <label className="flex min-h-11 items-center gap-3 rounded-xl border-2 border-azul-claro px-4 font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-white motion-reduce:hidden">
          <input id="pausar" type="checkbox" className="size-5 accent-resaltador outline-none" />
          Pausar movimiento
        </label>
      </div>
      <div className="mt-9 space-y-4 lg:mt-14 lg:space-y-6">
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
              <li key={id} className="w-58 pl-4 lg:w-76 lg:pl-6">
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
      className={`group flex h-72 flex-col overflow-hidden rounded-[20px] text-tinta lg:h-88 ${r.foto ? "bg-papel" : FONDO[COLOR_DE[dibujo]]}`}
    >
      <span className="relative block grow overflow-hidden">
        {r.foto ? (
          <FotoPlato receta={r} enseguida sizes="(min-width: 1024px) 24rem, 18rem" className="absolute inset-0 aspect-auto h-full" />
        ) : (
          <Ilustracion dibujo={dibujo} className="absolute inset-0 size-full" />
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
    <section aria-labelledby="problema" className="overflow-clip bg-mostrador">
      <div className={`${ANCHO} py-16 lg:py-28`}>
        <h2 id="problema" className={`${GIGANTE} lg:text-center`}>
          ¿Y hoy <Marca>qué hacemos</Marca> de almuerzo?
        </h2>
        <AlVer entrada="mensajes" className="mx-auto mt-10 flex max-w-3xl flex-col gap-3 lg:mt-16 lg:gap-4">
          {CHAT.map(({ texto, mio }) => (
            <li
              key={texto}
              className={`max-w-[85%] rounded-[1.75rem] px-5 py-3.5 text-xl leading-snug lg:px-8 lg:py-5 lg:text-[2rem] ${
                mio ? "self-end rounded-br-md bg-azul text-white" : "self-start rounded-bl-md bg-papel"
              }`}
            >
              {texto}
            </li>
          ))}
        </AlVer>
        <p className="ancha mt-12 text-[2rem] leading-none text-balance sm:text-5xl lg:mt-20 lg:text-center lg:text-6xl">Mejor lo dejamos listo el domingo.</p>
      </div>
    </section>
  );
}

function Precios() {
  const lista = preciosInicio();
  return (
    <section aria-labelledby="titulo-precios" id="precios" className="relative z-10 scroll-mt-16 overflow-x-clip bg-naranja">
      <div aria-hidden className="absolute inset-0 overflow-clip">
        <Ilustracion dibujo="huevo" className="absolute -bottom-8 left-0 hidden w-88 -scale-x-100 lg:block xl:w-[26rem]" />
        <Ilustracion dibujo="papa" className="absolute -top-10 -right-10 w-44 sm:-top-4 sm:-right-6 sm:w-48 lg:w-88" />
      </div>
      <div className={`${ANCHO} relative grid grid-cols-1 gap-10 py-16 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-0`}>
        <div className="lg:pt-24 lg:pb-96">
          <h2 id="titulo-precios" className={`${GIGANTE} max-lg:pr-20`}>
            Precios de {tiendas}, <span className="whitespace-nowrap"><span className="inline-block bg-tinta px-[0.12em] text-naranja">uno por uno</span>.</span>
          </h2>
          <p className="mt-6 max-w-[34ch] text-xl leading-snug">
            Vemos cada producto en {sitios} y anotamos la fecha. Por ahora trabajamos {soloUno && "solo "}con {tiendas}.
          </p>
        </div>
        <div className="lg:-my-10 lg:self-center">
          <div className="-rotate-2 lg:rotate-3">
            <Ticket className="lg:px-8 lg:py-7 lg:text-lg">
              <AlVer entrada="lineas">
                {lista.map((p) => (
                  <Producto key={p.ingredienteId} p={p} />
                ))}
              </AlVer>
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

const PASOS = [
  { texto: "Pones cuánto quieres gastar.", descripcion: TEXTO_PRESUPUESTO, pantalla: <PantallaPresupuesto /> },
  { texto: "Te damos el menú. Lo que no te gusta, lo cambias.", descripcion: TEXTO_SEMANA, pantalla: <PantallaSemana /> },
  { texto: `Vas a ${tiendas} con la lista hecha.`, descripcion: TEXTO_LISTA, pantalla: <PantallaLista /> },
];

function Pasos() {
  const telefonos = PASOS.map(({ descripcion, pantalla }) => (
    <Telefono key={descripcion} descripcion={descripcion} className="lg:w-[min(21rem,calc((100dvh-8rem)*9/18.5))]">
      {pantalla}
    </Telefono>
  ));
  return (
    <section aria-labelledby="titulo-pasos" id="como-funciona" className={`scroll-mt-16 bg-azul ${SOBRE_AZUL}`}>
      <h2 id="titulo-pasos" className="sr-only">
        Cómo funciona
      </h2>
      <div className={`${ANCHO} lg:grid lg:grid-cols-[1fr_1.5fr] lg:gap-16 lg:noscript:block`}>
        <div className="hidden lg:block lg:noscript:hidden">
          <div className="sticky top-16 flex h-[calc(100dvh-4rem)] items-center justify-center">
            <TelefonoQueCambia pasos="pasos" pantallas={telefonos} />
          </div>
        </div>
        <ol id="pasos" className="max-lg:py-16 lg:pb-[10dvh]">
          {PASOS.map(({ texto }, n) => (
            <li key={texto} className="max-lg:mt-16 max-lg:first:mt-0 lg:flex lg:min-h-[85dvh] lg:flex-col lg:justify-center lg:noscript:py-16">
              <span aria-hidden className="ancha block text-[7rem] leading-[0.8] text-resaltador lg:text-[13rem]">
                {n + 1}
              </span>
              <p className="ancha mt-5 text-[2.25rem] leading-none text-balance lg:mt-8 lg:text-[clamp(3rem,4.6vw,4.5rem)]">{texto}</p>
              <div className="mt-8 flex justify-center lg:hidden lg:noscript:flex">{telefonos[n]}</div>
            </li>
          ))}
        </ol>
      </div>
      <p className={`${ANCHO} pb-6 text-sm text-azul-claro`}>Pantallas de ejemplo para {PERSONAS_EJEMPLO} personas. Costos estimados, sin contar básicos. Imágenes ilustrativas.</p>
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
      <Ilustracion dibujo="camaron" className="absolute -bottom-6 -left-6 hidden w-96 -scale-x-100 lg:block" />
      <div className={`${ANCHO} grid gap-8 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-28`}>
        <h2 id="titulo-preguntas" className="ancha text-[clamp(2.625rem,5vw,4.75rem)] leading-[0.94]">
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
      <Ilustracion dibujo="aguacate" className="absolute -top-4 -right-10 w-52 sm:w-80 lg:-right-16 lg:w-[25rem] 2xl:right-0 2xl:w-[32rem]" />
      <Ilustracion dibujo="pollo" className="absolute bottom-24 -left-10 w-56 rotate-180 sm:w-80 lg:-bottom-8 lg:-left-20 lg:w-[25rem] 2xl:left-0 2xl:w-[32rem]" />
      <div className={`${ANCHO} relative flex flex-col items-center pt-52 pb-72 text-center sm:pt-72 sm:pb-88 lg:pt-36 lg:pb-32`}>
        <h2 id="cierre" className="ancha max-w-[7.5em] text-[clamp(3rem,8vw,8.5rem)] leading-[0.92]">
          ¿Qué cocinamos <span className="lg:whitespace-nowrap">
            <Letras>esta semana?</Letras>
          </span>
        </h2>
        <Link href="/empezar" className={`${AMARILLO} mt-9 min-h-16 px-10 text-xl lg:text-2xl`}>
          Armar mi semana
        </Link>
      </div>
      <footer className={`${ANCHO} relative pb-8 lg:text-center`}>
        <Independiente claro />
      </footer>
    </section>
  );
}
