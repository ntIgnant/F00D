"use client";

import Link from "next/link";
import { useState } from "react";
import { Aviso } from "@/components/aviso";
import { CambiarPlato } from "@/components/cambiar-plato";
import { Icono } from "@/components/icono";
import { Caja, EncabezadoSemana, TarjetaLista, TarjetaPresupuesto } from "@/components/resumen-semana";
import { GuardarSobras, SemanaNueva } from "@/components/semana-nueva";
import { BOTON, BOTON_PRINCIPAL, Cargando, ENLACE, SinMenu } from "@/components/sin-menu";
import { BotonRedondo, PANTALLA, REJILLA, TarjetaPlato } from "@/components/tarjeta-plato";
import { Explicacion, TicketSemana } from "@/components/ticket";
import { type Estado, alternarFavorito, guardar, useEstado } from "@/lib/almacen";
import { type Receta, type Tipo, receta } from "@/lib/datos";
import { type Preferencias, filtroQueMasLimita, recetasPermitidas, tiposDe } from "@/lib/filtros";
import { DIAS, NOMBRE_TIPO, contarPersonas, dolares, enumerar, hoyEnEcuador, rangoSemana } from "@/lib/formato";
import { type Despensa, type Lugar, type Plan, armarMenu, compraDe, lugaresDe, platosDe } from "@/lib/menu";
import { cocinar, descocinar, estaCocinado, reemplazar, sumarADespensa } from "@/lib/semana";
import { type Cual, cambiosDe, empezarSemana, lunesDe, semanaDe, sumarDias, terminada } from "@/lib/semanas";

export function MenuSemanal({ cual = "actual" }: { cual?: Cual }) {
  const estado = useEstado();
  if (!estado) return <Cargando />;
  if (!estado.plan) return <SinMenu texto="Responde unas preguntas cortas y armamos tu semana." />;
  const { plan } = semanaDe(estado, cual);
  if (!plan) return <ArmarProxima estado={estado} actual={estado.plan} />;
  return <Contenido key={cual} estado={estado} plan={plan} cual={cual} />;
}

/** "5 almuerzos en Tía", según las comidas que lleva el menú. */
function tituloSemana(plan: Plan): string {
  const almuerzos = plan.dias.filter((d) => d.segundo).length;
  const meriendas = plan.dias.filter((d) => d.merienda).length;
  const partes = [almuerzos && `${almuerzos} almuerzos`, meriendas && `${meriendas} meriendas`].filter((x) => x !== 0);
  return `${partes.join(" y ")} en Tía`;
}

const HACIA_ACTUAL = { href: "/menu", nombre: "Ir a esta semana" };
const HACIA_PASADAS = { href: "/pasadas", nombre: "Ir a semanas pasadas" };
const HACIA_PROXIMA = { href: "/proxima", nombre: "Ir a la próxima semana" };

function ArmarProxima({ estado, actual }: { estado: Estado; actual: Plan }) {
  const [error, setError] = useState("");
  const lunes = sumarDias(estado.lunes!, 7);
  const vencida = terminada(estado, hoyEnEcuador());

  function armar() {
    const { prefs, favoritos } = estado;
    const resultado = armarMenu(prefs, Math.random, {
      despensa: semanaDe(estado, "proxima").despensa,
      favoritos,
      recientes: platosDe(actual),
    });
    if (resultado.ok) guardar(cambiosDe(estado, "proxima", { plan: resultado.plan, comprados: [] }));
    else setError("No hay platos suficientes con tus ajustes.");
  }

  return (
    <div className={PANTALLA}>
      <EncabezadoSemana
        titulo="Próxima semana"
        detalle={vencida ? "Primero hay que empezar la de ahora." : rangoSemana(lunes, estado.prefs.dias)}
        anterior={HACIA_ACTUAL}
      />
      {vencida ? (
        <>
          <p className="mt-6 max-w-[60ch]">Tu último menú es de una semana que ya pasó. Arma el de esta semana y después podrás adelantar el siguiente.</p>
          <Link href="/menu" className={`${BOTON_PRINCIPAL} mt-6`}>
            Ir a tu semana
          </Link>
        </>
      ) : (
        <>
          <p className="mt-6 max-w-[60ch]">
            Adelanta el menú que sigue sin perder el de ahora. Evitamos repetir tus platos de esta semana y, cuando llegue el
            lunes, pasa a ser tu semana.
          </p>
          {error && (
            <p role="alert" className="mt-4 font-bold text-rojo">
              {error}
            </p>
          )}
          <button type="button" onClick={armar} className={`${BOTON_PRINCIPAL} mt-6`}>
            Armar la próxima semana
          </button>
        </>
      )}
    </div>
  );
}

type Abierto = { que: "cambiar"; dia: number; tipo: Tipo } | { que: "nueva" } | { que: "sobras" } | null;

function Contenido({ estado: todo, plan, cual }: { estado: Estado; plan: Plan; cual: Cual }) {
  const { despensa, comprados } = semanaDe(todo, cual);
  const estado = { ...todo, despensa };
  const { prefs, favoritos } = estado;
  const esActual = cual === "actual";
  const [aviso, setAviso] = useState("");
  const [abierto, setAbierto] = useState<Abierto>(null);
  const lugares = lugaresDe(plan);
  const compra = compraDe(plan, prefs, despensa);
  const presupuesto = Math.round(prefs.presupuesto * 100);
  const lista = esActual ? "/lista" : "/proxima/compras";
  const hoy = hoyEnEcuador();
  const lunes = esActual ? todo.lunes! : sumarDias(todo.lunes!, 7);
  const vencida = esActual && terminada(todo, hoy);
  const cuando = !esActual ? `Próxima semana, ${rangoSemana(lunes, plan.dias.length)}` : lunes === lunesDe(hoy) ? "Esta semana" : `Semana ${rangoSemana(lunes, plan.dias.length)}`;

  const guardarPlan = (nuevo: Plan) => guardar(cambiosDe(todo, cual, { plan: nuevo }));

  function elegir(l: Lugar, dia: number, r: Receta) {
    const nuevo = reemplazar(plan, l, r.id);
    guardarPlan(nuevo);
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
    const resultado = armarMenu(prefs, Math.random, {
      previo: plan,
      despensa,
      favoritos,
      recientes: esActual ? [] : platosDe(todo.plan!),
    });
    if (!resultado.ok) {
      setAviso("No hay platos suficientes con tus ajustes.");
      return;
    }
    guardarPlan(resultado.plan);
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
    const resultado = armarMenu(prefs, Math.random, {
      previo,
      despensa: conSobras,
      favoritos,
      recientes: todo.siguiente ? platosDe(todo.siguiente.plan) : [],
    });
    setAbierto(null);
    if (!resultado.ok) {
      setAviso("No hay platos suficientes con tus ajustes.");
      return;
    }
    guardar({ ...empezarSemana(todo, resultado.plan, hoy), despensa: conSobras });
    const n = Object.keys(sobras).length;
    setAviso(`Semana nueva lista.${n > 0 ? ` Guardamos ${contarProductos(n)} en tu despensa.` : ""}`);
    window.scrollTo({ top: 0 });
  }

  function guardarSobras(sobras: Despensa) {
    setAbierto(null);
    guardar({ despensa: sumarADespensa(despensa, sobras), sobrantes: {} });
    const n = Object.keys(sobras).length;
    if (n > 0) setAviso(`Guardamos ${contarProductos(n)} en tu despensa.`);
  }

  return (
    <div className={PANTALLA}>
      <EncabezadoSemana
        titulo={tituloSemana(plan)}
        detalle={`${cuando}, para ${contarPersonas(prefs.personas)}`}
        anterior={esActual ? HACIA_PASADAS : HACIA_ACTUAL}
        siguiente={esActual ? HACIA_PROXIMA : undefined}
      />

      <div className={`${REJILLA} mt-5`}>
        <TarjetaPresupuesto centavos={compra.centavosTotal} presupuesto={presupuesto} />
        <TarjetaLista compra={compra} comprados={comprados} href={lista} />
        <div className="no-imprimir flex flex-wrap items-center gap-x-4 gap-y-2 @xl:col-span-2 @4xl:col-span-1 @4xl:flex-col @4xl:items-start @4xl:justify-center">
          <button type="button" onClick={otroMenu} className={`${BOTON} w-full @xl:w-auto`}>
            <Icono nombre="cambiar" className="size-5" />
            Armar otro menú
          </button>
          <p className="text-[0.9375rem] leading-tight text-tinta-suave">
            {esActual ? "Conserva lo que fijes o ya hayas cocinado." : "Conserva lo que fijes."}
          </p>
        </div>
      </div>

      {vencida && (
        <div className="mt-5">
          <Caja color="border-azul">
            <p className="font-bold">Esta semana ya terminó.</p>
            <p>Arma la que sigue cuando quieras. Este menú quedará en Semanas pasadas.</p>
            <button type="button" onClick={() => setAbierto({ que: "nueva" })} className={`${BOTON} mt-3`}>
              Empezar otra semana
            </button>
          </Caja>
        </div>
      )}
      {esActual && Object.keys(todo.sobrantes).length > 0 && (
        <div className="mt-5">
          <Caja color="border-azul">
            <p className="font-bold">Empezó tu semana nueva. ¿Te sobró algo de la anterior?</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" onClick={() => setAbierto({ que: "sobras" })} className={BOTON}>
                Revisar qué sobró
              </button>
              <button type="button" onClick={() => guardar({ sobrantes: {} })} className={BOTON}>
                No sobró nada
              </button>
            </div>
          </Caja>
        </div>
      )}
      <Alertas
        estado={estado}
        plan={plan}
        faltan={compra.centavosTotal - presupuesto}
        alEntender={() => guardarPlan({ ...plan, soltados: [] })}
      />

      <ol className={`${REJILLA} mt-5`}>
        {lugares.map(({ lugar: l, dia, tipo, id }) => (
          <li key={l} className="grid">
            <Plato
              r={receta(id)}
              prefs={prefs}
              dia={DIAS[dia]!}
              numero={dia + 1}
              solo={lugares.length === plan.dias.length}
              fijado={plan.fijados.includes(l)}
              favorito={favoritos.includes(id)}
              cocinado={estaCocinado(plan, l)}
              alFijar={() =>
                guardarPlan({
                  ...plan,
                  fijados: plan.fijados.includes(l) ? plan.fijados.filter((x) => x !== l) : [...plan.fijados, l],
                })
              }
              alCambiar={() => setAbierto({ que: "cambiar", dia, tipo })}
              alCocinar={esActual ? () => alternarCocinado(l, receta(id)) : undefined}
            />
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-6 @3xl:grid-cols-2 @3xl:gap-10">
        <TicketSemana compra={compra} presupuesto={presupuesto} />
        <div className="space-y-4">
          <Explicacion compra={compra} />
          {!esActual && (
            <p className="text-base text-tinta-suave">De tu despensa contamos solo lo que no usa esta semana.</p>
          )}
          <Link href={lista} className={`${BOTON_PRINCIPAL} w-full`}>
            Ver compras
          </Link>
          {esActual && !vencida && (
            <button type="button" onClick={() => setAbierto({ que: "nueva" })} className={`${BOTON} w-full`}>
              Empezar otra semana
            </button>
          )}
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
      {abierto?.que === "sobras" && (
        <GuardarSobras sobrantes={todo.sobrantes} alGuardar={guardarSobras} alCerrar={() => setAbierto(null)} />
      )}
      <Aviso texto={aviso} alCerrar={() => setAviso("")} />
    </div>
  );
}

const contarProductos = (n: number) => (n === 1 ? "1 producto" : `${n} productos`);

type PropsAlertas = { estado: Estado; plan: Plan; faltan: number; alEntender: () => void };

function Alertas({ estado: { prefs }, plan, faltan, alEntender }: PropsAlertas) {
  const ids = platosDe(plan);
  const pocos = tiposDe(prefs).find((t) => recetasPermitidas(t, prefs).length < prefs.dias);
  const limita = pocos ? filtroQueMasLimita(pocos, prefs) : null;
  const conservados = plan.fijados.length + Object.keys(plan.cocinados).length;
  return (
    <div className="mt-5 space-y-4 empty:hidden">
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
          <button type="button" onClick={alEntender} className={`${BOTON} mt-3`}>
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

type PropsPlato = {
  r: Receta;
  prefs: Preferencias;
  dia: string;
  numero: number;
  /** El día lleva un solo plato, así que basta con numerarlo. */
  solo: boolean;
  fijado: boolean;
  favorito: boolean;
  cocinado: boolean;
  alFijar: () => void;
  alCambiar: () => void;
  /** Sin esto no se ofrece: la próxima semana todavía no se cocina. */
  alCocinar?: () => void;
};

function Plato({ r, prefs, dia, numero, solo, fijado, favorito, cocinado, alFijar, alCambiar, alCocinar }: PropsPlato) {
  const de = `${r.nombre} del ${dia.toLowerCase()}`;
  const comida = r.tipo === "merienda" ? "Merienda" : "Almuerzo";
  return (
    <TarjetaPlato
      r={r}
      prefs={prefs}
      etiqueta={
        <>
          {solo ? (
            <>
              <strong className="block">
                {comida} {numero}
              </strong>
              {dia}
            </>
          ) : (
            <strong>
              {dia}, {NOMBRE_TIPO[r.tipo].toLowerCase()}
            </strong>
          )}
          {cocinado && <span className="block text-azul">Ya cocinado</span>}
        </>
      }
      acciones={
        <>
          <BotonRedondo icono="fijar" etiqueta={fijado ? `Fijado, soltar ${de}` : `Fijar ${de}`} titulo={fijado ? "Soltar" : "Fijar"} activo={fijado} inactivo={cocinado} alTocar={alFijar} />
          <BotonRedondo
            icono="favorito"
            etiqueta={favorito ? `Favorito, quitar ${r.nombre}` : `Favorito, guardar ${r.nombre}`}
            titulo={favorito ? "Quitar de favoritos" : "Guardar en favoritos"}
            activo={favorito}
            alTocar={() => alternarFavorito(r.id)}
          />
          <BotonRedondo
            icono="cambiar"
            etiqueta={`Cambiar ${de}${cocinado ? ": ya lo cocinaste" : fijado ? ": suéltalo primero" : ""}`}
            titulo={cocinado ? "Ya lo cocinaste" : fijado ? "Suéltalo para poder cambiarlo" : "Cambiar"}
            inactivo={fijado || cocinado}
            alTocar={alCambiar}
          />
          {alCocinar && (
            <BotonRedondo
              icono="cocinado"
              etiqueta={cocinado ? `Cocinado, desmarcar ${de}` : `Cocinado, marcar ${de}`}
              titulo={cocinado ? "Desmarcar cocinado" : "Marcar como cocinado"}
              activo={cocinado}
              alTocar={alCocinar}
            />
          )}
        </>
      }
    >
      {!cocinado && r.pasos.some((p) => p.includes("remojo")) && (
        <p className="mt-1 text-base font-bold">Deja el grano en remojo la noche anterior</p>
      )}
    </TarjetaPlato>
  );
}
