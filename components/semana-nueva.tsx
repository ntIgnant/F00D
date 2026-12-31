"use client";

import { useState } from "react";
import { claveCompra } from "@/components/barra-semana";
import { Dialogo } from "@/components/dialogo";
import { BOTON, BOTON_PRINCIPAL } from "@/components/sin-menu";
import type { Estado } from "@/lib/almacen";
import { ingrediente } from "@/lib/datos";
import { cantidad } from "@/lib/formato";
import type { Compra, Despensa } from "@/lib/menu";
import { sobrantesDe } from "@/lib/semana";

type Props = { estado: Estado; compra: Compra; alEmpezar: (guardar: Despensa) => void; alCerrar: () => void };

/** Cierra la semana. Lo que sobró solo entra a la despensa si la persona lo confirma aquí. */
export function SemanaNueva({ estado: { comprados }, compra, alEmpezar, alCerrar }: Props) {
  const sobrantes = sobrantesDe(compra, (id, paquetes) => comprados.includes(claveCompra(id, paquetes)));
  const [marcados, setMarcados] = useState<string[]>([]);
  const elegidos = sobrantes.filter((s) => marcados.includes(s.id));
  return (
    <Dialogo titulo="Empezar otra semana" alCerrar={alCerrar}>
      <p>Armamos un menú nuevo desde cero. Se borran los platos fijados, los cocinados y las compras marcadas.</p>
      {sobrantes.length === 0 ? (
        <p className="mt-3">
          No hay productos marcados como comprados que sobren, así que tu despensa se queda como está.
        </p>
      ) : (
        <fieldset className="mt-5">
          <legend className="text-lg font-bold">¿Qué te sobró?</legend>
          <p className="text-base text-tinta-suave">
            Marca lo que todavía tienes y lo guardamos en tu despensa. La cantidad supone que cocinaste todos los platos;
            puedes corregirla después.
          </p>
          <button
            type="button"
            onClick={() => setMarcados(elegidos.length === sobrantes.length ? [] : sobrantes.map((s) => s.id))}
            className={`${BOTON} mt-3`}
          >
            {elegidos.length === sobrantes.length ? "Quitar todo" : "Marcar todo"}
          </button>
          <ul className="mt-3 bg-papel px-4">
            {sobrantes.map(({ id, cantidad: n }) => (
              <li key={id} className="border-b border-corte last:border-b-0">
                <label className="flex min-h-12 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={marcados.includes(id)}
                    onChange={(e) => setMarcados(e.target.checked ? [...marcados, id] : marcados.filter((m) => m !== id))}
                    className="size-6 shrink-0 accent-azul"
                  />
                  <span className="grow">{ingrediente(id).nombre}</span>
                  <span className="shrink-0">{cantidad(n, ingrediente(id).unidadBase)}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
      <button
        type="button"
        onClick={() => alEmpezar(Object.fromEntries(elegidos.map((s) => [s.id, s.cantidad])))}
        className={`${BOTON_PRINCIPAL} mt-6 w-full`}
      >
        {elegidos.length > 0 ? `Guardar ${elegidos.length} y armar la semana` : "Armar la semana sin guardar"}
      </button>
    </Dialogo>
  );
}
