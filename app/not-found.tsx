import Link from "next/link";

export default function NoEncontrada() {
  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="text-3xl leading-[1.1] font-bold">No encontramos esa página</h1>
      <p className="mt-3">
        Puede que el enlace esté incompleto. Vuelve a{" "}
        <Link href="/menu" className="font-bold text-azul underline underline-offset-4">
          tu menú
        </Link>{" "}
        o empieza en{" "}
        <Link href="/" className="font-bold text-azul underline underline-offset-4">
          Preferencias
        </Link>
        .
      </p>
    </div>
  );
}
