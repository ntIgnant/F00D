# Especificaciones del MVP

Última actualización: 2027-01-01. Estado: aprobadas por el dueño y construidas en la rama `mvp`, incluidas las mejoras del 2026-12-31. La sección "Paridad con Pimzi" (2027-01-01) amplía el MVP y prevalece donde contradiga lo anterior.

## Decisiones

- Producto comercial. Durante el desarrollo se usa Vercel Hobby; hay que pasar a Pro antes de abrirlo al público.
- Sin backend, cuentas, pagos ni IA. Supabase entra en la segunda etapa, con las cuentas.
- No se sube código ni se publica la app sin permiso del dueño.

## Alcance

- Almuerzos para 5 o 7 días, para 1 a 6 personas, con sopa opcional.
- 40 recetas (16 sopas y 24 segundos) de Costa, Sierra y Amazonía, escritas por el agente y pendientes de revisión del dueño.
- La región es una preferencia: da prioridad a sus platos, no excluye los demás.
- Alimentos que se evitan: cerdo, res, pollo, pescado, mariscos, lácteos, huevo, maní y gluten. Estos sí excluyen recetas.
- Precios de Tía, siempre con fuente y fecha. "Estimado" queda para el total y el costo por plato; en cada producto va "Precio en tia.com.ec, visto el…".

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

Salen del análisis de Pimzi en [referencias.md](referencias.md). Construidas el 2026-12-31. El dueño aprobó las ideas; los detalles de comportamiento son propuesta del agente.

| # | Mejora | Estado |
|---|---|---|
| 1 | La lista muestra lo que se compra y lo que se usa | Hecha |
| 2 | Explicar por qué la compra cuesta más que la suma de los platos | Hecha |
| 3 | Botón "Ya lo tengo" en cada producto | Hecha |
| 4 | Fijar platos y regenerar el resto | Hecha |
| 5 | Elegir platos que compartan ingredientes | Hecha: la medición mejora en todos los casos |

**2. Explicación con cifras.** En el menú y en la lista, mostrar "Tus platos usan $X. La compra cuesta $Y porque los paquetes vienen completos; te sobran $Z en productos". Los tres valores deben cuadrar: X + Z = Y, con el mismo criterio de básicos.

**3. Ya lo tengo.** Quita el producto del total y lo pasa a una sección aparte, desde donde se puede devolver. Es distinto de la casilla, que marca lo que ya se compró y no cambia el total. Se guarda en el navegador y se borra al armar otro menú; recordarlo entre semanas queda para después.

**4. Fijar.** Cada plato, sopa o segundo, se fija por separado. "Armar otro menú" conserva los fijados en su día y cambia los demás. "Cambiar plato" se desactiva en los fijados, indicando por qué. Si todos están fijados, avisar en vez de regenerar. Si cambian las preferencias y un plato fijado deja de estar permitido, se suelta y se avisa: los alimentos que se evitan siempre mandan.

**5. Menos sobrantes.** Entre menús que entran en el presupuesto y con puntaje parecido, preferir el que deje menos valor sin usar en productos frescos. No debe reducir la variedad ni repetir platos. Medir el valor sobrante promedio antes y después, para 1, 2 y 4 personas, y descartar el cambio si no mejora.

### Medición de sobrantes

Valor promedio de los frescos comprados que ningún plato usa. 40 menús por caso, de 5 días con sopa y básicos en casa.

| Personas (presupuesto) | Región | Antes | Después | Cambio | Proteínas distintas |
|---|---|---|---|---|---|
| 1 ($45) | Todas | $18,39 | $17,62 | −4 % | 2,77 → 2,88 |
| 1 ($45) | Costa | $18,30 | $16,96 | −7 % | 3,33 → 3,52 |
| 2 ($55) | Todas | $13,82 | $12,88 | −7 % | 3,10 → 3,30 |
| 2 ($55) | Costa | $15,98 | $13,82 | −14 % | 4,33 → 4,42 |
| 4 ($65) | Todas | $10,03 | $9,20 | −8 % | 3,05 → 3,27 |
| 4 ($65) | Costa | $11,02 | $9,06 | −18 % | 4,53 → 4,65 |

Ningún menú se salió del presupuesto ni repitió platos. El total casi no cambia y, al elegir región, baja un poco la cantidad de platos de esa región (de 6,6 a 6,2 de 10 en el peor caso).

Para una persona, el sobrante de frescos sigue siendo alto: cerca de 40 % de la compra. Los paquetes de Tía son grandes para hogares pequeños, y el algoritmo solo lo alivia.

### Decisiones tomadas por el agente

- **Sobrantes:** de los 24 menús que ya se calculan, se elige el de menos sobrante entre los que están a 2 puntos del mejor y tienen al menos la misma variedad de proteínas. Se descartó restarlo directamente del puntaje, porque reducía la variedad en algunos casos.
- **Cifras:** los centavos se redondean por producto y por plato. X + Z = Y cuadra siempre; la suma de los tickets de plato puede diferir de X en uno o dos centavos.
- **"Ya lo tengo":** baja también el total del menú, para que las dos pantallas digan lo mismo, y cuenta al cambiar un plato. El costo de cada plato no cambia.
- **"Armar otro menú"** procura no repetir los platos del anterior, y avisa si no encuentra uno distinto que convenga más.
- **Preferencias:** volver a armar la semana desde ahí también conserva los fijados. Se sueltan, con aviso, si contienen algo que se evita, si se quita la sopa o si su día ya no existe.
- **Guardado:** se mantiene la clave `f00d:v1`. Los campos nuevos tienen valor por defecto, así que los menús anteriores se abren.
- **Precio vencido:** a partir del día 31, con la fecha de Ecuador. Con la consulta actual, el aviso aparece el 23 de enero de 2027.

## Paridad con Pimzi

**Pedido del dueño, 2027-01-01:** "todo lo que tiene pimzi lo quiero, y un layout muy parecido". El reparto en fases y los detalles son propuesta del agente.

Se toma la estructura: secciones, orden de la información y funciones. No se toman su nombre, logo, textos, fotos, recetas, código, datos ni su combinación de colores, tipografías y toldo. La identidad sigue siendo ticket de caja.

### Fase A: estructura y funciones, sin cuentas

**Navegación:** cinco secciones, abajo en el celular y arriba en escritorio: Semana (`/menu`), Compras (`/lista`), Recetas (`/recetas`), Despensa (`/despensa`) y Favoritos (`/favoritos`). Ajustes (`/ajustes`) se abre desde la cabecera. Las rutas que ya existen se conservan.

| # | Pantalla | Qué debe tener |
|---|---|---|
| A1 | Inicio (`/`) | Portada con el precio por persona de un plato real y un solo botón. Lleva a un cuestionario corto por pasos: supermercado (solo Tía), presupuesto, personas y días, comida que se evita, tiempo y equipo. Con avance visible, volver atrás y valores por defecto. Quien ya tiene menú entra directo a Semana |
| A2 | Semana | Arriba: presupuesto usado y avance de compras, siempre visibles. Tarjeta por plato: espacio para foto, nombre, tiempo, costo por persona, calorías, y acciones fijar, favorito, cambiar y cocinado. Regenerar todo menos lo fijado |
| A3 | Cambiar plato | Muestra varias alternativas con foto si existe, tiempo, costo por persona y cuánto sube o baja la compra. La persona elige una |
| A4 | Compras | Total contra presupuesto, secciones por pasillo, "compras X, usas Y", casillas, "Ya lo tengo" y básicos aparte. Conserva fuente y fecha por producto |
| A5 | Receta | Tiempo, porciones, costo, ticket, favorito, notas propias y modo cocina: un paso a la vez, letra grande y pantalla encendida si el navegador lo permite |
| A6 | Recetas | Todas las recetas, con buscador y filtros por región, tipo, tiempo, costo e ingrediente principal. Desde ahí se puede poner un plato en un día de la semana |
| A7 | Despensa | Productos que hay en casa, con cantidad. Se recuerdan entre semanas y se descuentan de la compra. "Ya lo tengo" los agrega |
| A8 | Favoritos | Platos guardados. El algoritmo les da algo de prioridad, sin repetirlos cada semana |
| A9 | Ajustes | Todo lo del cuestionario, más ingredientes que no gustan, dieta (sin restricción, vegetariana), tiempo máximo y equipo de cocina (horno, licuadora, olla de presión). Borrar mis datos |

Reglas:

- **Despensa:** descuenta primero lo que hay en casa y luego redondea a paquetes. Lo usado se resta solo al marcar un plato como cocinado, una única vez, y se devuelve al desmarcarlo. Lo que sobra de una compra no se agrega sin que la persona lo confirme.
- **Cifras:** "platos usan X + sobra Z = compra Y" debe seguir cuadrando. Lo que sale de la despensa se muestra en su propia línea.
- **Filtros sin platos suficientes:** decir cuál filtro limita más; nunca ignorar en silencio un alimento que se evita.
- **Sin datos inventados:** no mostrar ahorro contra una "semana promedio", opiniones ni cantidad de usuarios.
- **Fotos:** donde falten, la tarjeta se ve completa solo con texto.

### Fase B: más contenido

| # | Tema | Alcance |
|---|---|---|
| B1 | Recetas | De 40 a 80 o más, ecuatorianas y escritas desde cero, solo con ingredientes que ya tienen precio. Quedan marcadas como no cocinadas |
| B2 | Comidas | Elegir almuerzos, meriendas o ambos, con platos livianos para la merienda |
| B3 | Para llevar | Almuerzo en casa o en el trabajo, con o sin microondas |
| B4 | Macros | Proteína, carbohidratos y grasa por porción, aproximados, con la fuente de los valores anotada en los datos |

### Fase C: necesita decisiones o permisos del dueño

| Tema | Qué falta |
|---|---|
| Otros supermercados | Precios reales de cada uno. Los términos de Supermaxi y Akí prohíben la extracción automatizada sin autorización; de los demás hay que revisar catálogo y términos. No se usan coeficientes sobre los precios de Tía: serían estimaciones y rompen la promesa principal |
| Cuentas y datos en varios dispositivos | Proyecto de Supabase y política de privacidad |
| Pago | Decidir modelo y precio; cuenta en una pasarela que pague en Ecuador. Reemplazaría la decisión de lanzar gratis |
| Fotos | Las 5 primeras, tomadas por el dueño, y el origen de las demás |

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
