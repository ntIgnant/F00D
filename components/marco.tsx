"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { BuscarReceta } from "@/components/buscar-receta";
import { Dialogo } from "@/components/dialogo";
import { Icono, type NombreIcono } from "@/components/icono";
import { type Estado, useEstado } from "@/lib/almacen";
import { dolares } from "@/lib/formato";
import { compraDe } from "@/lib/menu";
import { CLAVE_MENU } from "@/lib/preferencia-menu";
import { avanceDe } from "@/lib/semana";

type Seccion = { href: string; texto: string; icono: NombreIcono };

const SEMANA: Seccion = { href: "/menu", texto: "Semana", icono: "semana" };
const COMPRAS: Seccion = { href: "/lista", texto: "Compras", icono: "compras" };
const RECETAS: Seccion = { href: "/recetas", texto: "Recetas", icono: "recetas" };
const DESPENSA: Seccion = { href: "/despensa", texto: "Despensa", icono: "despensa" };
const FAVORITOS: Seccion = { href: "/favoritos", texto: "Favoritos", icono: "favorito" };

const GRUPOS: { titulo: string; secciones: Seccion[] }[] = [
  {
    titulo: "Mi semana",
    secciones: [
      SEMANA,
      { href: "/proxima", texto: "Próxima semana", icono: "proxima" },
      COMPRAS,
      { href: "/pasadas", texto: "Semanas pasadas", icono: "pasadas" },
    ],
  },
  { titulo: "Mi cocina", secciones: [RECETAS, DESPENSA, FAVORITOS] },
];

const estaActiva = (href: string, ruta: string) =>
  ruta === href || (href === "/recetas" && ruta.startsWith("/receta/")) || (href === "/proxima" && ruta.startsWith("/proxima/"));

/** Menú a la izquierda en escritorio y tableta; cabecera y barra inferior en el celular. */
export function Marco({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState<"menu" | "buscar" | null>(null);
  // En la portada y el cuestionario todavía no hay a dónde navegar.
  const conMenu = ruta !== "/" && ruta !== "/empezar";

  useEffect(() => {
    if (!conMenu) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      if (!document.querySelector("dialog[open]")) setAbierto("buscar");
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [conMenu]);

  // La página de inicio trae su propia barra, contenido y pie.
  if (ruta === "/") return children;

  if (!conMenu) {
    return (
      <>
        <header className="no-imprimir bg-hoja">
          <div className="mx-auto flex h-14 max-w-6xl items-center px-5 lg:px-8">
            <Nombre href="/" />
          </div>
        </header>
        <main>{children}</main>
      </>
    );
  }

  return (
    <>
      <header className="no-imprimir sticky top-0 z-30 flex h-14 items-center justify-between bg-azul pr-2 pl-5 text-white md:hidden">
        <Nombre href="/menu" />
        <button type="button" onClick={() => setAbierto("menu")} className="flex min-h-11 items-center gap-2 px-3 text-base font-bold focus-visible:-outline-offset-2 focus-visible:outline-white">
          <Icono nombre="menu" />
          Menú
        </button>
      </header>

      <MenuLateral ruta={ruta} alBuscar={() => setAbierto("buscar")} />

      <main className="pb-24 md:pb-0 md:pl-18 ancho:pl-62 print:p-0">{children}</main>

      <nav
        aria-label="Secciones"
        className="no-imprimir fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-corte bg-papel pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {[SEMANA, COMPRAS, RECETAS, DESPENSA, FAVORITOS].map(({ href, texto, icono }) => (
          <Link
            key={href}
            href={href}
            aria-current={ruta === href ? "page" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-0.5 border-t-4 pb-1 text-[0.8125rem] leading-tight focus-visible:-outline-offset-4 ${
              estaActiva(href, ruta) ? "border-azul font-bold text-azul" : "border-transparent hover:text-azul"
            }`}
          >
            <Icono nombre={icono} />
            {texto}
          </Link>
        ))}
      </nav>

      {abierto === "menu" && (
        <Dialogo azul titulo="Menú" alCerrar={() => setAbierto(null)}>
          <nav aria-label="Menú">
            <Opciones ruta={ruta} alBuscar={() => setAbierto("buscar")} alElegir={() => setAbierto(null)} />
          </nav>
        </Dialogo>
      )}
      {abierto === "buscar" && <BuscarReceta alCerrar={() => setAbierto(null)} />}
    </>
  );
}

function Nombre({ href, className = "" }: { href: string; className?: string }) {
  return (
    <Link href={href} className={`flex min-h-11 items-center ancha text-[1.75rem] leading-none focus-visible:outline-current ${className}`}>
      yatecomo
    </Link>
  );
}

const oyentes = new Set<() => void>();
const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

/** El estado vive en <html data-menu>, que app/layout.tsx pone antes del primer dibujo. */
function useContraido(): [boolean, () => void] {
  const contraido = useSyncExternalStore(suscribir, () => document.documentElement.dataset.menu === "contraido", () => false);
  function alternar() {
    if (contraido) delete document.documentElement.dataset.menu;
    else document.documentElement.dataset.menu = "contraido";
    try {
      window.localStorage.setItem(CLAVE_MENU, contraido ? "abierto" : "contraido");
    } catch {
      // Sin almacenamiento, el menú vuelve a abrirse en la próxima visita.
    }
    oyentes.forEach((f) => f());
  }
  return [contraido, alternar];
}

function MenuLateral({ ruta, alBuscar }: { ruta: string; alBuscar: () => void }) {
  const [contraido, alternar] = useContraido();
  return (
    <nav
      aria-label="Principal"
      className="no-imprimir fixed inset-y-0 left-0 z-30 hidden w-18 flex-col bg-azul p-3 text-white md:flex ancho:w-62"
    >
      <div className="mb-3 flex items-center justify-center ancho:justify-between">
        <Nombre href="/menu" className="hidden pl-2 ancho:flex" />
        <button
          type="button"
          onClick={alternar}
          aria-expanded={!contraido}
          aria-label={contraido ? "Abrir el menú" : "Contraer el menú"}
          className="hidden size-11 place-items-center rounded-xl hover:bg-azul-oscuro focus-visible:outline-offset-0 focus-visible:outline-white lg:grid"
        >
          <Icono nombre="lateral" />
        </button>
        <Link href="/menu" aria-label="yatecomo, ir a tu semana" className="grid size-11 ancha place-items-center text-3xl focus-visible:outline-offset-0 focus-visible:outline-white lg:hidden">
          y
        </Link>
      </div>
      <Opciones lateral ruta={ruta} alBuscar={alBuscar} />
    </nav>
  );
}

type PropsOpciones = {
  ruta: string;
  /** Dentro del menú lateral los textos se ocultan cuando solo caben los iconos. */
  lateral?: boolean;
  alBuscar: () => void;
  alElegir?: () => void;
};

function Opciones({ ruta, lateral, alBuscar, alElegir }: PropsOpciones) {
  const estado = useEstado();
  const avance = estado ? avanceCompras(estado) : null;
  const texto = lateral ? "sr-only ancho:not-sr-only" : "";
  const soloAncho = lateral ? "hidden ancho:inline" : "";
  const fila = `flex min-h-11 items-center gap-3 rounded-xl px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${lateral ? "justify-center ancho:justify-start" : ""}`;
  return (
    <>
      <div className={lateral ? "-mx-1 grow overflow-y-auto p-1" : ""}>
        <button
          type="button"
          onClick={alBuscar}
          title={lateral ? "Buscar receta" : undefined}
          className={`${fila} w-full bg-azul-oscuro text-azul-claro hover:text-white`}
        >
          <Icono nombre="buscar" className="size-5" />
          <span className={texto}>Buscar receta</span>
          {lateral && <Atajo />}
        </button>
        {GRUPOS.map(({ titulo, secciones }) => (
          <div key={titulo} className="mt-5">
            <h2 className="px-3 text-[0.9375rem] text-azul-claro">
              <span className={lateral ? "sr-only ancho:not-sr-only ancho:mb-1 ancho:block" : "mb-1 block"}>{titulo}</span>
            </h2>
            <ul className="space-y-1">
              {secciones.map(({ href, texto: nombre, icono }) => {
                const activa = estaActiva(href, ruta);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={alElegir}
                      title={lateral ? nombre : undefined}
                      aria-current={ruta === href ? "page" : undefined}
                      className={`${fila} ${activa ? "bg-papel font-bold text-azul" : "hover:bg-azul-oscuro"}`}
                    >
                      <Icono nombre={icono} className="size-5" />
                      <span className={texto}>{nombre}</span>
                      {href === "/lista" && avance && (
                        <>
                          <span aria-hidden className={`ml-auto rounded-full bg-resaltador px-2 font-ticket text-sm font-bold text-tinta tabular-nums ${soloAncho}`}>
                            {avance.listos}/{avance.total}
                          </span>
                          <span className="sr-only">
                            , {avance.listos} de {avance.total} marcados
                          </span>
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-3 border-t border-azul-medio pt-3">
        <Link
          href="/ajustes"
          onClick={alElegir}
          title={lateral ? "Ajustes" : undefined}
          aria-current={ruta === "/ajustes" ? "page" : undefined}
          className={`${fila} py-2 ${ruta === "/ajustes" ? "bg-papel text-azul" : "hover:bg-azul-oscuro"}`}
        >
          <Icono nombre="ajustes" className="size-5" />
          <span className={texto}>
            <span className="block leading-tight font-bold">Ajustes</span>
            {estado && (
              <span className="block text-[0.9375rem] leading-tight">
                {estado.prefs.personas} {estado.prefs.personas === 1 ? "persona" : "personas"}, {dolares(Math.round(estado.prefs.presupuesto * 100))}
              </span>
            )}
          </span>
        </Link>
      </div>
    </>
  );
}

function avanceCompras({ plan, prefs, despensa, comprados }: Estado) {
  return plan && avanceDe(compraDe(plan, prefs, despensa), comprados);
}

const sinSuscripcion = () => () => {};

function Atajo() {
  const mac = useSyncExternalStore(sinSuscripcion, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false);
  return (
    <kbd aria-hidden className="ml-auto hidden font-sans text-sm ancho:inline">
      {mac ? "⌘ K" : "Ctrl K"}
    </kbd>
  );
}
