# Contexto general

Última actualización: 2027-01-01. Estado: MVP construido en la rama `mvp`, pendiente de revisión del dueño. El alcance final está en [especificaciones.md](especificaciones.md) y prevalece sobre las propuestas de este documento.

Las secciones distinguen lo **decidido** por el dueño del proyecto de lo **propuesto**, que sigue pendiente de su confirmación.

## Qué es

Una webapp como Whipp hecha solo para Ecuador: planifica el menú de la semana según presupuesto, supermercado y gustos, con comida típica y común del país, y entrega una lista de compras con el costo estimado en dólares.

## Decidido

- Solo Ecuador: productos y precios de supermercados ecuatorianos, y comida típica o común del país.
- Webapp, no app móvil.
- MVP simple.
- Nombre por ahora: **yatecomo**, en minúsculas. Reemplaza a "F00D" en la propuesta 7. No es definitivo.
- Diferencia principal frente a Pimzi: precios reales por producto, con fuente y fecha.
- Estética: ticket de caja, según [estilo.md](estilo.md). Reemplaza el estilo de la propuesta 7.
- Primero se acuerdan las especificaciones; después el agente construye de forma autónoma.

### Decisiones del 2026-12-31

- **Fotos:** empezar con 5 platos: seco de pollo, encebollado de albacora, locro de papa, arroz con menestra y carne asada, y llapingachos con chorizo. En esta versión se generan con IA, según [imagenes.md](imagenes.md), y después se reemplazan por fotos reales; los demás se muestran con la ilustración de su ingrediente hasta tener foto.
- **Precios:** actualizarlos cada dos semanas. La app avisa si un precio tiene más de 30 días.
- **Tía:** consultar con un abogado sobre el uso de su nombre y sus precios antes de escribirles y antes de lanzar.
- **Cobro:** lanzar gratis y decidir el precio con usuarios reales.

### Decisión del 2027-01-01

- **Alcance:** tener todas las funciones de Pimzi, con una estructura de pantallas muy parecida. Reparto en fases y límites en [especificaciones.md](especificaciones.md#paridad-con-pimzi).

## Referencia principal y competencia: Pimzi

https://pimzi.app/en ya funciona en Ecuador con siete supermercados y cobra $9,99 al mes. El dueño la eligió como la referencia más fiel. Análisis, estética y límites de lo que se puede tomar: [referencias.md](referencias.md).

## Referencia: Whipp

https://www.whipp.app/es (consultada el 2026-12-23). Los datos son los que publica su propia página.

Es un planificador de menú semanal. No es un marketplace, un comparador de precios ni un servicio de entrega.

**Flujo principal**

1. La persona indica presupuesto, supermercado y gustos, y recibe el menú de la semana.
2. Los ingredientes se unen en una sola lista, ordenada por secciones y con un total estimado.
3. Cada receta tiene pasos, tiempo, calorías y macros.

**Otras funciones**

- Prioridades: rico en proteínas, rápido, reconfortante, vegetal, para toda la familia.
- Límite de presupuesto semanal.
- Recetas según los electrodomésticos disponibles.
- Importar recetas desde un enlace o una foto.
- Más de 1.000 platos.

**Precios:** son estimados, no exactos, porque varían entre tiendas y semanas.

**Negocio:** prueba gratuita de 3 días y después suscripción anual.

## Qué cambia en Ecuador

Hipótesis de partida, por validar con usuarios:

- La comida fuerte suele ser el almuerzo, muchas veces con sopa y segundo. Whipp se centra en la cena.
- Mucha gente compra lo fresco en el mercado y no en el supermercado.
- Los platos cambian por región: Costa, Sierra y Amazonía.

## Supermercados y precios

Revisión del 2026-12-23:

| Supermercado | Precios en la web | Uso de los datos |
|---|---|---|
| Supermaxi | Sí | Sus términos prohíben extraer información de forma masiva y automatizada sin autorización |
| Akí | Sí | Misma prohibición; también es de Corporación Favorita |
| Tía | Sí | Términos leídos completos: no mencionan la consulta automatizada ni la reutilización de precios. No es un permiso expreso; pedir autorización antes del lanzamiento comercial |
| Mi Comisariato | No se encontró catálogo con precios | Sin revisar |
| Coral Hipermercados | Sin revisar | Sin revisar |

**Regla:** no extraer de forma automatizada los catálogos de Supermaxi ni Akí sin autorización escrita. Antes de automatizar la consulta de cualquier otro supermercado, leer sus términos completos.

Términos: [Supermaxi](https://www.supermaxi.com/terminos-y-condiciones), [Akí](https://www.aki.com.ec/terminos-y-condiciones), [Tía](https://www.tia.com.ec/terminos-y-condiciones).

## Propuesto para el MVP

| # | Tema | Propuesta |
|---|---|---|
| 1 | Público | Hogares de 1 a 6 personas que quieren gastar menos |
| 2 | Comidas | Almuerzo, 5 o 7 días, con sopa opcional |
| 3 | Supermercado | Solo Tía al inicio |
| 4 | Precios | Unos 120 ingredientes consultados uno por uno, con fecha y la etiqueta "estimado" |
| 5 | Recetas | 40 platos de Costa, Sierra y Amazonía, escritos por el agente y revisados por el dueño |
| 6 | Cuentas y pagos | Ninguno; todo se guarda en el navegador |
| 7 | Nombre y estilo | "F00D" provisional; cálido, colorido y pensado para el celular |
| 8 | Generación del menú | Algoritmo sobre recetas propias, sin IA |

**Pantallas**

1. **Preferencias:** personas, presupuesto, días, región y alimentos que se evitan.
2. **Menú semanal:** costo por plato, total y botón para cambiar un plato. Avisa si el presupuesto no alcanza.
3. **Receta:** pasos, tiempo y calorías aproximadas.
4. **Lista de compras:** por secciones, con casillas y total según los paquetes que realmente se compran.

**Fuera del MVP:** importar recetas, varios supermercados, pedidos en línea y app móvil.

## Pendiente antes de lanzar

Tareas del dueño:

- Revisar las 89 recetas; ninguna se ha cocinado todavía.
- Consultar con un abogado sobre Tía.
- Elegir el nombre definitivo, buscarlo en SENADI y comprar el dominio.
- Conseguir las fotos de los 5 platos elegidos.

El detalle técnico está en [especificaciones.md](especificaciones.md).

## Otros documentos

- [referencias.md](referencias.md)
- [estilo.md](estilo.md)
- [tech-stack.md](tech-stack.md)
- [costos.md](costos.md)
