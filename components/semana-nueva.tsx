"use client";

import { useState } from "react";
import { Dialogo } from "@/components/dialogo";
import { BOTON, BOTON_PRINCIPAL } from "@/components/sin-menu";
import type { Estado } from "@/lib/almacen";
import { ingrediente } from "@/lib/datos";
import { cantidad } from "@/lib/formato";
import type { Compra, Despensa } from "@/lib/menu";
import { type Sobrante, claveCompra, sobrantesDe } from "@/lib/semana";

const comoDespensa = (xs: Sobrante[]): Despensa => Object.fromEntries(xs.map((s) => [s.id, s.cantidad]));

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
        <ListaSobras sobrantes={sobrantes} marcados={marcados} alMarcar={setMarcados} />
      )}
      <button type="button" onClick={() => alEmpezar(comoDespensa(elegidos))} className={`${BOTON_PRINCIPAL} mt-6 w-full`}>
        {elegidos.length > 0 ? `Guardar ${elegidos.length} y armar la semana` : "Armar la semana sin guardar"}
      </button>
    </Dialogo>
  );
}

type PropsGuardar = { sobrantes: Despensa; alGuardar: (guardar: Despensa) => void; alCerrar: () => void };

/** La semana cambió sola el lunes: aquí se confirma qué quedó de la anterior. */
export function GuardarSobras({ sobrantes: despensa, alGuardar, alCerrar }: PropsGuardar) {
  const sobrantes = Object.entries(despensa).map(([id, n]) => ({ id, cantidad: n }));
  const [marcados, setMarcados] = useState<string[]>([]);
  const elegidos = sobrantes.filter((s) => marcados.includes(s.id));
  return (
    <Dialogo titulo="Sobras de la semana anterior" alCerrar={alCerrar}>
      <ListaSobras sobrantes={sobrantes} marcados={marcados} alMarcar={setMarcados} />
      <button type="button" onClick={() => alGuardar(comoDespensa(elegidos))} className={`${BOTON_PRINCIPAL} mt-6 w-full`}>
        {elegidos.length > 0 ? `Guardar ${elegidos.length} en mi despensa` : "No guardar nada"}
      </button>
    </Dialogo>
  );
}

type PropsLista = { sobrantes: Sobrante[]; marcados: string[]; alMarcar: (ids: string[]) => void };

function ListaSobras({ sobrantes, marcados, alMarcar }: PropsLista) {
  const todos = marcados.length === sobrantes.length;
  return (
        <fieldset className="not-first:mt-5">
      <legend className="text-lg font-bold">¿Qué te sobró?</legend>
      <p className="text-base text-tinta-suave">
        Marca lo que todavía tienes y lo guardamos en tu despensa. La cantidad supone que cocinaste todos los platos;
        puedes corregirla después.
      </p>
      <button
        type="button"
        onClick={() => alMarcar(todos ? [] : sobrantes.map((s) => s.id))}
        className={`${BOTON} mt-3`}
      >
        {todos ? "Quitar todo" : "Marcar todo"}
      </button>
      <ul className="mt-3 rounded-2xl border border-corte bg-papel px-4">
        {sobrantes.map(({ id, cantidad: n }) => (
          <li key={id} className="border-b border-corte last:border-b-0">
            <label className="flex min-h-12 items-center gap-3">
              <input
                type="checkbox"
                checked={marcados.includes(id)}
                onChange={(e) => alMarcar(e.target.checked ? [...marcados, id] : marcados.filter((m) => m !== id))}
                className="size-6 shrink-0 accent-azul"
              />
              <span className="grow">{ingrediente(id).nombre}</span>
              <span className="shrink-0">{cantidad(n, ingrediente(id).unidadBase)}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
