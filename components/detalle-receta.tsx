"use client";

import Link from "next/link";
import { useState } from "react";
import { Aviso } from "@/components/aviso";
import { BotonFavorito } from "@/components/datos-plato";
import { FotoPlato } from "@/components/foto-plato";
import { ModoCocina } from "@/components/modo-cocina";
import { PanelColor } from "@/components/panel-color";
import { BOTON, BOTON_PRINCIPAL, ENLACE } from "@/components/sin-menu";
import { PonerEnSemana } from "@/components/tarjeta-receta";
import { TicketPlato } from "@/components/ticket";
import { guardar, useEstado } from "@/lib/almacen";
import type { Receta } from "@/lib/datos";
import { dibujoDe } from "@/lib/dibujos";
import { motivos } from "@/lib/filtros";
import { DIAS, NOMBRE_EQUIPO, NOMBRE_REGION, NOMBRE_TIPO, TEXTO_LLEVAR, enumerar } from "@/lib/formato";
import { costoPlato, lugaresDe, nutricionPorPorcion } from "@/lib/menu";
import { escalarPaso } from "@/lib/pasos";
import { cocinar, estaCocinado } from "@/lib/semana";

export function DetalleReceta({ receta: r }: { receta: Receta }) {
  const estado = useEstado();
  const [elegidas, setElegidas] = useState<number | null>(null);
  const [cocinando, setCocinando] = useState(false);
  const [aviso, setAviso] = useState("");
  const personas = elegidas ?? estado?.prefs.personas ?? r.porciones;
  const factor = personas / r.porciones;
  const costo = costoPlato(r, { personas, basicosEnCasa: estado?.prefs.basicosEnCasa ?? true });

  const problemas = estado ? motivos(r, estado.prefs) : null;
  const plan = estado?.plan;
  const enSemana = plan ? lugaresDe(plan).filter((x) => x.id === r.id) : [];
  const pendiente = plan && enSemana.find((x) => !estaCocinado(plan, x.lugar));

  function marcarCocinado() {
    if (!estado || !plan || !pendiente) return;
    guardar(cocinar({ plan, despensa: estado.despensa }, pendiente.lugar, personas));
    setCocinando(false);
    setAviso(`${r.nombre} del ${DIAS[pendiente.dia]!.toLowerCase()}, cocinado.`);
  }

  const cabecera = (
    <>
      <h1 className="ancha text-[2.25rem] leading-none wrap-break-word sm:text-5xl">{r.nombre}</h1>
      <p className="mt-3 max-w-[50ch]">{r.descripcion}</p>
      <p className="mt-1">
        {r.minutos} min{r.equipo.length > 0 && `. Necesitas ${enumerar(r.equipo.map((e) => NOMBRE_EQUIPO[e].toLowerCase()))}`}
      </p>
      <div className="no-imprimir mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setCocinando(true)} className={`${BOTON_PRINCIPAL} w-full sm:w-auto`}>
          Empezar a cocinar
        </button>
        <PonerEnSemana r={r} alAvisar={setAviso} />
        <BotonFavorito r={r} />
      </div>
    </>
  );

  return (
    <article className="mx-auto max-w-5xl px-5 pt-6 pb-12 lg:px-8 lg:pt-8">
      {r.foto ? (
        <div className="grid gap-5 xl:grid-cols-[5fr_6fr] xl:items-center xl:gap-8">
          <figure>
            <FotoPlato receta={r} principal className="rounded-[20px]" />
            {r.foto.origen === "ia" && <figcaption className="mt-2 text-base text-tinta-suave">Imagen ilustrativa</figcaption>}
          </figure>
          <div className="min-w-0">{cabecera}</div>
        </div>
      ) : (
        <PanelColor ancho dibujo={dibujoDe(r)} etiqueta={`${NOMBRE_TIPO[r.tipo]}, ${NOMBRE_REGION[r.region]}`} className="rounded-[20px]">
          {cabecera}
        </PanelColor>
      )}
      {problemas && problemas.comida.length + problemas.cocina.length > 0 && (
        <p className="mt-3 rounded-xl border-l-8 border-rojo bg-papel px-4 py-3 font-bold">
          No va con tus ajustes: {enumerar([...problemas.comida, ...problemas.cocina])}.
        </p>
      )}
      {enSemana.length > 0 && (
        <p className="mt-3">
          En tu semana: {enumerar(enSemana.map((x) => `${DIAS[x.dia]!.toLowerCase()}${estaCocinado(plan!, x.lugar) ? " (cocinado)" : ""}`))}.
        </p>
      )}
      <div className="mt-8 grid gap-10 xl:grid-cols-[24rem_1fr] xl:gap-14">
        <section aria-labelledby="ingredientes">
          <h2 id="ingredientes" className="text-2xl leading-tight ancha">
            Ingredientes y costo
          </h2>
          <div className="my-4 flex items-center gap-3">
            <Paso texto="−" etiqueta="Una persona menos" inactivo={personas <= 1} alTocar={() => setElegidas(personas - 1)} />
            <span aria-live="polite" className="min-w-28 text-center font-bold">
              {personas} {personas === 1 ? "persona" : "personas"}
            </span>
            <Paso texto="+" etiqueta="Una persona más" inactivo={personas >= 6} alTocar={() => setElegidas(personas + 1)} />
          </div>
          <TicketPlato completo resaltar titulo={r.nombre} costo={costo} personas={personas} />
          <p className="mt-3 text-base text-tinta-suave">
            Cuenta solo la parte que usa la receta; en la tienda pagas paquetes completos.
          </p>
          <TablaNutricion r={r} />
        </section>
        <section aria-labelledby="preparacion">
          <h2 id="preparacion" className="text-2xl leading-tight ancha">
            Preparación
          </h2>
          {factor !== 1 && (
            <p className="mt-3 text-base text-tinta-suave">
              Las cantidades están ajustadas. Los tiempos son para {r.porciones} porciones y pueden variar un poco.
            </p>
          )}
          <ol className="mt-4 space-y-5">
            {r.pasos.map((p, n) => (
              <li key={n} className="grid grid-cols-[2rem_1fr] gap-3">
                <span aria-hidden className="text-2xl leading-tight font-bold">
                  {n + 1}
                </span>
                <p className="max-w-[60ch]">{escalarPaso(p, factor)}</p>
              </li>
            ))}
          </ol>
          {!r.probada && (
            <p className="mt-6 border-l-4 border-borde pl-4 text-base text-tinta-suave">
              Todavía no hemos cocinado esta receta. Las cantidades y los tiempos pueden necesitar ajustes.
            </p>
          )}
          {r.tipo !== "merienda" && (
            <section aria-labelledby="llevar" className="mt-10">
              <h2 id="llevar" className="text-2xl leading-tight ancha">
                Para llevar
              </h2>
              <p className="mt-2 max-w-[60ch]">{TEXTO_LLEVAR[r.llevar]}</p>
            </section>
          )}
          <section aria-labelledby="notas" className="mt-10">
            <label id="notas" htmlFor="nota" className="text-2xl leading-tight ancha">
              Tus notas
            </label>
            <textarea
              id="nota"
              rows={4}
              maxLength={2000}
              disabled={!estado}
              value={estado?.notas[r.id] ?? ""}
              onChange={(e) => {
                const { [r.id]: _, ...otras } = estado!.notas;
                guardar({ notas: e.target.value ? { ...otras, [r.id]: e.target.value } : otras });
              }}
              aria-describedby="ayuda-nota"
              className="mt-3 block w-full rounded-xl border border-borde bg-papel p-3"
            />
            <p id="ayuda-nota" className="mt-1 text-base text-tinta-suave">
              Se guardan solas en este navegador.
            </p>
          </section>
          <Link href="/menu" className={`${ENLACE} mt-8 inline-flex min-h-11 items-center`}>
            Ir a tu semana
          </Link>
        </section>
      </div>
      {cocinando && (
        <ModoCocina r={r} personas={personas} alCocinar={pendiente ? marcarCocinado : undefined} alCerrar={() => setCocinando(false)} />
      )}
      <Aviso texto={aviso} alCerrar={() => setAviso("")} />
    </article>
  );
}

function TablaNutricion({ r }: { r: Receta }) {
  const n = nutricionPorPorcion(r);
  const valores = [["Calorías", `${n.kcal} kcal`], ["Proteína", `${n.proteina} g`], ["Carbohidratos", `${n.carbohidratos} g`], ["Grasa", `${n.grasa} g`]];
  return (
    <section aria-labelledby="nutricion" className="mt-8">
      <h2 id="nutricion" className="text-2xl leading-tight ancha">
        Por porción
      </h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 rounded-[20px] bg-papel px-4 py-2">
        {valores.map(([nombre, valor]) => (
          <div key={nombre} className="py-2">
            <dt className="text-base text-tinta-suave">{nombre}</dt>
            <dd className="text-xl font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-base text-tinta-suave">
        Valores aproximados, según la tabla de alimentos del Departamento de Agricultura de Estados Unidos (USDA).
      </p>
    </section>
  );
}

function Paso(p: { texto: string; etiqueta: string; inactivo: boolean; alTocar: () => void }) {
  return (
    <button type="button" onClick={p.alTocar} disabled={p.inactivo} aria-label={p.etiqueta} className={`${BOTON} size-11 px-0 text-2xl leading-none`}>
      {p.texto}
    </button>
  );
}
