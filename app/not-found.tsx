import Link from "next/link";

export default function NoEncontrada() {
  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="text-3xl leading-[1.1] font-bold">No encontramos esa página</h1>
      <p className="mt-3">
        Puede que el enlace esté incompleto. Vuelve a{" "}
        <Link href="/menu" className="font-bold text-azul underline underline-offset-4">
          tu semana
        </Link>{" "}
        o mira todas las{" "}
        <Link href="/recetas" className="font-bold text-azul underline underline-offset-4">
          recetas
        </Link>
        .
      </p>
    </div>
  );
}
