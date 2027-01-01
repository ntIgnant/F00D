# Estilo: ticket de caja

Última actualización: 2027-01-01. Dirección **elegida por el dueño**. Los valores concretos (colores, tipografías, medidas y textos) son propuesta del agente. Aplicada en todas las pantallas de la rama `mvp`.

## Idea

La app muestra las cuentas claras: cada plato trae su ticket, con el precio de cada producto, de dónde salió y cuándo se vio. El ticket no es decoración; aparece solo donde hay precios.

**Riesgo a cuidar:** que se sienta fría, como contabilidad. Lo compensan las fotos de comida, el tono cercano y el espacio libre.

## Colores

**Paleta A, azul y amarillo de precio, elegida por el dueño el 2027-01-01.** Toma el lenguaje de un supermercado (color fuerte, fondo claro, precio resaltado) sin copiar a una cadena. Estado: aplicada en la app el 2027-01-01.

| Token | Valor | Uso |
|---|---|---|
| `mostrador` | `#F3F5FA` | Fondo general |
| `papel` | `#FFFFFF` | Tarjetas, tickets y formularios |
| `panel` | `#E3EAFB` | Opción activa del menú y espacio de la foto que falta |
| `tinta` | `#14203A` | Texto principal |
| `tinta-suave` | `#4A5670` | Texto secundario, fuentes y fechas |
| `azul` | `#1B3FA0` | Botón principal, enlaces, selección y foco |
| `azul-oscuro` | `#142F7A` | Botón principal al pasar o presionar |
| `resaltador` | `#FFD02E` | Fondo de la cifra clave de cada pantalla |
| `rojo` | `#B3261E` | Solo presupuesto superado y errores |
| `borde` | `#6F7C96` | Bordes de campos y controles, y líneas punteadas del ticket |
| `corte` | `#D5DCEA` | Bordes de tarjetas y separadores |

- Contraste calculado: los textos superan 4,5:1 sobre `mostrador`, `papel` y `panel`; `borde` supera 3:1. `tinta` sobre `resaltador` da 11:1.
- El amarillo nunca es color de texto ni de botón. No poner `rojo` sobre `resaltador`.
- **`corte` no alcanza en los tickets:** sobre `papel` da 1,4:1 y el punteado casi desaparecía, así que el ticket usa `borde`. Las tarjetas blancas llevan borde `corte`, porque sobre `mostrador` casi no se distinguían.
- `rojo` marca también el aviso de que una receta no va con los ajustes, porque puede tratarse de un alimento que se evita. El aviso de precios viejos y "Borrar mis datos" van en `tinta`; así la portada no junta los tres colores.
- **Distancia con Tía:** su web también usa azul, amarillo y rojo. No juntar los tres en el logo, el icono ni la portada, y no usar logos de supermercados.
- Texto visible en la portada y en Ajustes: "yatecomo es independiente y no está afiliada a ningún supermercado."

Por ahora solo modo claro.

## Más vida, sin fotos (2027-01-01)

Muestra aprobada por el dueño: "me gusta ese estilo, aplícalo". **Estado: aplicado el 2027-01-01.** Prevalece sobre el resto de este documento.

**Color por tipo de plato.** Cada plato tiene un color de fondo y una ilustración según su ingrediente principal:

| Token | Valor | Ingrediente principal |
|---|---|---|
| `durazno` | `#F6B49B` | Fréjol, lenteja, garbanzo, carne de res |
| `celeste` | `#8CCBEF` | Pescado, atún, camarón |
| `hoja` | `#BFE0A0` | Zapallo, verduras, aguacate, verde |
| `naranja` | `#FFC27A` | Pollo, huevo, queso |
| `rosado` | `#F3B6CC` | Cerdo, fideo, fruta |
| `arena` | `#E2D3B5` | Papa, yuca, choclo, mote, quinua, avena, pan |

`tinta` supera 9:1 sobre los seis. Solo se usan en platos, portada y pantallas vacías; nunca en botones ni avisos.

**Ilustraciones**

- 25, propias, en SVG: formas planas, grandes y recortadas por el borde, de 2 a 4 tonos y sin contorno, degradado ni cara. Un solo estilo para todas.
- Muestran el **ingrediente**, no el plato terminado, para no prometer cómo queda.
- Cada receta indica su ingrediente principal en los datos; no se adivina por el nombre. El mismo ingrediente se ve siempre igual.
- Son decorativas para lectores de pantalla y no pasan por detrás del nombre.
- Cuando un plato tenga foto, la foto reemplaza a la ilustración.

**Marca y jerarquía**

- Menú lateral en `azul` sólido con texto blanco; opción activa en `papel` con texto `azul`; buscador en `azul-oscuro`; contador de Compras sobre `resaltador`. El foco del teclado debe verse sobre el azul.
- Nombre de la app y títulos en Archivo ancha y gruesa (ancho 110 a 118, peso 850). Texto normal sin cambios.
- Tarjeta de presupuesto en `azul`, más ancha que la de compras, con el total sobre `resaltador`.
- Tarjeta de plato: etiqueta del día en `tinta` sobre el color, nombre grande, y debajo el precio por persona en Space Mono de unos 25 px junto a las cuatro acciones. Después, tiempo, kcal y proteína. Las macros completas van en la receta.
- Tarjetas blancas sin borde sobre el fondo gris, con esquinas de 20 px. Botones y campos con 12 px. Los tickets siguen con esquinas rectas.
- Campos y casillas conservan su borde visible.

**Portada:** reemplazada el 2027-01-01 por la [landing](especificaciones.md#landing-2027-01-01), con fondo `azul-oscuro`, un teléfono con la app e platos recortados e ilustraciones grandes cortados por los bordes. Solo ahí hay un degradado (la luz detrás del teléfono) y sombras amplias. Solo ahí el botón principal es amarillo (`resaltador` con texto en `tinta`), porque el azul de los botones no se ve sobre azul. En el resto de la app sigue siendo azul, y el amarillo queda para los precios.

**Movimiento:** breve, de 150 a 300 ms, y solo como respuesta a una acción: marcar un producto, guardar un favorito, cambiar un plato y completar la lista. Se desactiva con `prefers-reduced-motion`.

**Decisiones al aplicarlo**

- Son 25 ilustraciones y no 15, para que ningún plato muestre un ingrediente que no lleva. Están en `components/ilustracion.tsx`; qué ingrediente usa cada una y su color, en `lib/dibujos.ts`.
- La guatita usa la papa, porque no hay ilustración de mondongo.
- El nombre va siempre debajo de la ilustración, en su propio espacio. Solo la etiqueta puede quedar encima del dibujo.
- El cuestionario usa fondo `hoja`, con una ilustración por paso.
- "Cambiar plato", "Buscar receta" y las semanas pasadas usan miniaturas con el mismo color e ilustración.
- Sobre `azul`, `rojo` no se lee: si falta presupuesto, "Te faltan" va en `rojo` sobre una etiqueta blanca.
- Se agregaron `azul-medio` (`#3E60BE`), para la parte vacía de la barra, y `azul-claro` (`#D3DEFF`), para texto secundario sobre azul.
- El movimiento está en `lib/movimiento.ts`.

## Tipografía

| Uso | Fuente | Detalle |
|---|---|---|
| Títulos | Archivo ancha 850 | 28 a 36 px en celular, interlineado 1,1 |
| Texto y botones | Archivo 400 y 700 | 16 a 18 px, interlineado 1,5 |
| Tickets y precios | Space Mono 400 y 700 | 14 a 16 px, 13 px como mínimo |

- Space Mono solo dentro de tickets y en precios. Nunca en pasos de receta ni párrafos.
- Los nombres van en mayúsculas y minúsculas normales, no todo en mayúsculas como un recibo real.

## Formas

- Esquinas: 20 px en tarjetas, 12 px en botones y campos, 0 en tickets.
- Sin sombras ni degradados. El ticket se separa por el blanco sobre el gris.
- Ticket: borde superior e inferior punteado de 2 px en `corte`, y línea sólida antes del total.
- Sin rotaciones, papel arrugado, manchas ni códigos de barras falsos.
- Un solo botón azul sólido por pantalla; los demás, con borde.
- Área táctil mínima de 44 px.

## El ticket

```
Seco de pollo · 4 personas
--------------------------------
Pollo         1 kg          4,27
Arroz         400 g         0,56
Naranjilla    2 uni         0,50
Aguacate      250 g         0,50
5 más                       1,28
--------------------------------
Por persona, estimado      $1,78
Sin básicos: aceite, sal y especias
Precios de tia.com.ec, 23 dic 2026
```

- Tres columnas: producto, cantidad y precio alineado a la derecha.
- El símbolo `$` va solo en el total. Decimales con coma.
- "5 más" se abre para ver el resto.
- Siempre cierra con fuente y fecha.
- Si algo no se cobra, se dice. Nunca ocultar una exclusión.

**Dos tickets distintos, que no se deben confundir:**

| Ticket | Muestra | Dónde |
|---|---|---|
| De plato | La parte proporcional que usa la receta | Menú y receta |
| De compra | Paquetes completos, con marca, presentación y enlace | Lista de compras |

La suma de los platos es menor que el total de la compra. La lista debe explicarlo: "Compras paquetes completos; lo que sobra te queda para otra semana".

## Pantallas

| Pantalla | Aplicación |
|---|---|
| Preferencias | Título, un ticket de ejemplo real y el formulario sobre `papel` |
| Menú | Foto, nombre, tiempo y precio por persona en cada plato. Arriba, total de la compra contra el presupuesto |
| Receta | Foto, ticket de plato y pasos en Archivo |
| Lista | Un ticket largo por secciones, con casillas. Lo marcado se tacha y baja de contraste sin dejar de leerse |

**Movimiento:** al armar el menú, las líneas del ticket pueden aparecer una por una, en menos de 600 ms en total. Desactivarlo con `prefers-reduced-motion`.

### Estructura parecida a Pimzi (2027-01-01)

Pedido del dueño. Detalle por pantalla en [especificaciones.md](especificaciones.md#paridad-con-pimzi). Se adopta la estructura, con nuestros colores, tipografías y ticket:

- **Menú a la izquierda en escritorio**; en el celular, barra inferior de cinco secciones. Distribución completa en [Layout como Pimzi](especificaciones.md#layout-como-pimzi-2027-01-01). Es lo vigente si algo de este documento lo contradice.
- Botones de acción redondos de 44 px con icono y nombre accesible.
- Sin foto, el panel de color con ilustración lleva el nombre en grande. El nombre no se repite debajo.
- Presupuesto y lista de compras en dos tarjetas sobre los platos, en lugar de la barra fija.
- El ticket se conserva en receta, total de compras y resumen de la semana.
- No usar verde con coral, fondo crema, toldo a rayas, Baloo ni letra manuscrita.

**Aplicado el 2027-01-01.** Detalles:

- Iconos propios de trazo, en `components/icono.tsx`, siempre con texto o nombre accesible.
- La cifra resaltada en Semana y Compras es el total de la compra; en Receta, el costo por persona.
- Las ventanas (cambiar plato, elegir día, otra semana) suben desde abajo en el celular y van centradas en escritorio. El modo cocina ocupa toda la pantalla.
- La portada y el cuestionario no muestran las secciones.
- `panel` también es el fondo del botón redondo activo y de la parte vacía del anillo y las barras.
- En una tarjeta de plato, los botones son solo icono; el nombre va como etiqueta accesible y al pasar el cursor.

## Fotos

- Comida servida en casa, luz natural, tomada desde arriba o a 45°. La foto es lo que da color a la pantalla.
- En esta versión se generan con IA, con las reglas de [imagenes.md](imagenes.md).
- El plato debe ser el de la receta. No usar fotos de otras apps, supermercados o blogs sin licencia.
- Mientras no haya foto, mostrar la ilustración del ingrediente principal. No usar fotos genéricas.

## Tono

Directo, cercano y de tú, como alguien que sabe comprar. Palabras de aquí: verde, maduro, fréjol, choclo, funda.

| Lugar | Texto |
|---|---|
| Portada | Tu almuerzo, con el precio de cada cosa. |
| Apoyo | Arma los almuerzos de tu semana y mira cuánto cuestan antes de salir a comprar. |
| Botón principal | Armar mi semana |
| Precio de producto | Precio en tia.com.ec, visto el 23 dic 2026 |
| Presupuesto superado | Te faltan $3,20. Este es el menú más barato que encontramos. |
| Precio vencido | Este precio tiene más de 30 días. Puede haber cambiado. |

No escribir "precio exacto", "en tiempo real" ni "el más barato". Tampoco cifras de ahorro sin datos que las respalden.

## Qué cambió en la app

Aplicado el 2026-12-31. Antes el código usaba una estética de carteles de mercado en verde y amarillo.

| Actual | Nuevo |
|---|---|
| `--color-fondo` | `mostrador` |
| `--color-tinta` | `tinta` |
| `--color-hoja` | `azul` en acciones, `tinta` en títulos |
| `--color-maiz` | `resaltador`, con uso mínimo |
| `--color-cebolla` (foco) | `azul` |
| `--color-brote` | `papel` o `corte`, según el caso |
| Lilita One | Archivo |
| Atkinson Hyperlegible Next | Archivo |
| `components/cartel.tsx`, utilidades `cartel` y `clavado` | Componente de ticket; eliminar los carteles y su animación |

Actualizar también `app/icon.svg` con los colores nuevos.

## Decisiones al aplicarlo

- **Menú:** arriba va un ticket con lo usado, lo que sobra, el total y el presupuesto. El ticket de cada plato se abre con "Ver ticket", para no llenar la pantalla.
- **Receta:** el ticket sirve también de lista de ingredientes. Muestra todas las líneas en medidas de cocina, y los básicos dicen "en casa".
- **"Todo el plato":** se agregó esa línea antes de "Por persona", porque las líneas suman el costo para todos.
- **Opciones elegidas:** borde azul grueso y negrita, sin relleno, para dejar un solo bloque azul por pantalla.
- **Frases dentro de un ticket:** van en Archivo cuando son explicaciones o enlaces.
- **Fotos:** campo opcional `foto` en `data/recetas.json` y archivo en `public/platos/`. Se eliminaron los dibujos.

## Por decidir

- Nombre definitivo y logo. Por ahora se usa **yatecomo**, en minúsculas, en lugar de "F00D".
- Quién toma las fotos de los 5 primeros platos (lista en [contexto.md](contexto.md)). El resto lleva la ilustración de su ingrediente.
