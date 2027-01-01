"use client";

import Link from "next/link";
import { useState } from "react";
import { PrecioPersona, Resumen } from "@/components/datos-plato";
import { Dialogo } from "@/components/dialogo";
import { FotoPlato } from "@/components/foto-plato";
import { Miniatura } from "@/components/panel-color";
import { BOTON, ENLACE } from "@/components/sin-menu";
import type { Estado } from "@/lib/almacen";
import { type Receta, type Tipo, receta } from "@/lib/datos";
import { filtroQueMasLimita } from "@/lib/filtros";
import { DIAS, dolares } from "@/lib/formato";
import { type Plan, alternativas } from "@/lib/menu";

const POR_TANDA = 6;

type Props = { estado: Estado; plan: Plan; dia: number; tipo: Tipo; alElegir: (r: Receta) => void; alCerrar: () => void };

export function CambiarPlato({ estado, plan, dia, tipo, alElegir, alCerrar }: Props) {
  const [cuantas, setCuantas] = useState(POR_TANDA);
  const { prefs, despensa, favoritos } = estado;
  const opciones = alternativas(plan, dia, tipo, prefs, despensa, favoritos);
  const actual = receta(plan.dias[dia]![tipo]!);
  const limita = opciones.length < 3 ? filtroQueMasLimita(tipo, prefs) : null;
  return (
    <Dialogo titulo={`Cambiar plato del ${DIAS[dia]!.toLowerCase()}`} alCerrar={alCerrar}>
      <p>
        Ahora tienes <strong>{actual.nombre}</strong>. {opciones.length > 0 && "Elige con cuál te quedas."}
      </p>
      {opciones.length === 0 && <p className="mt-3">No quedan otros platos que vayan con tus ajustes.</p>}
      <ul className="mt-4 space-y-3">
        {opciones.slice(0, cuantas).map(({ receta: r, diferencia }) => (
          <li key={r.id} className="rounded-[20px] bg-papel p-4">
            <FotoPlato receta={r} className="mb-3" />
            <div className="flex items-start gap-4">
              {!r.foto && <Miniatura r={r} className="size-20 rounded-xl" />}
              <div className="min-w-0 grow sm:flex sm:justify-between sm:gap-4">
                <div>
                  <h3 className="text-lg leading-tight font-bold">{r.nombre}</h3>
                  <Resumen r={r} />
                </div>
                <PrecioPersona r={r} prefs={prefs} />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="text-base font-bold">{textoDiferencia(diferencia)}</p>
              <button type="button" onClick={() => alElegir(r)} aria-label={`Elegir ${r.nombre}`} className={BOTON}>
                Elegir
              </button>
            </div>
          </li>
        ))}
      </ul>
      {opciones.length > cuantas && (
        <button type="button" onClick={() => setCuantas(cuantas + POR_TANDA)} className={`${BOTON} mt-4 w-full`}>
          Ver más platos
        </button>
      )}
      {limita && (
        <p className="mt-4 text-base">
          Lo que más limita es {limita.nombre}. Puedes cambiarlo en{" "}
          <Link href="/ajustes" className={ENLACE}>
            Ajustes
          </Link>
          .
        </p>
      )}
    </Dialogo>
  );
}

function textoDiferencia(centavos: number): string {
  if (centavos === 0) return "La compra no cambia";
  return `La compra ${centavos > 0 ? "sube" : "baja"} ${dolares(Math.abs(centavos))}`;
}
