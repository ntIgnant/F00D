"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import {
  CampoBasicos, CampoComidas, CampoDias, CampoDieta, CampoEquipo, CampoEvitar, CampoLlevar, CampoNoGustan, CampoPersonas, CampoPresupuesto, CampoSopa,
  CampoTiempo, ERROR_PRESUPUESTO, Grupo, Opciones, PlatosQueQuedan, leerPresupuesto, textoPresupuesto,
} from "@/components/campos";
import { Dialogo } from "@/components/dialogo";
import { Independiente } from "@/components/independiente";
import { RUTA_VER_INICIO } from "@/components/ir-a-semana";
import { BOTON, BOTON_PRINCIPAL, Cargando, ENLACE } from "@/components/sin-menu";
import { type Estado, borrarTodo, guardar, useEstado } from "@/lib/almacen";
import { REGIONES } from "@/lib/datos";
import type { Preferencias } from "@/lib/filtros";
import { NOMBRE_REGION, textoSinPlatos } from "@/lib/formato";
import { armarMenu, platosDe } from "@/lib/menu";
import { despensaLibre } from "@/lib/semanas";

export function Ajustes() {
  const estado = useEstado();
  return estado ? <Formulario estado={estado} /> : <Cargando />;
}

function Formulario({ estado }: { estado: Estado }) {
  const router = useRouter();
  const [prefs, setPrefs] = useState(estado.prefs);
  const [presupuesto, setPresupuesto] = useState(textoPresupuesto(estado.prefs.presupuesto));
  const [error, setError] = useState("");
  const [borrando, setBorrando] = useState(false);
  const { plan, despensa, favoritos } = estado;

  const cambiar = (c: Partial<Preferencias>) => {
    setPrefs((p) => ({ ...p, ...c }));
    setError("");
  };

  function enviar(e: FormEvent) {
    e.preventDefault();
    const monto = leerPresupuesto(presupuesto);
    if (monto === null) {
      setError(ERROR_PRESUPUESTO);
      document.getElementById("presupuesto")?.focus();
      return;
    }
    const finales = { ...prefs, presupuesto: monto };
    const resultado = armarMenu(finales, Math.random, { previo: plan, conservar: plan ? "todo" : "fijados", despensa, favoritos });
    if (!resultado.ok) {
      setError(textoSinPlatos(resultado));
      return;
    }
    let { siguiente } = estado;
    if (siguiente) {
      const proxima = armarMenu(finales, Math.random, {
        previo: siguiente.plan,
        conservar: "todo",
        despensa: despensaLibre({ plan: resultado.plan, prefs: finales, despensa }),
        favoritos,
        recientes: platosDe(resultado.plan),
      });
      // Con las mismas preferencias ya se armó la actual, así que esta también se puede armar.
      siguiente = proxima.ok ? { ...siguiente, plan: proxima.plan } : null;
    }
    guardar({ prefs: finales, plan: resultado.plan, siguiente });
    router.push("/menu");
  }

  const campos = { prefs, cambiar };
  return (
    <div className="mx-auto max-w-2xl px-5 pt-6 pb-12 lg:pt-10">
      <h1 className="ancha text-[2rem] leading-none sm:text-[2.75rem]">Ajustes</h1>
      <form onSubmit={enviar} noValidate>
        <Bloque titulo="Tu semana">
          <CampoPresupuesto
            texto={presupuesto}
            error={error === ERROR_PRESUPUESTO}
            alCambiar={(t) => {
              setPresupuesto(t);
              setError("");
            }}
          />
          <CampoPersonas {...campos} />
          <CampoDias {...campos} />
          <CampoComidas {...campos} />
          <CampoLlevar {...campos} />
          <CampoSopa {...campos} />
          <Grupo titulo="Región preferida" ayuda="Le damos prioridad, sin dejar fuera los demás platos.">
            <Opciones
              nombre="region"
              valor={prefs.region}
              opciones={[["todas", "Todas"] as const, ...REGIONES.map((r) => [r, NOMBRE_REGION[r]] as const)]}
              alElegir={(region) => cambiar({ region })}
            />
          </Grupo>
          <Grupo titulo="Supermercado">
            <p>Tía, con los precios publicados en tia.com.ec. Por ahora es el único disponible.</p>
            <Independiente className="mt-2" />
          </Grupo>
        </Bloque>
        <Bloque titulo="Tu comida">
          <CampoEvitar {...campos} />
          <CampoDieta {...campos} />
          <CampoNoGustan {...campos} />
        </Bloque>
        <Bloque titulo="Tu cocina">
          <CampoTiempo {...campos} />
          <CampoEquipo {...campos} />
          <CampoBasicos {...campos} />
        </Bloque>
        <div className="mt-6 space-y-4">
          <PlatosQueQuedan prefs={prefs} />
          {error && (
            <p id="error" role="alert" className="border-l-4 border-rojo pl-4 font-bold text-rojo">
              {error}
            </p>
          )}
          <button type="submit" className={`${BOTON_PRINCIPAL} w-full`}>
            {plan ? "Guardar ajustes" : "Guardar y armar mi semana"}
          </button>
          {plan && (
            <p className="text-base text-tinta-suave">
              Conservamos {estado.siguiente ? "tus menús" : "tu menú"} y cambiamos solo los platos que ya no van con tus ajustes.
            </p>
          )}
        </div>
      </form>

      <section aria-labelledby="mis-datos" className="mt-12 border-t-2 border-tinta pt-5">
        <h2 id="mis-datos" className="text-2xl leading-tight ancha">
          Mis datos
        </h2>
        <p className="mt-2">
          Tus menús, despensa, favoritos y notas se guardan solo en este navegador. Si borras sus datos o cambias de teléfono,
          se pierden.
        </p>
        <button type="button" onClick={() => setBorrando(true)} className={`${BOTON} mt-4`}>
          Borrar mis datos
        </button>
      </section>
      <p className="mt-8">
        <Link href={RUTA_VER_INICIO} className={`${ENLACE} inline-flex min-h-11 items-center`}>
          Ver la página de inicio
        </Link>
      </p>
      {borrando && (
        <Dialogo titulo="¿Borrar tus datos?" alCerrar={() => setBorrando(false)}>
          <p>Se borran tus menús, ajustes, despensa, favoritos y notas de este navegador. No se pueden recuperar.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => setBorrando(false)} className={BOTON}>
              Conservar mis datos
            </button>
            <button
              type="button"
              onClick={() => {
                borrarTodo();
                router.replace("/");
              }}
              className={BOTON}
            >
              Borrar todo
            </button>
          </div>
        </Dialogo>
      )}
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="mt-6 rounded-[20px] bg-papel p-5 sm:p-7">
      <h2 className="border-b border-corte pb-2 text-2xl leading-tight ancha">{titulo}</h2>
      <div className="mt-5 space-y-7">{children}</div>
    </section>
  );
}
