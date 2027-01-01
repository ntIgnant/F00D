"use client";

import type { ReactNode } from "react";
import { BOTON, CAMPO } from "@/components/sin-menu";
import { Icono } from "@/components/icono";
import { PRESUPUESTO_MAX, PRESUPUESTO_MIN } from "@/lib/almacen";
import { EQUIPOS, EVITABLES, ingrediente, recetas } from "@/lib/datos";
import { type Preferencias, filtroQueMasLimita, recetasPermitidas, sinTildes, tiposDe } from "@/lib/filtros";
import { NOMBRE_EQUIPO, NOMBRE_EVITABLE, enumerar } from "@/lib/formato";

export type PropsCampo = { prefs: Preferencias; cambiar: (c: Partial<Preferencias>) => void };

/** Opción elegida: borde grueso y negrita además del color, para no depender solo del azul. */
const OPCION =
  "grid min-h-11 min-w-11 place-items-center rounded-xl border border-borde bg-papel px-3.5 peer-checked:border-azul peer-checked:font-bold peer-checked:text-azul peer-checked:ring-2 peer-checked:ring-azul peer-checked:ring-inset peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-azul";

const ENTRADA = "peer absolute inset-0 size-full cursor-pointer opacity-0";

export function Grupo({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-xl font-bold">{titulo}</legend>
      {ayuda && <p className="mt-1 text-base text-tinta-suave">{ayuda}</p>}
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}

type PropsOpciones<T> = { nombre: string; valor: T; opciones: readonly (readonly [T, string])[]; alElegir: (v: T) => void };

export function Opciones<T extends string | number | null>({ nombre, valor, opciones, alElegir }: PropsOpciones<T>) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {opciones.map(([v, texto]) => (
        <label key={v} className="relative">
          <input type="radio" name={nombre} checked={valor === v} onChange={() => alElegir(v)} className={ENTRADA} />
          <span className={OPCION}>{texto}</span>
        </label>
      ))}
    </div>
  );
}

type PropsVarias<T> = { valores: readonly T[]; opciones: readonly (readonly [T, string])[]; tachar?: boolean; alCambiar: (v: T[]) => void };

function Varias<T extends string>({ valores, opciones, tachar, alCambiar }: PropsVarias<T>) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {opciones.map(([v, texto]) => (
        <label key={v} className="relative">
          <input
            type="checkbox"
            checked={valores.includes(v)}
            onChange={(e) => alCambiar(e.target.checked ? [...valores, v] : valores.filter((x) => x !== v))}
            className={ENTRADA}
          />
          <span className={`${OPCION} ${tachar ? "peer-checked:line-through" : ""}`}>{texto}</span>
        </label>
      ))}
    </div>
  );
}

type PropsInterruptor = { marcado: boolean; alCambiar: (v: boolean) => void; titulo: string; ayuda: string };

export function Interruptor({ marcado, alCambiar, titulo, ayuda }: PropsInterruptor) {
  return (
    <label className="flex items-start gap-4 py-2">
      <input type="checkbox" checked={marcado} onChange={(e) => alCambiar(e.target.checked)} className="mt-1 size-6 shrink-0 accent-azul" />
      <span>
        <span className="block font-bold">{titulo}</span>
        <span className="block text-base text-tinta-suave">{ayuda}</span>
      </span>
    </label>
  );
}

export const textoPresupuesto = (n: number) => String(n).replace(".", ",");

/** El presupuesto escrito, o null si no sirve. */
export function leerPresupuesto(texto: string): number | null {
  const n = Number(texto.trim().replace(",", "."));
  return texto.trim() && n >= PRESUPUESTO_MIN && n <= PRESUPUESTO_MAX ? Math.round(n * 100) / 100 : null;
}

export const ERROR_PRESUPUESTO = `Escribe un presupuesto entre $${PRESUPUESTO_MIN} y $${PRESUPUESTO_MAX}.`;

export function CampoPresupuesto({ texto, alCambiar, error }: { texto: string; alCambiar: (t: string) => void; error: boolean }) {
  return (
    <div>
      <label htmlFor="presupuesto" className="block text-xl font-bold">
        Presupuesto para la semana
      </label>
      <span className="mt-3 flex max-w-48 items-center rounded-xl border border-borde bg-papel px-3 font-ticket text-2xl font-bold focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-azul">
        $
        <input
          id="presupuesto"
          inputMode="decimal"
          autoComplete="off"
          value={texto}
          aria-invalid={error || undefined}
          aria-describedby={error ? "error" : undefined}
          onChange={(e) => alCambiar(e.target.value.replace(/[^\d.,]/g, "").slice(0, 6))}
          className="min-h-13 w-full bg-transparent pl-2 outline-none"
        />
      </span>
    </div>
  );
}

export function CampoPersonas({ prefs, cambiar }: PropsCampo) {
  return (
    <Grupo titulo="Personas">
      <Opciones
        nombre="personas"
        valor={prefs.personas}
        opciones={[1, 2, 3, 4, 5, 6].map((n) => [n, String(n)] as const)}
        alElegir={(personas) => cambiar({ personas })}
      />
    </Grupo>
  );
}

export function CampoDias({ prefs, cambiar }: PropsCampo) {
  return (
    <Grupo titulo="Días">
      <Opciones
        nombre="dias"
        valor={prefs.dias}
        opciones={[[5, "Lunes a viernes"], [7, "Toda la semana"]] as const}
        alElegir={(dias) => cambiar({ dias })}
      />
    </Grupo>
  );
}

export function CampoComidas({ prefs, cambiar }: PropsCampo) {
  return (
    <Grupo titulo="Comidas" ayuda="Las meriendas son platos más livianos.">
      <Opciones
        nombre="comidas"
        valor={prefs.comidas}
        opciones={[["almuerzo", "Almuerzos"], ["merienda", "Meriendas"], ["ambos", "Las dos"]] as const}
        alElegir={(comidas) => cambiar({ comidas })}
      />
    </Grupo>
  );
}

export function CampoLlevar({ prefs, cambiar }: PropsCampo) {
  if (prefs.comidas === "merienda") return null;
  return (
    <Grupo titulo="¿Dónde almuerzas?" ayuda="Si lo llevas, elegimos platos que aguantan bien el viaje.">
      <Opciones
        nombre="llevar"
        valor={prefs.llevar}
        opciones={[["casa", "En casa"], ["microondas", "Fuera, con microondas"], ["frio", "Fuera, sin microondas"]] as const}
        alElegir={(llevar) => cambiar({ llevar })}
      />
      {prefs.llevar === "frio" && (
        <p className="mt-3 text-base">Son platos que se comen fríos, así que esta semana va sin sopa.</p>
      )}
    </Grupo>
  );
}

export function CampoSopa({ prefs, cambiar }: PropsCampo) {
  if (prefs.comidas === "merienda" || prefs.llevar === "frio") return null;
  return (
    <Interruptor
      marcado={prefs.conSopa}
      alCambiar={(conSopa) => cambiar({ conSopa })}
      titulo="Incluir sopa cada día"
      ayuda="Almuerzo completo: sopa y segundo."
    />
  );
}

export function CampoDieta({ prefs, cambiar }: PropsCampo) {
  return (
    <Grupo titulo="Dieta" ayuda="La vegetariana quita carnes, pescado, mariscos y manteca de cerdo.">
      <Opciones
        nombre="dieta"
        valor={prefs.dieta}
        opciones={[["todas", "Sin restricción"], ["vegetariana", "Vegetariana"]] as const}
        alElegir={(dieta) => cambiar({ dieta })}
      />
    </Grupo>
  );
}

export function CampoEvitar({ prefs, cambiar }: PropsCampo) {
  return (
    <Grupo
      titulo="Alimentos que evitas"
      ayuda="Quitamos las recetas que los llevan. Si tienes una alergia, revisa también las etiquetas: un producto puede contener trazas."
    >
      <Varias
        tachar
        valores={prefs.evitar}
        opciones={EVITABLES.map((e) => [e, NOMBRE_EVITABLE[e]] as const)}
        alCambiar={(evitar) => cambiar({ evitar })}
      />
    </Grupo>
  );
}

export function CampoTiempo({ prefs, cambiar }: PropsCampo) {
  return (
    <Grupo titulo="Tiempo máximo por plato">
      <Opciones
        nombre="minutos"
        valor={prefs.minutosMax}
        opciones={[[null, "Sin límite"], [30, "30 min"], [45, "45 min"], [60, "1 hora"]] as const}
        alElegir={(minutosMax) => cambiar({ minutosMax })}
      />
    </Grupo>
  );
}

export function CampoEquipo({ prefs, cambiar }: PropsCampo) {
  return (
    <Grupo titulo="Lo que tienes en tu cocina" ayuda="Quitamos los platos que necesitan algo que no marques.">
      <Varias
        valores={prefs.equipo}
        opciones={EQUIPOS.map((e) => [e, NOMBRE_EQUIPO[e]] as const)}
        alCambiar={(equipo) => cambiar({ equipo })}
      />
    </Grupo>
  );
}

export function CampoBasicos({ prefs, cambiar }: PropsCampo) {
  return (
    <Interruptor
      marcado={prefs.basicosEnCasa}
      alCambiar={(basicosEnCasa) => cambiar({ basicosEnCasa })}
      titulo="Ya tengo aceite, sal y especias"
      ayuda="No los sumamos al costo."
    />
  );
}

const USADOS = [...new Set(recetas.flatMap((r) => r.ingredientes.map((i) => i.id)))]
  .map(ingrediente)
  .sort((a, b) => sinTildes(a.nombre).localeCompare(sinTildes(b.nombre)));

export function CampoNoGustan({ prefs, cambiar }: PropsCampo) {
  const elegidos = prefs.sinIngredientes;
  return (
    <Grupo titulo="Ingredientes que no te gustan" ayuda="Quitamos los platos que los llevan.">
      <select
        aria-label="Agregar un ingrediente que no te gusta"
        value=""
        onChange={(e) => cambiar({ sinIngredientes: [...elegidos, e.target.value] })}
        className={`${CAMPO} max-w-sm`}
      >
        <option value="" disabled>
          Elige un ingrediente
        </option>
        {USADOS.filter((i) => !elegidos.includes(i.id)).map((i) => (
          <option key={i.id} value={i.id}>
            {i.nombre}
          </option>
        ))}
      </select>
      {elegidos.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {elegidos.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => cambiar({ sinIngredientes: elegidos.filter((x) => x !== id) })}
                aria-label={`Quitar ${ingrediente(id).nombre} de la lista`}
                className={BOTON}
              >
                {ingrediente(id).nombre}
                <Icono nombre="cerrar" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Grupo>
  );
}

const PLURAL = { sopa: ["sopa", "sopas"], segundo: ["segundo", "segundos"], merienda: ["merienda", "meriendas"] } as const;

/** Cuántos platos quedan con lo elegido, y qué filtro limita más si no alcanzan. */
export function PlatosQueQuedan({ prefs }: { prefs: Preferencias }) {
  const tipos = tiposDe(prefs).map((tipo) => ({ tipo, n: recetasPermitidas(tipo, prefs).length }));
  const corto = tipos.find(({ n }) => n < prefs.dias);
  const limita = corto && filtroQueMasLimita(corto.tipo, prefs);
  return (
    <div role="status" className={`rounded-xl border-l-8 bg-mostrador px-4 py-3 text-base ${corto ? "border-rojo" : "border-borde"}`}>
      <p>Para elegir quedan {enumerar(tipos.map(({ tipo, n }) => `${n} ${PLURAL[tipo][n === 1 ? 0 : 1]}`))}.</p>
      {corto && (
        <p className="mt-1 font-bold">
          {corto.n === 0 ? "No alcanza ni para un día." : `No alcanza para ${prefs.dias} días sin repetir.`}
          {limita && ` Lo que más limita es ${limita.nombre}.`}
        </p>
      )}
    </div>
  );
}
