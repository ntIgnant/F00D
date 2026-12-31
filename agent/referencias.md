# Referencias

Última actualización: 2026-12-31.

| App | Uso para nosotros | En Ecuador |
|---|---|---|
| [Pimzi](https://pimzi.app/en) | Referencia principal de producto y estética, elegida por el dueño. También es competencia directa | Sí |
| [Whipp](https://www.whipp.app/es) | Referencia original de producto. Resumen en [contexto.md](contexto.md) | No se encontró versión para Ecuador |

## Pimzi

Revisada el 2026-12-31 a partir de una captura del dueño, su web pública y el código que la web envía al navegador. La versión de pago está en "Por dentro".

### Producto

- Promesa: las comidas de la semana dentro del presupuesto, según los precios de tu supermercado.
- Flujo: supermercado, presupuesto y gustos en unos 2 minutos; menú de la semana; lista de compras con precios y ordenada por pasillo.
- Si el total se pasa del presupuesto, cambia platos caros por otros más baratos.
- Se puede cambiar un plato; la lista se actualiza sola. Filtra alérgenos.
- La captura muestra cinco secciones: Semana, Compras, Recetas, Despensa y Favoritos.
- Antes de pagar se ven la primera comida y el total de la semana.
- Anuncia más de 605.000 usuarios, más de 800 recetas y 4,8/5 con 163 opiniones. Son cifras propias y globales, no de Ecuador.

### Ecuador

- Supermercados: Supermaxi, Akí, Tía, Mi Comisariato, TuTi, Coral y Santa María.
- Tiene recetas locales: locros, encocados, menestras, secos, platos con maní y quinua, entre otras.
- Precio publicado en sus [condiciones para Ecuador](https://pimzi.app/es/legal/ecuador): $9,99 al mes, $39,99 al año o $39,99 de por vida.
- La empresa es Pimzi LLC, de Nuevo México (EE. UU.).

### Cómo parece calcular los precios

Su código asigna un coeficiente a cada supermercado:

| TuTi | Tía | Akí | Mi Comisariato | Santa María | Coral | Supermaxi |
|---|---|---|---|---|---|---|
| 0,86 | 1,00 | 1,01 | 1,02 | 1,02 | 1,03 | 1,05 |

**Inferencia, sin confirmar:** estima un precio base por ingrediente y lo multiplica por el coeficiente de la tienda, en vez de usar el precio real de cada producto. Su propia web dice que los precios "se estiman".

### Estética

| Elemento | Qué usa |
|---|---|
| Colores | Verde `#1e8a56` y `#2eb872`, verde muy oscuro `#12382a` para texto, coral `#ff6b57` para el botón principal, amarillo `#ffd23f` para resaltar, crema `#fdfaf6` de fondo |
| Tipografía | Baloo (títulos, redondeada y gruesa), Nunito (texto) y una manuscrita para detalles |
| Formas | Botones tipo píldora, tarjetas muy redondeadas, sombras suaves |
| Imágenes | Fotos grandes, cálidas y apetitosas de comida casera |
| Detalles | Toldo de tienda a rayas, subrayado a mano, corazón |
| Portada | Precio por persona como titular, un solo botón y selección de supermercado como primer paso |

### Por dentro (versión de pago)

Revisada el 2026-12-31 desde la cuenta del dueño, con TuTi como supermercado y un menú de 5 almuerzos para 1 persona. Solo se miró: menú, lista, una receta, despensa, favoritos, recetario y ajustes. No se abrió el cambio de plato ni se probó otro supermercado.

**Cómo funciona**

- **Semana:** presupuesto usado y avance de compras arriba. Cada plato tiene foto, tiempo, costo por porción, calorías y macros, y botones para fijar, guardar, cambiar y marcar como cocinado. Se puede regenerar todo menos lo fijado.
- **Lista:** total contra presupuesto, secciones por pasillo y, en cada producto, lo que se compra y lo que se necesita ("500 g, necesitas ~85 g"). "Ya lo tengo" lo quita. Los básicos van aparte y no se cobran.
- **Receta:** costo por porción, tiempo activo y total, modo cocina y notas. No muestra cuánto cuesta cada ingrediente.
- **Despensa:** lo que se marca en casa se descuenta de las listas siguientes.
- **Ajustes:** almuerzos, cenas o ambos; almuerzo en casa o en el trabajo, con o sin microondas; dieta, alérgenos, ingredientes que no gustan, equipo de cocina, tiempo máximo y nivel.
- **Recetario:** 939 recetas. Los filtros de cocina son francesa, italiana, japonesa y otros; la opción más cercana a Ecuador es "latinoamericana".

**Debilidades observadas**

1. **Precios sin respaldo.** La lista no muestra marca, enlace ni fecha. Los 24 precios son múltiplos de $0,05, algo coherente con precios estimados y redondeados.
2. **El costo por porción no coincide con lo que se paga.** Los cinco platos suman $10,49, pero la compra cuesta $32,30, porque se pagan paquetes completos. La lista sí muestra el total y las cantidades, pero no explica la diferencia.
3. **Poco ecuatoriano en este caso.** Ninguno de los cinco almuerzos era un plato del país: salieron remolacha con feta, bulgur y queso de cabra. Es un solo perfil, con filtros que ocultaban 798 recetas; no prueba que pase siempre.
4. **Desperdicio en hogares pequeños.** Para usar 20 g de nueces pide comprar 400 g por $6,50, el producto más caro de la lista.
5. **Ahorro discutible.** Lo calcula contra una "semana promedio" de $45, sin explicar en esas pantallas de dónde sale.

**Ideas para yatecomo** (las cinco del MVP están aprobadas; estado y detalle en [especificaciones.md](especificaciones.md))

| Idea | Cuándo |
|---|---|
| Mostrar en la lista "compras 500 g, usas 85 g" | MVP |
| Explicar en el menú por qué la compra cuesta más que la suma de los platos | MVP |
| Botón "ya lo tengo" en cada producto, no solo en los básicos | MVP |
| Fijar un plato y regenerar el resto | MVP |
| Elegir platos que compartan ingredientes, para que sobre menos | MVP |
| Despensa que se recuerda entre semanas | Después |
| Almuerzo para llevar al trabajo | Después |
| Tiempo máximo y equipo de cocina | Después |

## Qué tomar y qué no

**Tomar (patrones comunes):**

- El precio por persona como mensaje principal.
- Elegir supermercado o presupuesto directamente en la portada.
- Presupuesto usado y avance de compras siempre visibles sobre el menú.
- Foto grande, tiempo y costo en cada plato, con el botón de cambiar encima.
- Tono cálido, formas redondeadas y un solo color para la acción principal.

**No copiar:**

- Nombre, logo, textos, fotos, recetas, código ni datos.
- La combinación completa de verde, coral, crema, Baloo y toldo a rayas: juntos son su identidad, y en el mismo mercado se vería como imitación.
- Cifras de usuarios, ahorro u opiniones que no tengamos.
- Logos de supermercados sin revisar antes el permiso de uso.

## Cómo diferenciarnos

**Decidido el 2026-12-31:** la diferencia principal son los precios reales. Los puntos 2 a 4 son apoyo propuesto.

1. **Precios reales por producto**, con presentación y fecha, frente a una estimación por coeficiente. Es la ventaja más defendible, pero exige mantenerlos.
2. **Almuerzo ecuatoriano completo:** sopa y segundo, no solo un plato.
3. **Compra repartida entre mercado y supermercado**, porque muchos frescos se compran en el mercado (hipótesis por validar).
4. **Solo Ecuador:** nombres, porciones y platos de cada región pensados desde aquí, no adaptados de un catálogo global.

## Qué significa "precios reales"

- Cada ingrediente usa el precio publicado de un producto concreto de Tía, con marca, presentación, enlace y fecha de consulta.
- No es el precio exacto de caja: puede variar por local, promoción o fecha. No prometer "precio exacto" ni "en tiempo real".
- Propuesta de texto: cambiar la etiqueta "estimado" por "Precio en tia.com.ec, visto el [fecha]" en cada producto. "Estimado" quedaría solo para el total y el costo por plato.
- Un precio viejo rompe la promesa: se actualizan cada dos semanas y la app avisa si uno tiene más de 30 días.
- La autorización de Tía o una consulta legal pasa a ser requisito previo al lanzamiento, porque su nombre y sus precios son el mensaje principal.

## Por decidir

- Nombre definitivo y quién toma las primeras 5 fotos. La identidad visual ya está elegida: ticket de caja, en [estilo.md](estilo.md).
