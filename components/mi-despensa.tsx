"use client";

import { type FormEvent, useState } from "react";
import { Aviso } from "@/components/aviso";
import { Vacio } from "@/components/panel-color";
import { BOTON, BOTON_PRINCIPAL, CAMPO, Cargando } from "@/components/sin-menu";
import { PANTALLA, REJILLA } from "@/components/tarjeta-plato";
import { type Estado, guardar, useEstado } from "@/lib/almacen";
import { type Ingrediente, SECCIONES, ingrediente, ingredientes, precio } from "@/lib/datos";
import { sinTildes } from "@/lib/filtros";
import { NOMBRE_SECCION, cantidad } from "@/lib/formato";
import { compraDe } from "@/lib/menu";
import { redondear, sumarADespensa } from "@/lib/semana";

const UNIDAD: Record<Ingrediente["unidadBase"], string> = { g: "gramos", ml: "mililitros", unidad: "unidades", atado: "atados" };

const CATALOGO = SECCIONES.map((seccion) => ({
  seccion,
  productos: ingredientes
    .filter((i) => i.seccion === seccion)
    .sort((a, b) => sinTildes(a.nombre).localeCompare(sinTildes(b.nombre))),
}));

const MAXIMO = 50_000;

/** Cantidad escrita a mano, o null si no es un número útil. */
function leerCantidad(texto: string): number | null {
  const n = Number(texto.trim().replace(",", "."));
  return texto.trim() && n > 0 && n <= MAXIMO ? n : null;
}

const escribir = (n: number) => String(redondear(n)).replace(".", ",");

export function MiDespensa() {
  const estado = useEstado();
  return estado ? <Contenido estado={estado} /> : <Cargando />;
}

function Contenido({ estado: { despensa, plan, prefs } }: { estado: Estado }) {
  const [aviso, setAviso] = useState("");
  const compra = plan && compraDe(plan, prefs, despensa);
  const usos = new Map(
    compra ? [...compra.secciones.flatMap((s) => s.lineas), ...compra.yaTengo].map((l) => [l.ingrediente.id, l.necesario]) : [],
  );
  const secciones = CATALOGO.map(({ seccion, productos }) => ({ seccion, productos: productos.filter((i) => despensa[i.id]) })).filter(
    (s) => s.productos.length > 0,
  );

  return (
    <div className={PANTALLA}>
      <h1 className="ancha text-[2rem] leading-none sm:text-[2.75rem]">Despensa</h1>
      <p className="mt-2 max-w-[60ch]">
        Lo que ya tienes en casa. Lo descontamos de tus compras y lo restamos cuando marcas un plato como cocinado.
      </p>
      <Agregar
        alAgregar={(id, n) => {
          guardar({ despensa: sumarADespensa(despensa, { [id]: n }) });
          const { nombre, unidadBase } = ingrediente(id);
          setAviso(`${nombre}: agregamos ${cantidad(n, unidadBase)}.`);
        }}
      />
      {secciones.length === 0 && (
        <Vacio dibujo="papa">
          <p>Tu despensa está vacía. Agrega lo que tengas en casa y no lo sumaremos a tus compras.</p>
        </Vacio>
      )}
      {secciones.map(({ seccion, productos }) => (
        <section key={seccion} aria-labelledby={`d-${seccion}`} className="mt-8">
          <h2 id={`d-${seccion}`} className="text-2xl leading-tight ancha">
            {NOMBRE_SECCION[seccion]}
          </h2>
          <ul className={`${REJILLA} mt-3`}>
            {productos.map((i) => (
              <Producto
                key={i.id}
                i={i}
                n={despensa[i.id]!}
                uso={usos.get(i.id)}
                alCambiar={(n) => guardar({ despensa: { ...despensa, [i.id]: n } })}
                alQuitar={() => {
                  const { [i.id]: _, ...resto } = despensa;
                  guardar({ despensa: resto });
                  setAviso(`${i.nombre}: ya no está en tu despensa.`);
                }}
              />
            ))}
          </ul>
        </section>
      ))}
      <Aviso texto={aviso} alCerrar={() => setAviso("")} />
    </div>
  );
}

function Agregar({ alAgregar }: { alAgregar: (id: string, n: number) => void }) {
  const [id, setId] = useState("");
  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const elegido = id ? ingrediente(id) : null;

  function enviar(e: FormEvent) {
    e.preventDefault();
    const n = leerCantidad(texto);
    if (!id || n === null) {
      setError(id ? "Escribe una cantidad mayor que cero." : "Elige un producto.");
      return;
    }
    alAgregar(id, n);
    setId("");
    setTexto("");
    setError("");
  }

  return (
    <form onSubmit={enviar} noValidate className="mt-5 max-w-3xl rounded-[20px] bg-papel p-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_11rem]">
        <label className="block">
          <span className="font-bold">Producto</span>
          <select
            value={id}
            aria-describedby={error ? "error" : undefined}
            onChange={(e) => {
              setId(e.target.value);
              setTexto(escribir(paqueteDe(e.target.value)));
              setError("");
            }}
            className={`${CAMPO} mt-1`}
          >
            <option value="" disabled>
              Elige un producto
            </option>
            {CATALOGO.map(({ seccion, productos }) => (
              <optgroup key={seccion} label={NOMBRE_SECCION[seccion]}>
                {productos.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.nombre}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-bold">Cantidad{elegido && `, en ${UNIDAD[elegido.unidadBase]}`}</span>
          <input
            inputMode="decimal"
            autoComplete="off"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            aria-describedby={error ? "error" : undefined}
            className={`${CAMPO} mt-1`}
          />
        </label>
      </div>
      {error && (
        <p id="error" role="alert" className="mt-3 font-bold text-rojo">
          {error}
        </p>
      )}
      <button type="submit" className={`${BOTON_PRINCIPAL} mt-4 w-full sm:w-auto`}>
        Agregar a mi despensa
      </button>
    </form>
  );
}

/** Lo que trae un paquete de Tía: buen punto de partida para la cantidad. */
function paqueteDe(id: string): number {
  try {
    return precio(id).cantidad;
  } catch {
    return ["g", "ml"].includes(ingrediente(id).unidadBase) ? 500 : 1;
  }
}

type PropsProducto = { i: Ingrediente; n: number; uso?: number; alCambiar: (n: number) => void; alQuitar: () => void };

function Producto({ i, n, uso, alCambiar, alQuitar }: PropsProducto) {
  const [borrador, setBorrador] = useState<string | null>(null);
  function confirmar() {
    const nuevo = borrador === null ? null : leerCantidad(borrador);
    // Una cantidad vacía o inválida no borra el producto: para eso está "Quitar".
    if (nuevo !== null && borrador !== escribir(n)) alCambiar(nuevo);
    setBorrador(null);
  }
  return (
    <li className="flex flex-col justify-between gap-3 rounded-[20px] bg-papel p-4">
      <div>
        <p className="font-bold">{i.nombre}</p>
        {uso !== undefined && <p className="text-base text-tinta-suave">Tu semana usa {cantidad(uso, i.unidadBase)}</p>}
      </div>
      <div className="flex items-center gap-2">
        <input
          inputMode="decimal"
          autoComplete="off"
          aria-label={`Cantidad de ${i.nombre}, en ${UNIDAD[i.unidadBase]}`}
          value={borrador ?? escribir(n)}
          onChange={(e) => setBorrador(e.target.value)}
          onBlur={confirmar}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className={`${CAMPO} max-w-24 text-right font-ticket`}
        />
        <span aria-hidden className="grow text-base">
          {i.unidadBase === "unidad" ? "uni." : i.unidadBase === "atado" ? "atado" : i.unidadBase}
        </span>
        <button type="button" onClick={alQuitar} aria-label={`Quitar ${i.nombre}`} className={BOTON}>
          Quitar
        </button>
      </div>
    </li>
  );
}
