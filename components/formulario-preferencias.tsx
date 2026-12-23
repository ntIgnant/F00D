"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { Cartel } from "@/components/cartel";
import { CLASE_BOTON, Cargando } from "@/components/sin-menu";
import { PRESUPUESTO_MAX, PRESUPUESTO_MIN, guardar, useEstado } from "@/lib/almacen";
import { EVITABLES, REGIONES } from "@/lib/datos";
import { NOMBRE_EVITABLE, NOMBRE_REGION } from "@/lib/formato";
import { type Preferencias, armarMenu } from "@/lib/menu";

export function FormularioPreferencias() {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  return <Formulario inicial={estado.prefs} hayMenu={estado.plan !== null} />;
}

function Formulario({ inicial, hayMenu }: { inicial: Preferencias; hayMenu: boolean }) {
  const router = useRouter();
  const [prefs, setPrefs] = useState(inicial);
  const [presupuesto, setPresupuesto] = useState(String(inicial.presupuesto));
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
    const resultado = armarMenu(finales);
    if (!resultado.ok) {
      setError(
        resultado.falta === "sopa"
          ? "No hay sopas sin todos esos alimentos. Quita la sopa o permite alguno."
          : "No hay platos sin todos esos alimentos. Permite alguno para armar el menú.",
      );
      return;
    }
    guardar({ prefs: finales, plan: resultado.plan, comprados: [] });
    router.push("/menu");
  }

  return (
    <form onSubmit={enviar} noValidate className="mx-auto max-w-5xl px-5 pt-8 pb-12 lg:pt-14">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <h1 className="font-rotulo text-[2.75rem] leading-[1.02] text-hoja sm:text-6xl">
            ¿Qué almorzamos esta semana?
          </h1>
          <p className="mt-4 mb-8 max-w-md">
            Arma el menú con platos ecuatorianos y recibe la lista de compras con su costo estimado en Tía.
          </p>
          <Cartel>
            <label htmlFor="presupuesto" className="block text-lg font-bold">
              Presupuesto para la semana
            </label>
            <span className="flex items-center justify-center font-rotulo text-7xl leading-none text-cebolla">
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
                style={{ width: `${Math.max(2, presupuesto.length) + 0.4}ch` }}
                className="border-b-4 border-dashed border-cebolla/50 bg-transparent text-center focus:border-solid focus:border-cebolla focus:outline-none"
              />
            </span>
          </Cartel>
        </div>

        <div className="space-y-8">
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
            <div className="flex flex-wrap gap-2">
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
                  <span className="grid min-h-11 place-items-center rounded-md border-2 border-hoja/30 bg-white px-4 peer-checked:border-cebolla peer-checked:bg-cebolla peer-checked:text-white peer-checked:line-through peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cebolla">
                    {NOMBRE_EVITABLE[e]}
                  </span>
                </label>
              ))}
            </div>
          </Grupo>
          <div className="space-y-1 border-t-2 border-brote pt-4">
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
              <p id="error" role="alert" className="mb-4 border-l-4 border-cebolla bg-white px-4 py-3 font-bold text-cebolla">
                {error}
              </p>
            )}
            <button type="submit" className={`${CLASE_BOTON} w-full`}>
              {hayMenu ? "Armar un menú nuevo" : "Armar menú"}
            </button>
            {hayMenu && <p className="mt-3 text-base">Reemplaza el menú que tienes guardado.</p>}
          </div>
        </div>
      </div>
    </form>
  );
}

function Grupo({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-xl font-bold">{titulo}</legend>
      {ayuda && <p className="mt-1 text-base">{ayuda}</p>}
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
    <div className="flex flex-wrap gap-2">
      {opciones.map(([v, texto]) => (
        <label key={v} className="relative">
          <input
            type="radio"
            name={nombre}
            checked={valor === v}
            onChange={() => alElegir(v)}
            className="peer absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <span className="grid min-h-11 min-w-12 place-items-center rounded-md border-2 border-hoja/30 bg-white px-3.5 peer-checked:border-hoja peer-checked:bg-hoja peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cebolla">
            {texto}
          </span>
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
        className="mt-1 size-6 shrink-0 accent-hoja"
      />
      <span>
        <span className="block font-bold">{titulo}</span>
        <span className="block text-base">{ayuda}</span>
      </span>
    </label>
  );
}
