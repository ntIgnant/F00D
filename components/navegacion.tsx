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
    <header className="no-imprimir bg-hoja text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
        <Link href="/" className="font-rotulo text-3xl leading-none text-maiz focus-visible:outline-white">
          F00D
        </Link>
        <nav
          aria-label="Principal"
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-white/20 bg-hoja pb-[env(safe-area-inset-bottom)] sm:static sm:flex sm:gap-2 sm:border-0 sm:pb-0"
        >
          {ENLACES.map(({ href, texto }) => {
            const activo = ruta === href || (href === "/menu" && ruta.startsWith("/receta"));
            return (
              <Link
                key={href}
                href={href}
                aria-current={ruta === href ? "page" : undefined}
                className={`grid min-h-14 place-items-center px-4 text-base focus-visible:-outline-offset-4 focus-visible:outline-white sm:min-h-11 sm:rounded-md ${
                  activo ? "bg-maiz font-bold text-tinta" : "hover:bg-white/10"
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
