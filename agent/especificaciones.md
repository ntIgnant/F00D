# Especificaciones del MVP

Última actualización: 2026-12-23. Estado: aprobadas por el dueño; en construcción.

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

## Datos

- `data/ingredientes.json`, `data/precios-tia.json` y `data/recetas.json`, validados con Zod en las pruebas.
- Las recetas solo usan ingredientes con precio, cantidad y existencias en la última consulta.
- El guardado pasa por `lib/almacen.ts`, para poder cambiar `localStorage` por Supabase sin tocar las pantallas.
