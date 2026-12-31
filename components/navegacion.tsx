"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icono, type NombreIcono } from "@/components/icono";

const SECCIONES: { href: string; texto: string; icono: NombreIcono }[] = [
  { href: "/menu", texto: "Semana", icono: "semana" },
  { href: "/lista", texto: "Compras", icono: "compras" },
  { href: "/recetas", texto: "Recetas", icono: "recetas" },
  { href: "/despensa", texto: "Despensa", icono: "despensa" },
  { href: "/favoritos", texto: "Favoritos", icono: "favorito" },
];

export function Navegacion() {
  const ruta = usePathname();
  // En la portada y el cuestionario todavía no hay a dónde navegar.
  const conSecciones = ruta !== "/" && ruta !== "/empezar";
  return (
    <header className="no-imprimir sticky top-0 z-30 border-b border-corte bg-papel">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5">
        <Link href={conSecciones ? "/menu" : "/"} className="flex min-h-11 items-center text-2xl leading-none font-bold tracking-tight">
          yatecomo
        </Link>
        {conSecciones && (
          <>
            <nav
              aria-label="Principal"
              className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-corte bg-papel pb-[env(safe-area-inset-bottom)] md:static md:ml-auto md:flex md:self-stretch md:border-0 md:pb-0"
            >
              {SECCIONES.map(({ href, texto, icono }) => {
                const activo = ruta === href || (href === "/recetas" && ruta.startsWith("/receta/"));
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={ruta === href ? "page" : undefined}
                    className={`flex min-h-16 flex-col items-center justify-center gap-0.5 border-t-4 pb-1 text-[0.8125rem] leading-tight focus-visible:-outline-offset-4 md:min-h-0 md:flex-row md:gap-2 md:border-t-0 md:border-b-4 md:px-3 md:pt-1 md:pb-0 md:text-base ${
                      activo ? "border-azul font-bold text-azul" : "border-transparent hover:text-azul"
                    }`}
                  >
                    <Icono nombre={icono} className="size-6 md:size-5" />
                    {texto}
                  </Link>
                );
              })}
            </nav>
            <Link
              href="/ajustes"
              aria-current={ruta === "/ajustes" ? "page" : undefined}
              className={`-mr-2 flex min-h-11 items-center gap-2 px-2 text-base hover:text-azul ${ruta === "/ajustes" ? "font-bold text-azul" : ""}`}
            >
              <Icono nombre="ajustes" className="size-5" />
              Ajustes
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
