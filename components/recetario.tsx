"use client";

import { type ReactNode, useDeferredValue, useState } from "react";
import { Aviso } from "@/components/aviso";
import { Icono } from "@/components/icono";
import { BOTON, CAMPO, Cargando } from "@/components/sin-menu";
import { PANTALLA, REJILLA } from "@/components/tarjeta-plato";
import { TarjetaReceta } from "@/components/tarjeta-receta";
import { type Estado, useEstado } from "@/lib/almacen";
import { REGIONES, TIPOS, recetas } from "@/lib/datos";
import { PRINCIPALES, coincide, motivos, principal, sinTildes } from "@/lib/filtros";
import { NOMBRE_PRINCIPAL, NOMBRE_REGION, NOMBRE_TIPO, dolares } from "@/lib/formato";
import { centavosPlato } from "@/lib/menu";

const SIN_FILTROS = { texto: "", tipo: "", region: "", minutos: "", centavos: "", principal: "", todas: false };
type Filtros = typeof SIN_FILTROS;

/** Se recuerdan al ir a una receta y volver, mientras la página siga abierta. */
let ultimos: Filtros = SIN_FILTROS;

const ORDENADAS = recetas.toSorted((a, b) => sinTildes(a.nombre).localeCompare(sinTildes(b.nombre)));

export function Recetario() {
  const estado = useEstado();
  return estado ? <Contenido estado={estado} /> : <Cargando />;
}

function Contenido({ estado }: { estado: Estado }) {
  const { prefs } = estado;
  const [f, setF] = useState(ultimos);
  const [aviso, setAviso] = useState("");
  const texto = useDeferredValue(f.texto);
  const cambiar = (c: Partial<Filtros>) => {
    ultimos = { ...f, ...c };
    setF(ultimos);
  };

  const encontradas = ORDENADAS.filter(
    (r) =>
      coincide(r, texto) &&
      (!f.tipo || r.tipo === f.tipo) &&
      (!f.region || r.region === f.region) &&
      (!f.minutos || r.minutos <= Number(f.minutos)) &&
      (!f.centavos || centavosPlato(r, prefs) / prefs.personas <= Number(f.centavos)) &&
      (!f.principal || principal(r) === f.principal),
  );
  const adecuadas = encontradas.filter((r) => {
    const m = motivos(r, prefs);
    return m.comida.length + m.cocina.length === 0;
  });
  const ocultas = encontradas.length - adecuadas.length;
  const visibles = f.todas ? encontradas : adecuadas;
  const filtrando = f.texto || f.tipo || f.region || f.minutos || f.centavos || f.principal;

  return (
    <div className={PANTALLA}>
      <h1 className="ancha text-[2rem] leading-none sm:text-[2.75rem]">Recetas</h1>
      <search className="mt-4 block">
        <label className="block">
          <span className="font-bold">Buscar por plato o ingrediente</span>
          <span className="relative mt-1 block">
            <Icono nombre="buscar" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2" />
            <input
              type="search"
              value={f.texto}
              onChange={(e) => cambiar({ texto: e.target.value })}
              className={`${CAMPO} pl-10`}
            />
          </span>
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3 @3xl:grid-cols-5">
          <Elegir titulo="Tipo" valor={f.tipo} alElegir={(tipo) => cambiar({ tipo })}>
            <option value="">Todos</option>
            {TIPOS.filter((t) => recetas.some((r) => r.tipo === t)).map((t) => (
              <option key={t} value={t}>
                {NOMBRE_TIPO[t]}
              </option>
            ))}
          </Elegir>
          <Elegir titulo="Región" valor={f.region} alElegir={(region) => cambiar({ region })}>
            <option value="">Todas</option>
            {([...REGIONES, "nacional"] as const).map((r) => (
              <option key={r} value={r}>
                {NOMBRE_REGION[r]}
              </option>
            ))}
          </Elegir>
          <Elegir titulo="Tiempo" valor={f.minutos} alElegir={(minutos) => cambiar({ minutos })}>
            <option value="">Cualquiera</option>
            {[30, 45, 60].map((m) => (
              <option key={m} value={m}>
                Hasta {m} min
              </option>
            ))}
          </Elegir>
          <Elegir titulo="Costo por persona" valor={f.centavos} alElegir={(centavos) => cambiar({ centavos })}>
            <option value="">Cualquiera</option>
            {[75, 100, 150, 200].map((c) => (
              <option key={c} value={c}>
                Hasta {dolares(c)}
              </option>
            ))}
          </Elegir>
          <Elegir titulo="Ingrediente principal" valor={f.principal} alElegir={(v) => cambiar({ principal: v })}>
            <option value="">Todos</option>
            {PRINCIPALES.map((p) => (
              <option key={p} value={p}>
                {NOMBRE_PRINCIPAL[p]}
              </option>
            ))}
          </Elegir>
        </div>
      </search>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p role="status">{visibles.length === 1 ? "1 receta" : `${visibles.length} recetas`}</p>
        {filtrando && (
          <button type="button" onClick={() => cambiar({ ...SIN_FILTROS, todas: f.todas })} className={BOTON}>
            Quitar filtros
          </button>
        )}
      </div>
      {ocultas > 0 && (
        <label className="mt-2 flex min-h-11 items-center gap-3 text-base">
          <input
            type="checkbox"
            checked={f.todas}
            onChange={(e) => cambiar({ todas: e.target.checked })}
            className="size-6 shrink-0 accent-azul"
          />
          Mostrar también {ocultas === 1 ? "1 que no va" : `${ocultas} que no van`} con tus ajustes
        </label>
      )}
      {visibles.length === 0 && (
        <p className="mt-6">No hay recetas así. Prueba con otra palabra o quita algún filtro.</p>
      )}
      <ul className={`${REJILLA} mt-4`}>
        {visibles.map((r) => (
          <li key={r.id} className="grid">
            <TarjetaReceta r={r} estado={estado} alAvisar={setAviso} />
          </li>
        ))}
      </ul>
      <Aviso texto={aviso} alCerrar={() => setAviso("")} />
    </div>
  );
}

type PropsElegir = { titulo: string; valor: string; alElegir: (v: string) => void; children: ReactNode };

function Elegir({ titulo, valor, alElegir, children }: PropsElegir) {
  return (
    <label className="block">
      <span className="text-base font-bold">{titulo}</span>
      <select value={valor} onChange={(e) => alElegir(e.target.value)} className={`${CAMPO} mt-1`}>
        {children}
      </select>
    </label>
  );
}
