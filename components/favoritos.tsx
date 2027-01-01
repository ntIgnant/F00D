"use client";

import Link from "next/link";
import { useState } from "react";
import { Aviso } from "@/components/aviso";
import { Vacio } from "@/components/panel-color";
import { BOTON_PRINCIPAL, Cargando } from "@/components/sin-menu";
import { PANTALLA, REJILLA } from "@/components/tarjeta-plato";
import { TarjetaReceta } from "@/components/tarjeta-receta";
import { useEstado } from "@/lib/almacen";
import { receta } from "@/lib/datos";

export function Favoritos() {
  const estado = useEstado();
  const [aviso, setAviso] = useState("");
  if (!estado) return <Cargando />;
  return (
    <div className={PANTALLA}>
      <h1 className="ancha text-[2rem] leading-none sm:text-[2.75rem]">Favoritos</h1>
      {estado.favoritos.length === 0 ? (
        <Vacio dibujo="huevo">
          <p>
            Guarda los platos que más te gustan con el corazón y los tendrás aquí. Al armar tu semana les damos prioridad,
            sin repetirlos siempre.
          </p>
          <Link href="/recetas" className={`${BOTON_PRINCIPAL} mt-5`}>
            Ver recetas
          </Link>
        </Vacio>
      ) : (
        <>
          <p className="mt-2 max-w-[60ch]">Al armar tu semana les damos prioridad, sin repetirlos siempre.</p>
          <ul className={`${REJILLA} mt-5`}>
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
