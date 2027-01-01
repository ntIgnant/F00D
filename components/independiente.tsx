export function Independiente({ className = "", claro }: { className?: string; /** Sobre azul. */ claro?: boolean }) {
  return <p className={`text-base ${claro ? "text-azul-claro" : "text-tinta-suave"} ${className}`}>yatecomo es independiente y no está afiliada a ningún supermercado.</p>;
}
