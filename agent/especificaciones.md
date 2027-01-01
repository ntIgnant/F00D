# Especificaciones del MVP

Última actualización: 2027-01-01. Estado: aprobadas por el dueño y construidas en la rama `mvp`, incluidas las mejoras del 2026-12-31. La sección "Paridad con Pimzi" (2027-01-01) amplía el MVP y prevalece donde contradiga lo anterior; sus fases A y B están construidas en local.

## Decisiones

- Producto comercial. Durante el desarrollo se usa Vercel Hobby; hay que pasar a Pro antes de abrirlo al público.
- Sin backend, cuentas, pagos ni IA. Supabase entra en la segunda etapa, con las cuentas.
- No se sube código ni se publica la app sin permiso del dueño.

## Alcance

- Almuerzos, meriendas o ambos, para 5 o 7 días y de 1 a 6 personas, con sopa opcional en el almuerzo.
- 89 recetas (25 sopas, 44 segundos y 20 meriendas) de Costa, Sierra y Amazonía, escritas por el agente y pendientes de revisión del dueño.
- La región es una preferencia: da prioridad a sus platos, no excluye los demás.
- Alimentos que se evitan: cerdo, res, pollo, pescado, mariscos, lácteos, huevo, maní y gluten. Estos sí excluyen recetas.
- Precios de Tía, siempre con fuente y fecha. "Estimado" queda para el total y el costo por plato; en cada producto va "Precio en tia.com.ec, visto el…".

## Pantallas

| Ruta | Contenido |
|---|---|
| `/` | [Landing](#landing-2027-01-01). Con menú guardado, pasa a `/menu` |
| `/empezar` | Cuestionario de cinco pasos |
| `/menu` | Semana: tarjetas de presupuesto y compras, rejilla de platos, cambio de plato, otro menú y otra semana |
| `/proxima` | Armar y editar el menú de la semana siguiente |
| `/proxima/compras` | Compras de la próxima semana, con sus propias casillas |
| `/pasadas` | Las últimas 8 semanas, con platos, total y botón para repetir |
| `/lista` | Compras por sección, casillas, "Ya lo tengo" y total por paquetes |
| `/recetas` | Todas las recetas, con buscador y filtros; poner un plato en un día |
| `/receta/[id]` | Ticket según las personas, pasos, modo cocina, macros, para llevar y notas |
| `/despensa` | Productos que hay en casa, con cantidad editable |
| `/favoritos` | Platos guardados |
| `/ajustes` | Todas las preferencias y borrar mis datos |

## Reglas de cálculo

1. Las cantidades de cada receta son para 4 porciones y se multiplican por personas / 4.
2. El total suma los ingredientes de toda la semana y redondea hacia arriba a paquetes completos.
3. El costo por plato es la parte proporcional de lo que usa. Por eso la suma de platos es menor que el total de la compra.
4. "Básicos en casa" (aceite, sal, azúcar, especias y similares) no se cobra si la persona indica que ya los tiene; la lista los muestra aparte.
5. Los frescos llevan subtotal propio, porque mucha gente los compra en el mercado.
6. Un plato no se repite en la semana, salvo que las restricciones no dejen suficientes; en ese caso se avisa.
7. Si ningún menú encontrado entra en el presupuesto, se muestra el más barato encontrado y cuánto falta.
8. Las calorías y los macros suman los ingredientes crudos con valores del USDA; ver "Decisiones al construir A y B".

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

**3. Ya lo tengo.** Quita el producto del total y lo pasa a una sección aparte, desde donde se puede devolver. Es distinto de la casilla, que marca lo que ya se compró y no cambia el total. Se guarda en el navegador. Desde el 2027-01-01 agrega el producto a la despensa y se recuerda entre semanas.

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
- **"Ya lo tengo"** (ampliado por la despensa): baja también el total del menú, para que las dos pantallas digan lo mismo, y cuenta al cambiar un plato. El costo de cada plato no cambia.
- **"Armar otro menú"** procura no repetir los platos del anterior, y avisa si no encuentra uno distinto que convenga más.
- **Preferencias:** volver a armar la semana desde ahí también conserva los fijados. Se sueltan, con aviso, si contienen algo que se evita, si se quita la sopa o si su día ya no existe.
- **Guardado:** se mantiene la clave `f00d:v1`. Los campos nuevos tienen valor por defecto, así que los menús anteriores se abren.
- **Precio vencido:** a partir del día 31, con la fecha de Ecuador. Con la consulta actual, el aviso aparece el 23 de enero de 2027.

## Paridad con Pimzi

**Pedido del dueño, 2027-01-01:** "todo lo que tiene pimzi lo quiero, y un layout muy parecido". El reparto en fases y los detalles son propuesta del agente.

Se toma la estructura: secciones, orden de la información y funciones. No se toman su nombre, logo, textos, fotos, recetas, código, datos ni su combinación de colores, tipografías y toldo. La identidad sigue siendo ticket de caja.

### Layout como Pimzi (2027-01-01)

Pedido del dueño: "el mismo layout de Pimzi, las opciones a la izquierda, no arriba; lo más parecido posible". **Estado: construido y probado en local el 2027-01-01**, a 390, 820 y 1280 px. Prevalece sobre lo que digan A2 y A4 de la distribución en pantalla. Medidas tomadas de capturas de Pimzi a 1280 px.

**Menú lateral (desde 1024 px)**

- Fijo a la izquierda, alto completo, unos 248 px, separado por una línea. El contenido ocupa el resto; no queda navegación arriba.
- De arriba abajo:
  1. Nombre "yatecomo" y botón para contraer el menú a solo iconos. Se recuerda si quedó contraído.
  2. Buscador de recetas, con atajo Ctrl/⌘ K.
  3. Grupo **Mi semana**: Semana, Próxima semana, Compras (con contador "0/24") y Semanas pasadas.
  4. Grupo **Mi cocina**: Recetas, Despensa y Favoritos.
  5. Al pie, tras una línea: Ajustes, en una tarjeta con las personas y el presupuesto.
- Cada opción lleva icono y texto. La activa va en una tarjeta de `papel` con borde.
- Entre 768 y 1023 px, el menú aparece contraído a iconos con nombre accesible.
- En el celular: cabecera con el nombre y un botón de menú que abre estas mismas opciones, más la barra inferior de cinco secciones.
- La portada y el cuestionario siguen sin menú.

**Semana**

- Encabezado en una línea: supermercado, "5 almuerzos en Tía", "Esta semana, para 4 personas" y flechas de semana anterior y siguiente a la derecha.
- Debajo, dos tarjetas en la misma rejilla de los platos: **Presupuesto** (anillo de avance, total y "de $65") y **Lista de compras** ("0/24 marcados", barra y flecha que lleva a Compras). Reemplazan a la barra fija.
- Platos en rejilla: 3 columnas en escritorio, 2 en tableta, 1 en celular.
- Cada plato, en este orden: foto grande; fila con la etiqueta ("Almuerzo 1") a la izquierda y los botones redondos fijar, favorito, cambiar y cocinado a la derecha; nombre; tiempo y costo por persona; kcal y proteína. **Cambio del 2027-01-01:** el orden visual y los datos de la tarjeta siguen [Más vida, sin fotos](estilo.md#más-vida-sin-fotos-2027-01-01); las cuatro macros se ven en la receta.
- Si un almuerzo tiene sopa y segundo, son dos tarjetas seguidas con etiquetas "Lunes, sopa" y "Lunes, segundo".
- El ticket de la semana y la explicación del total van debajo de los platos. El ticket de cada plato se ve en su receta.

**Compras**

- Columna centrada de unos 620 px: título, cantidad de productos y personas; tarjeta del total con barra y lo que queda del presupuesto; secciones por pasillo.
- Cada producto es una tarjeta: casilla, nombre, "compras X, usas Y", precio y botón "Ya lo tengo". Se conservan fuente y fecha.
- Sin tarjeta de ahorro: no tenemos datos que la respalden.

**Recetas, Favoritos y Despensa:** misma rejilla y mismas tarjetas dentro del nuevo marco.

**Funciones nuevas que pide este layout**

- **Próxima semana:** armar y guardar el menú siguiente sin perder el actual. Al llegar el lunes pasa a ser el actual.
- **Semanas pasadas:** las últimas 8, con platos, total y botón para repetirla. Se guardan en el navegador.
- Los datos ya guardados de quien usa la app se conservan al migrar.

**No se incluyen** por ahora "¿Tienes una idea?", instalar la app ni el plan de pago.

### Decisiones al construir el layout

Tomadas por el agente; el dueño puede cambiarlas.

**Semanas**

- Cada menú pertenece a una semana que empieza en lunes, con la fecha de Ecuador. Un menú nuevo armado en sábado o domingo es para la semana que viene.
- Los menús guardados antes de este cambio reciben su semana la primera vez que se abre la app.
- Al llegar el lunes, la próxima semana pasa a ser la actual aunque la pestaña haya quedado abierta. La app pregunta qué sobró de lo marcado como comprado; nada entra solo a la despensa.
- Si no hay próxima semana armada, el menú anterior se queda a la vista con un aviso y un botón para empezar otra. Nunca aparece una semana vacía.
- La próxima semana cuenta solo con la despensa que esta no va a usar, procura no repetir sus platos y no ofrece "Cocinado" ni "Ya lo tengo".
- Guardar Ajustes revisa las dos semanas: lo que se evita manda en ambas.
- Un menú que se reemplaza dentro de su misma semana solo se guarda en Semanas pasadas si ya se cocinó algo de él.
- "Repetir" usa los ajustes de hoy, así que cambia los platos que ya no van. Va a la próxima semana y pide confirmar si ya hay una; si la actual terminó, va a la actual.
- El total de una semana pasada es el estimado con los precios de ese momento.

**Pantalla**

- El número de columnas depende del espacio que deja el menú. Entre 1024 px y unos 1210 px, con el menú abierto, salen 2 columnas: con 3 no caben los cuatro botones de 44 px.
- El tercer espacio junto a Presupuesto y Lista de compras lleva "Armar otro menú".
- Si el día lleva un solo plato, la etiqueta es "Almuerzo 1" con el día debajo.
- En el celular, el panel sin foto es más bajo (2:1 en lugar de 3:2): en una columna no hay nada que alinear.
- **Imágenes con IA (2027-01-01):** cada `foto` dice su `origen`, "ia" o "propia". Si es "ia", la receta muestra "Imagen ilustrativa" debajo; las tarjetas no. Desde 1280 px, la foto de la receta va al lado del nombre para que ambos se vean sin desplazarse. Reglas en [imagenes.md](imagenes.md).
- El buscador abre una ventana con resultados desde cualquier pantalla; Enter abre el primero.

### Fase A: estructura y funciones, sin cuentas

**Estado:** A1 a A9 construidas y probadas el 2027-01-01.

**Navegación:** menú lateral a la izquierda en escritorio y barra inferior de cinco secciones en el celular: Semana (`/menu`), Compras (`/lista`), Recetas (`/recetas`), Despensa (`/despensa`) y Favoritos (`/favoritos`). Las rutas que ya existen se conservan. Detalle en [Layout como Pimzi](#layout-como-pimzi-2027-01-01).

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
- **Fotos:** donde falten, la tarjeta muestra la ilustración del ingrediente principal.

### Fase B: más contenido

**Estado:** B1 a B4 construidas y probadas el 2027-01-01. Ninguna receta se ha cocinado.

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

### Decisiones al construir A y B

Tomadas por el agente; el dueño puede cambiarlas.

**Despensa y cocinado**

- La compra de la semana se calcula con la despensa actual más lo que ya restaron los platos cocinados. Así, marcar un plato como cocinado no cambia la lista ni el total.
- Cada plato cocinado guarda cuánto restó de cada producto. Al desmarcarlo se devuelve justo eso, aunque hayan cambiado las personas o la despensa.
- Cocinar resta de lo que hay en la despensa. Lo recién comprado no entra solo; por eso, si la despensa está vacía, no resta nada.
- El ticket de la semana muestra lo que usan los platos, menos la despensa, más lo que sobra. En el texto, "tus platos usan $X de lo que compras": X + Z = Y sigue cuadrando.
- "Ya lo tengo" agrega la cantidad que falta para la semana. "Ya no lo tengo" quita el producto entero de la despensa.
- "Empezar otra semana" lista lo que sobraría de lo marcado como comprado, sin nada preseleccionado. Solo entra a la despensa lo que la persona marque.

**Menú y filtros**

- Un plato cocinado no se cambia ni se regenera. Si se empieza a evitar un alimento que lleva, se quita de la semana y se avisa.
- El tiempo y el equipo no quitan un plato fijado o cocinado; los alimentos que se evitan, la dieta y los ingredientes que no gustan, sí.
- A mano no se puede poner un plato que lleve algo que se evita; la app dice por qué. Si ya está en otro día, los dos se intercambian. El plato puesto queda fijado.
- Guardar Ajustes conserva el menú y cambia solo lo que ya no cumple. Si no queda ningún plato posible, no guarda y dice qué filtro limita más.
- "El menú más barato que encontramos" solo aparece si el menú salió completo de la búsqueda; después de un cambio a mano ya no sería cierto.
- Favoritos: +1,5 puntos al armar el menú, menos que los 4 que se restan por repetir la semana anterior.
- Los productos procesados dudosos se marcan con el alérgeno: pan de molde (lácteos), tallarín (huevo) y salchicha de pollo (cerdo).

**Meriendas y para llevar**

- La merienda tiene recetas propias, de 230 a 560 kcal, y no se mezcla con los segundos.
- Llevar el almuerzo no limita la merienda. Sin microondas no hay sopa, y quedan 8 segundos fríos.

**Macros**

- Fuente: USDA FoodData Central, SR Legacy, de dominio público. Cada ingrediente guarda el código `fdc` del alimento más parecido; no son valores de la marca de Tía.
- Los gramos por pieza o atado y la parte comestible (hueso, cáscara) son estimaciones del agente.
- Se cuenta todo el aceite de freír y no se descuentan pérdidas al cocinar, así que las frituras salen algo altas.
- Las calorías de las recetas anteriores cambiaron un poco: ahora usan la misma fuente. El verde tenía el valor del maduro.

**Rendimiento:** armar un menú toma unos 100 ms en una computadora, y 250 ms con las dos comidas y siete días. No se ha medido en un celular.

## Landing (2027-01-01)

Pedido del dueño: simple, para el mercado ecuatoriano, fácil de entender, que no parezca genérica ni hecha con IA, con animaciones básicas y los precios de los supermercados disponibles (por ahora solo Tía). **Segunda versión:** la primera le pareció "muy aburrida"; pidió tomar como referencia [whipp.app](https://www.whipp.app/) con nuestra paleta. **Estado: por construir.** Reemplaza la primera versión.

**Qué se toma de Whipp:** inicio oscuro con un teléfono que muestra la app, tarjetas que flotan alrededor, filas de platos en movimiento, secciones que alternan fondo oscuro y claro, títulos enormes con una parte resaltada, burbujas de conversación, teléfono que cambia de pantalla al explicar los pasos, y un cierre fuerte. **Qué no:** sus textos, fotos, logo, letra manuscrita, verde lima, emojis, premios, puntajes ni botones de tiendas de apps.

**Colores:** fondos `azul-oscuro` y `azul` contra `mostrador`, `papel` y un solo bloque de color de plato. En la landing, el amarillo también se usa en el botón principal y para resaltar una parte del título (texto en `tinta` sobre amarillo; o letras amarillas sobre azul oscuro). Es una excepción a la regla de la app. Sin rojo.

Se diseña primero para el celular. Bloques, en orden:

| # | Bloque | Fondo | Textos | Contenido |
|---|---|---|---|---|
| 0 | Barra | Transparente; sólida al bajar | "Cómo funciona", "Platos", "Precios", "Preguntas" y botón "Armar mi semana" | En el celular: nombre y botón |
| 1 | Inicio | `azul-oscuro` | Título: "La comida de la semana, **sin pasarte** del presupuesto." Texto: "Dinos cuánto quieres gastar. Te armamos los almuerzos y la lista de compras con precios de Tía." Botón amarillo "Armar mi semana" y enlace "Ver cómo funciona". Debajo: "Gratis y sin crear cuenta." | Teléfono grande con la pantalla Semana: total de la compra, barra de presupuesto y platos con foto. Dos tarjetas flotan y se salen del teléfono: el precio del seco de pollo y un pedazo de la lista de compras. Dos o tres ilustraciones propias grandes, recortadas por los bordes |
| 2 | Platos | `azul-oscuro`, continúa | "Seco, locro, encebollado. **Lo que sí comes.**" | Dos filas de tarjetas que avanzan en sentidos opuestos, de borde a borde: foto o ilustración, nombre, tiempo y costo por persona. Mezclar fotos e ilustraciones de color; cada una abre su receta |
| 3 | El problema | `mostrador` | "¿Y hoy **qué hacemos** de almuerzo?" | Burbujas que aparecen una tras otra, como un chat familiar: "¿Qué hay de almuerzo?" / "No sé, ¿qué quieres?" / "Pero si ayer fui al súper." / "Fui por tres cosas y gasté $40." Cierra, en grande: "Mejor lo dejamos listo el domingo." |
| 4 | Precios | Durazno o naranja de los platos | "Precios de Tía, **uno por uno**." Texto: "Vemos cada producto en tia.com.ec y anotamos la fecha. Por ahora trabajamos solo con Tía." | Ticket grande, algo inclinado, con los 10 productos, enlaces, fecha y "El precio puede cambiar según el local" |
| 5 | Cómo funciona | `azul` | "1. Pones cuánto quieres gastar." "2. Te damos el menú. Lo que no te gusta, lo cambias." "3. Vas a Tía con la lista hecha." | En computador, teléfono fijo a un lado que cambia entre presupuesto, menú y lista al pasar cada paso. En el celular, cada paso con su propia pantalla |
| 6 | Preguntas | `papel` | ¿Cuánto cuesta? ¿Con qué supermercados funciona? ¿El total es exacto? ¿Puedo evitar ingredientes? ¿Dónde se guardan mis datos? | Desplegables nativos (`details`), respuestas de una o dos frases, ciertas según la app |
| 7 | Cierre | `azul-oscuro` | "¿Qué cocinamos **esta semana**?" y botón amarillo | Ilustraciones grandes en los bordes. Al pie, el aviso de independencia |

**Productos del ticket** (`ingredienteId`): arroz, huevo, pollo-presas, papa-chola, leche, queso-fresco, lenteja, platano-verde, cebolla-colorada, tomate. Si uno deja de estar disponible, no se muestra.

**Teléfono:** marco propio en HTML y CSS, no capturas: así los precios siguen los datos y el texto se ve nítido. Usa un ejemplo fijo con los 5 platos que tienen foto, para 4 personas; platos, total y lista se calculan con las funciones de la app y se presentan como ejemplo.

**Reglas**

- Precios, costos y fecha salen de los datos; nunca escritos a mano. El "$40" de la burbuja es parte de la conversación, no un dato. Si los precios vencen, aparece el mismo aviso que en la app.
- "Imagen ilustrativa" visible una vez por bloque con fotos de IA. Costo por persona con "estimado" y nota de que no incluye básicos.
- El nombre de Tía va en texto, sin logo. Nada que sugiera que la app es suya.
- Sin opiniones, cifras de usuarios ni ahorro prometido. Sin etiquetas pequeñas en mayúsculas sobre cada título ni filas de tarjetas con iconos.
- Títulos en Archivo ancha, muy grandes. Cada bloque tiene una composición distinta; no todo centrado.

**Movimiento**

- Inicio: el teléfono sube y las tarjetas llegan después; luego flotan apenas.
- Platos: filas en movimiento lento y continuo, con botón para pausar; se detienen al pasar el cursor o enfocar.
- Burbujas, ticket línea por línea y cambio de pantalla del teléfono, al entrar en vista.
- Solo `transform`, `opacity` y `clip-path`. Con movimiento reducido, todo quieto y visible; las filas se desplazan a mano. Sin JavaScript, nada queda oculto.

**Acabado pedido el 2027-01-01** (prevalece sobre lo anterior si choca)

- Solo las 5 fotos que hay, más las ilustraciones. Además de las tarjetas, los platos van recortados, grandes y salidos de los bordes en inicio, problema y cierre. Una foto nunca aparece dos veces a la vista en las filas.
- Inicio con profundidad: luz azul más clara detrás del teléfono (única excepción a "sin degradados"), sombras amplias y capas delante y detrás.
- Teléfono creíble: marco, botones, barra inferior y contenido que se sale por abajo. Tarjetas flotantes con sombra y esquinas de 20 px.
- Mucho aire entre bloques. Títulos de 64 a 96 px en computador y de 40 a 48 en celular.
- Inicio en secuencia: título por líneas, botón, teléfono y tarjetas con un rebote leve. El total cuenta hasta su cifra y la barra se llena. Título y botón, listos en menos de 1 segundo y utilizables desde el principio.
- El resaltado de los títulos se pinta de izquierda a derecha; el chat muestra "escribiendo…"; el ticket sale renglón por renglón.
- En "Cómo funciona", la cifra pasa al menú, el menú pasa a la lista y los productos se marcan solos.
- La barra pasa de transparente a sólida. Botones y tarjetas responden al pasar, tocar y enfocar.
- Lo que se mueve sin parar se detiene con el botón de pausa y fuera de la pantalla. El desplazamiento debe ir fluido con la CPU limitada 4x.

**Quien ya tiene menú** sigue pasando directo a Semana. Ajustes conserva el enlace "Ver la página de inicio".

**Decisiones al construirla**

- Estado: hecha en la rama `mvp`, sin publicar. Platos, semana de ejemplo y productos se eligen en `lib/inicio.ts`; el nombre y el sitio del supermercado, en `SUPERMERCADOS` (`lib/datos.ts`).
- El teléfono muestra cinco almuerzos para 4 personas. El total y la lista salen de las mismas funciones que usa la app, con los básicos en casa. El presupuesto del ejemplo se redondea hacia arriba desde ese total, para que siempre alcance.
- Precios va en `naranja`: con azul, amarillo y un ticket de Tía juntos se parecería a su web.
- Los platos se recortan por su propio borde, que en las fotos es un óvalo: un círculo exacto dejaba ver la mesa. Las medidas de cada foto están en `components/plato-suelto.tsx`; si cambia una foto, hay que medirla de nuevo. El encebollado no se recorta, porque su tazón no es un óvalo.
- En cada fila hay dos o tres ilustraciones entre foto y foto. Alternarlas una a una, con solo 5 fotos, las repetiría a la vista.
- "Cómo funciona" lleva un disco `azul-medio` detrás del teléfono y una tarjeta que sobresale en cada paso. Preguntas lleva una franja `azul-claro` con el camarón. Eran los dos bloques más flojos al comparar con Whipp.
- Sin JavaScript la barra es siempre sólida.
- El contador del total está hecho en CSS, sobre la cifra real. Si el navegador no lo admite, se ve la cifra final.
- Con pantallas de 320 px los títulos bajan a unos 34 px, para que no se corten las palabras.
- La tarjeta con el precio del seco es amarilla, para que no se confunda con las tarjetas blancas del teléfono.
- El botón de pausa detiene también las tarjetas que flotan. Funciona sin JavaScript.
- Al recorrer las filas con el teclado, la fila vuelve a su inicio y centra el plato enfocado.
- Sin JavaScript, cada paso de "Cómo funciona" muestra su propia pantalla, como en el celular.
- La primera pregunta se abre sola, para que se entienda que las demás también se abren.
- Con menú guardado se puede ver en `/?ver=inicio`; ahí "Armar mi semana" lleva a Semana.

Quedan fuera por ahora: app instalable, analítica y cobro.

## Datos

- `data/ingredientes.json`, `data/precios-tia.json` y `data/recetas.json`, validados con Zod en las pruebas.
- Las recetas solo usan ingredientes con precio, cantidad y existencias en la última consulta.
- El guardado pasa por `lib/almacen.ts`, para poder cambiar `localStorage` por Supabase sin tocar las pantallas.

## Pendiente antes de lanzar

- Revisión de las 89 recetas por el dueño: cantidades, pasos y autenticidad. No se han cocinado; al confirmar una, poner `probada: true` en sus datos y desaparece el aviso.
- Autorización de Tía o consulta legal sobre el uso de sus precios y su nombre.
- Repetir la consulta de precios a fines de enero de 2027, ya sin ofertas de fiestas, y definir cada cuánto se actualizan. Última consulta: 2026-12-31 (fecha de Ecuador). Cambiaron 5 precios, y el pimiento verde pasó a otra funda porque la de 500 g estaba agotada; sus 700 g salen del peso de la ficha.
- Plátano maduro no aparece en Tía; camote y albahaca no tienen una presentación confirmada.
- Vercel Pro y dominio.
