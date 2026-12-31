"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Aviso } from "@/components/aviso";
import { BarraSemana } from "@/components/barra-semana";
import { CambiarPlato } from "@/components/cambiar-plato";
import { PrecioPersona, Resumen } from "@/components/datos-plato";
import { FotoPlato } from "@/components/foto-plato";
import { Icono, type NombreIcono } from "@/components/icono";
import { SemanaNueva } from "@/components/semana-nueva";
import { BOTON, BOTON_PRINCIPAL, Cargando, ENLACE, SinMenu } from "@/components/sin-menu";
import { Explicacion, TicketPlato, TicketSemana } from "@/components/ticket";
import { type Estado, alternarFavorito, guardar, useEstado } from "@/lib/almacen";
import { type Receta, type Tipo, receta } from "@/lib/datos";
import { filtroQueMasLimita, recetasPermitidas, tiposDe } from "@/lib/filtros";
import { DIAS, NOMBRE_TIPO, dolares, enumerar } from "@/lib/formato";
import { type Despensa, type Lugar, type Plan, armarMenu, compraDe, costoPlato, lugaresDe, platosDe } from "@/lib/menu";
import { cocinar, descocinar, estaCocinado, reemplazar, sumarADespensa } from "@/lib/semana";

export function MenuSemanal() {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  if (!estado.plan) return <SinMenu texto="Responde unas preguntas cortas y armamos tu semana." />;
  return <Contenido estado={estado} plan={estado.plan} />;
}

type Abierto = { que: "cambiar"; dia: number; tipo: Tipo } | { que: "nueva" } | null;

function Contenido({ estado, plan }: { estado: Estado; plan: Plan }) {
  const { prefs, despensa, favoritos } = estado;
  const [aviso, setAviso] = useState("");
  const [abierto, setAbierto] = useState<Abierto>(null);
  const lugares = lugaresDe(plan);
  const compra = compraDe(plan, prefs, despensa);
  const presupuesto = Math.round(prefs.presupuesto * 100);

  function elegir(l: Lugar, dia: number, r: Receta) {
    const nuevo = reemplazar(plan, l, r.id);
    guardar({ plan: nuevo });
    setAbierto(null);
    setAviso(`${DIAS[dia]}: ahora es ${r.nombre}. La compra queda en ${dolares(compraDe(nuevo, prefs, despensa).centavosTotal)}.`);
  }

  function alternarCocinado(l: Lugar, r: Receta) {
    if (estaCocinado(plan, l)) {
      const n = Object.keys(plan.cocinados[l]!).length;
      guardar(descocinar({ plan, despensa }, l));
      setAviso(`${r.nombre} ya no está cocinado.${n > 0 ? ` Devolvimos ${contarProductos(n)} a tu despensa.` : ""}`);
      return;
    }
    const nuevo = cocinar({ plan, despensa }, l, prefs.personas);
    const n = Object.keys(nuevo.plan.cocinados[l]!).length;
    guardar(nuevo);
    setAviso(`${r.nombre}, cocinado.${n > 0 ? ` Restamos ${contarProductos(n)} de tu despensa.` : ""}`);
  }

  function otroMenu() {
    const quedan = lugares.filter((x) => plan.fijados.includes(x.lugar) || estaCocinado(plan, x.lugar)).length;
    if (quedan === lugares.length) {
      setAviso("Todos los platos están fijados o cocinados. Suelta alguno para armar otro menú.");
      return;
    }
    const resultado = armarMenu(prefs, Math.random, { previo: plan, despensa, favoritos });
    if (!resultado.ok) {
      setAviso("No hay platos suficientes con tus ajustes.");
      return;
    }
    guardar({ plan: resultado.plan });
    const antes = new Set(platosDe(plan));
    const igual = platosDe(resultado.plan).every((id) => antes.has(id));
    setAviso(
      [
        igual ? "No encontramos un menú distinto que convenga más." : "Listo, este es otro menú.",
        quedan === 1 ? "Conservamos 1 plato fijado o cocinado." : quedan > 1 ? `Conservamos ${quedan} platos fijados o cocinados.` : "",
      ].join(" "),
    );
    window.scrollTo({ top: 0 });
  }

  function semanaNueva(sobras: Despensa) {
    const conSobras = sumarADespensa(despensa, sobras);
    const previo = { ...plan, fijados: [], cocinados: {} };
    const resultado = armarMenu(prefs, Math.random, { previo, despensa: conSobras, favoritos });
    setAbierto(null);
    if (!resultado.ok) {
      setAviso("No hay platos suficientes con tus ajustes.");
      return;
    }
    guardar({ plan: resultado.plan, despensa: conSobras, comprados: [] });
    const n = Object.keys(sobras).length;
    setAviso(`Semana nueva lista.${n > 0 ? ` Guardamos ${contarProductos(n)} en tu despensa.` : ""}`);
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <BarraSemana compra={compra} estado={estado} />
      <div className="mx-auto grid max-w-5xl gap-8 px-5 pt-6 pb-12 lg:grid-cols-[1fr_21rem] lg:gap-12 lg:pt-10">
        <div>
          <h1 className="text-[2rem] leading-[1.1] font-bold sm:text-4xl">Tu semana</h1>
          <p className="mt-1">
            Para {prefs.personas} {prefs.personas === 1 ? "persona" : "personas"}, {prefs.dias} días.
          </p>
          <button type="button" onClick={otroMenu} className={`${BOTON} mt-4 w-full sm:w-auto`}>
            <Icono nombre="cambiar" className="size-5" />
            Armar otro menú
          </button>
          <p className="mt-2 text-base text-tinta-suave">Cambia todo menos lo que fijes o ya hayas cocinado.</p>

          <Alertas estado={estado} plan={plan} faltan={compra.centavosTotal - presupuesto} />

          <ol className="mt-8 space-y-10">
            {plan.dias.map((_, dia) => (
              <li key={DIAS[dia]}>
                <h2 className="text-2xl leading-tight font-bold">{DIAS[dia]}</h2>
                <div className="mt-3 space-y-4">
                  {lugares
                    .filter((x) => x.dia === dia)
                    .map(({ lugar: l, tipo, id }) => (
                      <Tarjeta
                        key={tipo}
                        r={receta(id)}
                        estado={estado}
                        dia={DIAS[dia]!.toLowerCase()}
                        fijado={plan.fijados.includes(l)}
                        cocinado={estaCocinado(plan, l)}
                        alFijar={() =>
                          guardar({
                            plan: {
                              ...plan,
                              fijados: plan.fijados.includes(l) ? plan.fijados.filter((x) => x !== l) : [...plan.fijados, l],
                            },
                          })
                        }
                        alCambiar={() => setAbierto({ que: "cambiar", dia, tipo })}
                        alCocinar={() => alternarCocinado(l, receta(id))}
                      />
                    ))}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <div className="space-y-4 lg:sticky lg:top-32">
            <TicketSemana compra={compra} presupuesto={presupuesto} />
            <Explicacion compra={compra} />
            <Link href="/lista" className={`${BOTON_PRINCIPAL} w-full`}>
              Ver compras
            </Link>
            <button type="button" onClick={() => setAbierto({ que: "nueva" })} className={`${BOTON} w-full`}>
              Empezar otra semana
            </button>
          </div>
        </div>
      </div>

      {abierto?.que === "cambiar" && (
        <CambiarPlato
          estado={estado}
          plan={plan}
          dia={abierto.dia}
          tipo={abierto.tipo}
          alElegir={(r) => elegir(`${abierto.dia}:${abierto.tipo}`, abierto.dia, r)}
          alCerrar={() => setAbierto(null)}
        />
      )}
      {abierto?.que === "nueva" && (
        <SemanaNueva estado={estado} compra={compra} alEmpezar={semanaNueva} alCerrar={() => setAbierto(null)} />
      )}
      <Aviso texto={aviso} alCerrar={() => setAviso("")} />
    </>
  );
}

const contarProductos = (n: number) => (n === 1 ? "1 producto" : `${n} productos`);

function Alertas({ estado: { prefs }, plan, faltan }: { estado: Estado; plan: Plan; faltan: number }) {
  const ids = platosDe(plan);
  const pocos = tiposDe(prefs).find((t) => recetasPermitidas(t, prefs).length < prefs.dias);
  const limita = pocos ? filtroQueMasLimita(pocos, prefs) : null;
  const conservados = plan.fijados.length + Object.keys(plan.cocinados).length;
  return (
    <div className="mt-6 space-y-4 empty:hidden">
      {faltan > 0 && (
        <Caja color="border-rojo">
          <p className="font-bold text-rojo">
            Te faltan {dolares(faltan)}.
            {plan.buscado && ` Este es el menú más barato que encontramos${conservados > 0 ? " con los platos que conservaste" : ""}.`}
          </p>
          <p className="mt-1 text-base">
            {!plan.buscado && "Arma otro menú para buscar uno más barato. También puedes "}
            {plan.buscado && conservados > 0 && "Suelta algún plato fijado y arma otro menú. También puedes "}
            {plan.buscado && conservados === 0 && "Puedes "}
            {prefs.comidas === "ambos" ? "elegir solo una comida, " : ""}
            {tiposDe(prefs).includes("sopa") ? "quitar la sopa o " : ""}
            {prefs.dias === 7 ? "elegir menos días" : "subir el presupuesto"} en{" "}
            <Link href="/ajustes" className={ENLACE}>
              Ajustes
            </Link>
            .
          </p>
        </Caja>
      )}
      {plan.soltados.length > 0 && (
        <Caja color="border-azul">
          <p role="status">
            Quitamos {enumerar(plan.soltados.map((id) => receta(id).nombre))} porque ya no{" "}
            {plan.soltados.length === 1 ? "va" : "van"} con tus ajustes.
          </p>
          <button type="button" onClick={() => guardar({ plan: { ...plan, soltados: [] } })} className={`${BOTON} mt-3`}>
            Entendido
          </button>
        </Caja>
      )}
      {new Set(ids).size < ids.length && (
        <Caja color="border-azul">
          <p>
            Hay platos repetidos.
            {limita && (
              <>
                {" "}
                Lo que más limita es {limita.nombre}: sin eso habría {limita.gana} {limita.gana === 1 ? "plato" : "platos"} más.
                Puedes cambiarlo en{" "}
                <Link href="/ajustes" className={ENLACE}>
                  Ajustes
                </Link>
                .
              </>
            )}
          </p>
        </Caja>
      )}
    </div>
  );
}

function Caja({ color, children }: { color: string; children: ReactNode }) {
  return <div className={`border-l-4 ${color} bg-papel px-4 py-3`}>{children}</div>;
}

type PropsTarjeta = {
  r: Receta;
  estado: Estado;
  dia: string;
  fijado: boolean;
  cocinado: boolean;
  alFijar: () => void;
  alCambiar: () => void;
  alCocinar: () => void;
};

function Tarjeta({ r, estado: { prefs, favoritos }, dia, fijado, cocinado, alFijar, alCambiar, alCocinar }: PropsTarjeta) {
  const favorito = favoritos.includes(r.id);
  const de = `${r.nombre} del ${dia}`;
  const motivo = `motivo-${dia}-${r.tipo}`;
  return (
    <article className="overflow-hidden rounded-[8px] bg-papel">
      <FotoPlato receta={r} />
      <div className="px-4 pt-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-base text-tinta-suave">
              {NOMBRE_TIPO[r.tipo]}
              {cocinado && <strong className="text-azul">, ya cocinado</strong>}
            </p>
            <h3 className="text-[1.375rem] leading-tight font-bold">
              <Link href={`/receta/${r.id}`} className="underline decoration-corte decoration-2 underline-offset-4 hover:text-azul hover:decoration-azul">
                {r.nombre}
              </Link>
            </h3>
          </div>
          <PrecioPersona r={r} prefs={prefs} />
        </div>
        <Resumen r={r} />
        {!cocinado && r.pasos.some((p) => p.includes("remojo")) && (
          <p className="mt-1 text-base font-bold">Deja el grano en remojo la noche anterior</p>
        )}
        <details>
          <summary className="inline-flex min-h-11 items-center text-base text-azul underline underline-offset-4">
            Ver ticket<span className="sr-only"> de {r.nombre}</span>
          </summary>
          <TicketPlato titulo={r.nombre} costo={costoPlato(r, prefs)} personas={prefs.personas} />
        </details>
      </div>
      {(fijado || cocinado) && (
        <p id={motivo} className="px-4 pt-2 text-base text-tinta-suave">
          {cocinado ? "Ya lo cocinaste, por eso no se cambia." : "Está fijado. Suéltalo para poder cambiarlo."}
        </p>
      )}
      <div className="no-imprimir mt-2 grid grid-cols-4 border-t border-corte">
        <Accion icono="fijar" texto={fijado ? "Fijado" : "Fijar"} etiqueta={fijado ? `Fijado, soltar ${de}` : `Fijar ${de}`} activo={fijado} inactivo={cocinado} alTocar={alFijar} />
        <Accion
          icono="favorito"
          texto="Favorito"
          etiqueta={favorito ? `Favorito, quitar ${r.nombre}` : `Favorito, guardar ${r.nombre}`}
          activo={favorito}
          alTocar={() => alternarFavorito(r.id)}
        />
        <Accion icono="cambiar" texto="Cambiar" etiqueta={`Cambiar ${de}`} inactivo={fijado || cocinado} describe={fijado || cocinado ? motivo : undefined} alTocar={alCambiar} />
        <Accion icono="cocinado" texto="Cocinado" etiqueta={cocinado ? `Cocinado, desmarcar ${de}` : `Cocinado, marcar ${de}`} activo={cocinado} alTocar={alCocinar} />
      </div>
    </article>
  );
}

type PropsAccion = {
  icono: NombreIcono;
  texto: string;
  etiqueta: string;
  activo?: boolean;
  inactivo?: boolean;
  describe?: string;
  alTocar: () => void;
};

function Accion({ icono, texto, etiqueta, activo, inactivo, describe, alTocar }: PropsAccion) {
  return (
    <button
      type="button"
      onClick={alTocar}
      disabled={inactivo}
      aria-label={etiqueta}
      aria-describedby={describe}
      className={`flex min-h-15 flex-col items-center justify-center gap-0.5 border-l border-corte text-[0.8125rem] first:border-l-0 focus-visible:-outline-offset-3 disabled:cursor-not-allowed disabled:text-tinta-suave ${
        activo ? "font-bold text-azul" : "enabled:hover:text-azul"
      }`}
    >
      <Icono nombre={icono} lleno={activo && icono !== "cocinado"} className="size-5" />
      {texto}
    </button>
  );
}
