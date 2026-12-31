"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/", texto: "Preferencias" },
  { href: "/menu", texto: "Menú" },
  { href: "/lista", texto: "Lista" },
];

export function Navegacion() {
  const ruta = usePathname();
  return (
    <header className="no-imprimir border-b border-corte bg-papel">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 sm:min-h-16">
        <Link href="/" className="flex min-h-13 items-center text-2xl leading-none font-bold tracking-tight">
          yatecomo
        </Link>
        <nav
          aria-label="Principal"
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-corte bg-papel pb-[env(safe-area-inset-bottom)] sm:static sm:flex sm:self-stretch sm:border-0 sm:pb-0"
        >
          {ENLACES.map(({ href, texto }) => {
            const activo = ruta === href || (href === "/menu" && ruta.startsWith("/receta"));
            return (
              <Link
                key={href}
                href={href}
                aria-current={ruta === href ? "page" : undefined}
                className={`grid min-h-14 place-items-center border-t-4 px-4 text-base focus-visible:-outline-offset-4 sm:border-t-0 sm:border-b-4 sm:pt-1 ${
                  activo ? "border-azul font-bold text-azul" : "border-transparent hover:text-azul"
                }`}
              >
                {texto}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
