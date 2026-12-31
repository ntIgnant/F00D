# Especificaciones del MVP

Última actualización: 2026-12-31. Estado: aprobadas por el dueño y construidas en la rama `mvp`, salvo las mejoras del 2026-12-31.

## Decisiones

- Producto comercial. Durante el desarrollo se usa Vercel Hobby; hay que pasar a Pro antes de abrirlo al público.
- Sin backend, cuentas, pagos ni IA. Supabase entra en la segunda etapa, con las cuentas.
- No se sube código ni se publica la app sin permiso del dueño.

## Alcance

- Almuerzos para 5 o 7 días, para 1 a 6 personas, con sopa opcional.
- 40 recetas (16 sopas y 24 segundos) de Costa, Sierra y Amazonía, escritas por el agente y pendientes de revisión del dueño.
- La región es una preferencia: da prioridad a sus platos, no excluye los demás.
- Alimentos que se evitan: cerdo, res, pollo, pescado, mariscos, lácteos, huevo, maní y gluten. Estos sí excluyen recetas.
- Precios de Tía, siempre con "estimado" y su fecha.

## Pantallas

| Ruta | Contenido |
|---|---|
| `/` | Preferencias y botón para armar el menú |
| `/menu` | Platos por día, costo por plato, total y cambio de plato |
| `/receta/[id]` | Ingredientes según las personas, pasos, tiempo y calorías |
| `/lista` | Compras por sección, casillas y total por paquetes |

## Reglas de cálculo

1. Las cantidades de cada receta son para 4 porciones y se multiplican por personas / 4.
2. El total suma los ingredientes de toda la semana y redondea hacia arriba a paquetes completos.
3. El costo por plato es la parte proporcional de lo que usa. Por eso la suma de platos es menor que el total de la compra.
4. "Básicos en casa" (aceite, sal, azúcar, especias y similares) no se cobra si la persona indica que ya los tiene; la lista los muestra aparte.
5. Los frescos llevan subtotal propio, porque mucha gente los compra en el mercado.
6. Un plato no se repite en la semana, salvo que las restricciones no dejen suficientes; en ese caso se avisa.
7. Si ningún menú encontrado entra en el presupuesto, se muestra el más barato encontrado y cuánto falta.
8. Las calorías se calculan con valores aproximados por ingrediente.

## Mejoras aprobadas el 2026-12-31

Salen del análisis de Pimzi en [referencias.md](referencias.md). Estado según el código de la rama `mvp` en `cca0652`. El dueño aprobó las ideas; los detalles de comportamiento son propuesta del agente.

| # | Mejora | Estado |
|---|---|---|
| 1 | La lista muestra lo que se compra y lo que se usa | Hecha. Conservarla al aplicar el estilo nuevo |
| 2 | Explicar por qué la compra cuesta más que la suma de los platos | A medias: hay una frase en el menú, sin cifras, y nada en la lista |
| 3 | Botón "Ya lo tengo" en cada producto | Falta |
| 4 | Fijar platos y regenerar el resto | Falta |
| 5 | Elegir platos que compartan ingredientes | A medias: el total por paquetes ya lo favorece, pero no se mide lo que sobra |

**2. Explicación con cifras.** En el menú y en la lista, mostrar "Tus platos usan $X. La compra cuesta $Y porque los paquetes vienen completos; te sobran $Z en productos". Los tres valores deben cuadrar: X + Z = Y, con el mismo criterio de básicos.

**3. Ya lo tengo.** Quita el producto del total y lo pasa a una sección aparte, desde donde se puede devolver. Es distinto de la casilla, que marca lo que ya se compró y no cambia el total. Se guarda en el navegador y se borra al armar otro menú; recordarlo entre semanas queda para después.

**4. Fijar.** Cada plato, sopa o segundo, se fija por separado. "Armar otro menú" conserva los fijados en su día y cambia los demás. "Cambiar plato" se desactiva en los fijados, indicando por qué. Si todos están fijados, avisar en vez de regenerar. Si cambian las preferencias y un plato fijado deja de estar permitido, se suelta y se avisa: los alimentos que se evitan siempre mandan.

**5. Menos sobrantes.** Entre menús que entran en el presupuesto y con puntaje parecido, preferir el que deje menos valor sin usar en productos frescos. No debe reducir la variedad ni repetir platos. Medir el valor sobrante promedio antes y después, para 1, 2 y 4 personas, y descartar el cambio si no mejora.

**Orden sugerido:** 2, 3, 4 y 5. Las reglas nuevas necesitan pruebas, y los menús ya guardados en el navegador deben seguir abriendo.

## Datos

- `data/ingredientes.json`, `data/precios-tia.json` y `data/recetas.json`, validados con Zod en las pruebas.
- Las recetas solo usan ingredientes con precio, cantidad y existencias en la última consulta.
- El guardado pasa por `lib/almacen.ts`, para poder cambiar `localStorage` por Supabase sin tocar las pantallas.

## Pendiente antes de lanzar

- Revisión de las 40 recetas por el dueño: cantidades, pasos y autenticidad. No se han cocinado.
- Autorización de Tía o consulta legal sobre el uso de sus precios y su nombre.
- Repetir la consulta de precios en enero de 2027, por posibles ofertas navideñas, y definir cada cuánto se actualizan.
- Plátano maduro no aparece en Tía; camote y albahaca no tienen una presentación confirmada.
- Vercel Pro y dominio.
