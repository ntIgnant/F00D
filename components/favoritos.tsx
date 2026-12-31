"use client";

import Link from "next/link";
import { useState } from "react";
import { Aviso } from "@/components/aviso";
import { BOTON_PRINCIPAL, Cargando } from "@/components/sin-menu";
import { TarjetaReceta } from "@/components/tarjeta-receta";
import { useEstado } from "@/lib/almacen";
import { receta } from "@/lib/datos";

export function Favoritos() {
  const estado = useEstado();
  const [aviso, setAviso] = useState("");
  if (!estado) return <Cargando />;
  return (
    <div className="mx-auto max-w-5xl px-5 pt-6 pb-12 lg:pt-10">
      <h1 className="text-[2rem] leading-[1.1] font-bold sm:text-4xl">Favoritos</h1>
      {estado.favoritos.length === 0 ? (
        <>
          <p className="mt-2 mb-6 max-w-[60ch]">
            Guarda los platos que más te gustan con el corazón y los tendrás aquí. Al armar tu semana les damos prioridad,
            sin repetirlos siempre.
          </p>
          <Link href="/recetas" className={BOTON_PRINCIPAL}>
            Ver recetas
          </Link>
        </>
      ) : (
        <>
          <p className="mt-2 max-w-[60ch]">Al armar tu semana les damos prioridad, sin repetirlos siempre.</p>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {estado.favoritos.map((id) => (
              <li key={id} className="grid">
                <TarjetaReceta r={receta(id)} estado={estado} alAvisar={setAviso} />
              </li>
            ))}
          </ul>
        </>
      )}
      <Aviso texto={aviso} alCerrar={() => setAviso("")} />
    </div>
  );
}
