"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Aviso } from "@/components/aviso";
import { Dialogo } from "@/components/dialogo";
import { Miniatura, Vacio } from "@/components/panel-color";
import { EncabezadoSemana } from "@/components/resumen-semana";
import { BOTON, Cargando } from "@/components/sin-menu";
import { PANTALLA, REJILLA } from "@/components/tarjeta-plato";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import { receta } from "@/lib/datos";
import { DIAS, contarPersonas, dolares, hoyEnEcuador, rangoSemana } from "@/lib/formato";
import { armarMenu, lugaresDe } from "@/lib/menu";
import { MAX_PASADAS, type SemanaPasada, cambiosDe, empezarSemana, planDePasada, semanaDe, terminada } from "@/lib/semanas";

export function SemanasPasadas() {
  const estado = useEstado();
  return estado ? <Contenido estado={estado} /> : <Cargando />;
}

function Contenido({ estado }: { estado: Estado }) {
  const router = useRouter();
  const [aviso, setAviso] = useState("");
  const [porReemplazar, setPorReemplazar] = useState<SemanaPasada | null>(null);
  const { pasadas, prefs, favoritos } = estado;
  const hoy = hoyEnEcuador();
  // Si la semana en curso está libre, se repite ahí; si no, en la próxima, para no perder el menú de ahora.
  const aEsta = !estado.plan || terminada(estado, hoy);

  const textoRepetir = aEsta ? "Repetir ahora" : "Repetir la próxima semana";

  function repetir(s: SemanaPasada) {
    setPorReemplazar(null);
    const { despensa } = aEsta ? estado : semanaDe(estado, "proxima");
    const resultado = armarMenu(prefs, Math.random, { previo: planDePasada(s), conservar: "todo", despensa, favoritos });
    if (!resultado.ok) {
      setAviso("No hay platos suficientes con tus ajustes.");
      return;
    }
    guardar(aEsta ? empezarSemana(estado, resultado.plan, hoy) : cambiosDe(estado, "proxima", { plan: resultado.plan, comprados: [] }));
    router.push(aEsta ? "/menu" : "/proxima");
  }

  return (
    <div className={PANTALLA}>
      <EncabezadoSemana
        titulo="Semanas pasadas"
        detalle={`Guardamos las últimas ${MAX_PASADAS} en este navegador.`}
        siguiente={{ href: "/menu", nombre: "Ir a esta semana" }}
      />
      {pasadas.length === 0 ? (
        <Vacio dibujo="pan">
          <p>Todavía no hay ninguna. Cuando empiece una semana nueva, el menú anterior quedará aquí con sus platos y su total.</p>
        </Vacio>
      ) : (
        <ul className={`${REJILLA} mt-6`}>
          {pasadas.map((s, n) => (
            <li key={`${s.lunes}-${n}`} className="grid">
              <article className="flex flex-col overflow-hidden rounded-[20px] bg-papel p-5">
                <div aria-hidden className="-mx-5 -mt-5 mb-4 flex">
                  {s.dias.map((d, i) => (
                    <Miniatura key={i} r={receta((d.segundo ?? d.merienda ?? d.sopa)!)} className="h-20 min-w-0 flex-1" />
                  ))}
                </div>
                <h2 className="ancha text-xl leading-tight">Semana {rangoSemana(s.lunes, s.dias.length)}</h2>
                <p className="mt-1">
                  <strong className="font-ticket tabular-nums">{dolares(s.centavos)}</strong> estimado, {contarPersonas(s.personas)}
                </p>
                <ul className="mt-3 mb-4">
                  {lugaresDe(s).map(({ lugar, dia, id }, i, todos) => (
                    <li key={lugar} className="grid grid-cols-[6rem_1fr] border-t border-corte text-base">
                      <span className="py-2.5 text-tinta-suave">{todos[i - 1]?.dia === dia ? "" : DIAS[dia]}</span>
                      <Link href={`/receta/${id}`} className="flex min-h-11 items-center py-2 leading-tight hover:text-azul hover:underline hover:underline-offset-4">
                        {receta(id).nombre}
                      </Link>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => (!aEsta && estado.siguiente ? setPorReemplazar(s) : repetir(s))}
                  aria-label={`${textoRepetir}: semana ${rangoSemana(s.lunes, s.dias.length)}`}
                  className={`${BOTON} mt-auto w-full`}
                >
                  {textoRepetir}
                </button>
              </article>
            </li>
          ))}
        </ul>
      )}
      {porReemplazar && (
        <Dialogo titulo="¿Reemplazar la próxima semana?" alCerrar={() => setPorReemplazar(null)}>
          <p>Ya tienes armada la próxima semana. Si repites esta, se pierde ese menú y lo que marcaste en sus compras.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => setPorReemplazar(null)} className={BOTON}>
              Conservar la que tengo
            </button>
            <button type="button" onClick={() => repetir(porReemplazar)} className={BOTON}>
              Reemplazar
            </button>
          </div>
        </Dialogo>
      )}
      <Aviso texto={aviso} alCerrar={() => setAviso("")} />
    </div>
  );
}
