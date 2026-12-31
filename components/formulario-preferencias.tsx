"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { BOTON_PRINCIPAL, Cargando } from "@/components/sin-menu";
import { TicketPlato } from "@/components/ticket";
import { PRESUPUESTO_MAX, PRESUPUESTO_MIN, guardar, useEstado } from "@/lib/almacen";
import { EVITABLES, REGIONES, receta } from "@/lib/datos";
import { NOMBRE_EVITABLE, NOMBRE_REGION } from "@/lib/formato";
import { type Plan, type Preferencias, armarMenu, costoPlato } from "@/lib/menu";

const EJEMPLO = receta("seco-pollo");
const COSTO_EJEMPLO = costoPlato(EJEMPLO, { personas: EJEMPLO.porciones, basicosEnCasa: true });

/** Opción elegida: borde grueso y negrita además del color, para no depender solo del azul. */
const OPCION =
  "grid min-h-11 min-w-11 place-items-center rounded-[4px] border border-borde bg-papel px-3.5 peer-checked:border-azul peer-checked:font-bold peer-checked:text-azul peer-checked:ring-2 peer-checked:ring-azul peer-checked:ring-inset peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-azul";

export function FormularioPreferencias() {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  return <Formulario inicial={estado.prefs} plan={estado.plan} />;
}

function Formulario({ inicial, plan }: { inicial: Preferencias; plan: Plan | null }) {
  const router = useRouter();
  const [prefs, setPrefs] = useState(inicial);
  const [presupuesto, setPresupuesto] = useState(String(inicial.presupuesto).replace(".", ","));
  const [error, setError] = useState<string | null>(null);

  const cambiar = (cambios: Partial<Preferencias>) => {
    setPrefs((p) => ({ ...p, ...cambios }));
    setError(null);
  };

  function enviar(e: FormEvent) {
    e.preventDefault();
    const monto = Number(presupuesto.trim().replace(",", "."));
    if (!presupuesto.trim() || !(monto >= PRESUPUESTO_MIN && monto <= PRESUPUESTO_MAX)) {
      setError(`Escribe un presupuesto entre $${PRESUPUESTO_MIN} y $${PRESUPUESTO_MAX}.`);
      document.getElementById("presupuesto")?.focus();
      return;
    }
    const finales = { ...prefs, presupuesto: Math.round(monto * 100) / 100 };
    const resultado = armarMenu(finales, Math.random, { previo: plan });
    if (!resultado.ok) {
      setError(
        resultado.falta === "sopa"
          ? "No hay sopas sin todos esos alimentos. Quita la sopa o permite alguno."
          : "No hay platos sin todos esos alimentos. Permite alguno para armar el menú.",
      );
      return;
    }
    guardar({ prefs: finales, plan: resultado.plan, comprados: [], tengo: [] });
    router.push("/menu");
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-5 pt-8 pb-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:pt-12">
      <div>
        <h1 className="text-[2.25rem] leading-[1.1] font-bold">Tu almuerzo, con el precio de cada cosa.</h1>
        <p className="mt-3 mb-6 max-w-md">
          Arma los almuerzos de tu semana y mira cuánto cuestan antes de salir a comprar.
        </p>
        <TicketPlato resaltar titulo={EJEMPLO.nombre} costo={COSTO_EJEMPLO} personas={EJEMPLO.porciones} />
        <p className="mt-2 text-base text-tinta-suave">Así se ve el costo de un plato: solo la parte que usa de cada producto.</p>
      </div>
      <form onSubmit={enviar} noValidate className="self-start rounded-[4px] bg-papel p-5 sm:p-7">
        <div className="space-y-7">
          <div>
            <label htmlFor="presupuesto" className="block text-xl font-bold">
              Presupuesto para la semana
            </label>
            <span className="mt-3 flex max-w-48 items-center rounded-[4px] border border-borde px-3 font-ticket text-2xl font-bold focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-azul">
              $
              <input
                id="presupuesto"
                inputMode="decimal"
                autoComplete="off"
                value={presupuesto}
                aria-invalid={error?.includes("presupuesto") || undefined}
                aria-describedby={error ? "error" : undefined}
                onChange={(e) => {
                  setPresupuesto(e.target.value.replace(/[^\d.,]/g, "").slice(0, 6));
                  setError(null);
                }}
                className="min-h-13 w-full bg-transparent pl-2 outline-none"
              />
            </span>
          </div>
          <Grupo titulo="Personas">
            <Opciones
              nombre="personas"
              valor={prefs.personas}
              opciones={[1, 2, 3, 4, 5, 6].map((n) => [n, String(n)] as const)}
              alElegir={(personas) => cambiar({ personas })}
            />
          </Grupo>
          <Grupo titulo="Días">
            <Opciones
              nombre="dias"
              valor={prefs.dias}
              opciones={[[5, "Lunes a viernes"], [7, "Toda la semana"]] as const}
              alElegir={(dias) => cambiar({ dias })}
            />
          </Grupo>
          <Grupo titulo="Región preferida" ayuda="Le damos prioridad, sin dejar fuera los demás platos.">
            <Opciones
              nombre="region"
              valor={prefs.region}
              opciones={[["todas", "Todas"] as const, ...REGIONES.map((r) => [r, NOMBRE_REGION[r]] as const)]}
              alElegir={(region) => cambiar({ region })}
            />
          </Grupo>
          <Grupo
            titulo="Alimentos que evitas"
            ayuda="Quitamos las recetas que los llevan. Si tienes una alergia, revisa también las etiquetas: un producto puede contener trazas."
          >
            <div className="flex flex-wrap gap-1.5">
              {EVITABLES.map((e) => (
                <label key={e} className="relative">
                  <input
                    type="checkbox"
                    checked={prefs.evitar.includes(e)}
                    onChange={(ev) =>
                      cambiar({
                        evitar: ev.target.checked ? [...prefs.evitar, e] : prefs.evitar.filter((x) => x !== e),
                      })
                    }
                    className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                  <span className={`${OPCION} peer-checked:line-through`}>
                    {NOMBRE_EVITABLE[e]}
                  </span>
                </label>
              ))}
            </div>
          </Grupo>
          <div className="space-y-1 border-t border-corte pt-4">
            <Interruptor
              marcado={prefs.conSopa}
              alCambiar={(conSopa) => cambiar({ conSopa })}
              titulo="Incluir sopa cada día"
              ayuda="Almuerzo completo: sopa y segundo."
            />
            <Interruptor
              marcado={prefs.basicosEnCasa}
              alCambiar={(basicosEnCasa) => cambiar({ basicosEnCasa })}
              titulo="Ya tengo aceite, sal y especias"
              ayuda="No los sumamos al costo."
            />
          </div>
          <div>
            {error && (
              <p id="error" role="alert" className="mb-4 border-l-4 border-rojo pl-4 font-bold text-rojo">
                {error}
              </p>
            )}
            <button type="submit" className={`${BOTON_PRINCIPAL} w-full`}>
              Armar mi semana
            </button>
            {plan && (
              <p className="mt-3 text-base text-tinta-suave">
                Reemplaza el menú que tienes guardado{plan.fijados.length > 0 ? ", menos los platos que fijaste" : ""}.
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

function Grupo({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-xl font-bold">{titulo}</legend>
      {ayuda && <p className="mt-1 text-base text-tinta-suave">{ayuda}</p>}
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}

function Opciones<T extends string | number>({
  nombre,
  valor,
  opciones,
  alElegir,
}: {
  nombre: string;
  valor: T;
  opciones: readonly (readonly [T, string])[];
  alElegir: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {opciones.map(([v, texto]) => (
        <label key={v} className="relative">
          <input
            type="radio"
            name={nombre}
            checked={valor === v}
            onChange={() => alElegir(v)}
            className="peer absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <span className={OPCION}>{texto}</span>
        </label>
      ))}
    </div>
  );
}

function Interruptor({
  marcado,
  alCambiar,
  titulo,
  ayuda,
}: {
  marcado: boolean;
  alCambiar: (v: boolean) => void;
  titulo: string;
  ayuda: string;
}) {
  return (
    <label className="flex items-start gap-4 py-2">
      <input
        type="checkbox"
        checked={marcado}
        onChange={(e) => alCambiar(e.target.checked)}
        className="mt-1 size-6 shrink-0 accent-azul"
      />
      <span>
        <span className="block font-bold">{titulo}</span>
        <span className="block text-base text-tinta-suave">{ayuda}</span>
      </span>
    </label>
  );
}
