import Link from "next/link";

export const CLASE_BOTON =
  "inline-flex min-h-13 items-center justify-center rounded-lg bg-cebolla px-6 text-lg font-bold text-white hover:bg-[#820d42] active:translate-y-px";

export function SinMenu({ texto }: { texto: string }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-rotulo text-4xl">Todavía no hay menú</h1>
      <p className="mt-3 mb-6">{texto}</p>
      <Link href="/" className={CLASE_BOTON}>
        Elegir preferencias
      </Link>
    </div>
  );
}

export function Cargando() {
  return (
    <p role="status" className="mx-auto max-w-5xl px-5 py-16">
      Cargando…
    </p>
  );
}
