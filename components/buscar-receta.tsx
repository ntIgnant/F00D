"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialogo } from "@/components/dialogo";
import { Miniatura } from "@/components/panel-color";
import { Icono } from "@/components/icono";
import { CAMPO } from "@/components/sin-menu";
import { useEstado } from "@/lib/almacen";
import { recetas } from "@/lib/datos";
import { coincide, motivos } from "@/lib/filtros";
import { NOMBRE_TIPO, enumerar } from "@/lib/formato";

const MAXIMO = 8;

/** Buscador rápido: abre una receta desde cualquier pantalla. */
export function BuscarReceta({ alCerrar }: { alCerrar: () => void }) {
  const router = useRouter();
  const estado = useEstado();
  const [texto, setTexto] = useState("");
  const halladas = texto.trim() ? recetas.filter((r) => coincide(r, texto)) : [];
  const primera = halladas[0];
  return (
    <Dialogo titulo="Buscar receta" alCerrar={alCerrar}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!primera) return;
          router.push(`/receta/${primera.id}`);
          alCerrar();
        }}
      >
        <label className="block">
          <span className="font-bold">Plato o ingrediente</span>
          <span className="relative mt-1 block">
            <Icono nombre="buscar" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2" />
            <input
              data-foco
              type="search"
              autoComplete="off"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              className={`${CAMPO} pl-10`}
            />
          </span>
        </label>
      </form>
      <p role="status" className="mt-3 text-base text-tinta-suave">
        {!texto.trim()
          ? "Escribe para buscar entre todas las recetas."
          : halladas.length === 0
            ? "No hay recetas así. Prueba con otra palabra."
            : halladas.length > MAXIMO
              ? `${halladas.length} recetas. Estas son las primeras ${MAXIMO}.`
              : halladas.length === 1
                ? "1 receta"
                : `${halladas.length} recetas`}
      </p>
      <ul className="mt-3 space-y-2">
        {halladas.slice(0, MAXIMO).map((r) => {
          const { comida } = estado ? motivos(r, estado.prefs) : { comida: [] };
          return (
            <li key={r.id}>
              <Link
                href={`/receta/${r.id}`}
                onClick={alCerrar}
                className="group flex items-center gap-4 rounded-[20px] bg-papel p-3"
              >
                <Miniatura r={r} />
                <span>
                <span className="block font-bold group-hover:underline group-hover:underline-offset-4">{r.nombre}</span>
                <span className="block text-base text-tinta-suave">
                  {NOMBRE_TIPO[r.tipo]}, {r.minutos} min
                  {comida.length > 0 && <strong className="text-tinta">. No va con tus ajustes: {enumerar(comida)}</strong>}
                </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Dialogo>
  );
}
