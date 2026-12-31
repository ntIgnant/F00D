# Tech stack

Última actualización: 2026-12-23. Estado: instalado y en uso en la rama `mvp`.

## MVP

| Parte | Elección | Motivo |
|---|---|---|
| Framework | Next.js (App Router) con React | Páginas de recetas rápidas y fáciles de compartir; permite agregar backend después en el mismo proyecto |
| Lenguaje | TypeScript | Los cálculos de cantidades, unidades y costos se benefician de tipos |
| Estilos | Tailwind CSS | Rápido para una interfaz pensada primero para el celular |
| Validación | Zod | Detecta recetas con ingredientes inexistentes o precios mal escritos |
| Pruebas | Vitest | Cubre el algoritmo del menú y los totales de la lista |
| Datos | Archivos en el repo | Unos 120 ingredientes y 89 recetas no necesitan base de datos |
| Datos del usuario | `localStorage` | Sin cuentas ni datos personales en un servidor |
| Hosting | Vercel | Despliegue directo para Next.js |

Versiones publicadas en npm el 2026-12-23: Next.js 16.5.3, React 19.3.1, TypeScript 7.1.2, Tailwind CSS 4.3.5, Zod 4.6.7, Vitest 5.1.2. Al crear el proyecto hay que comprobar que sean compatibles entre sí. Node.js local: 22.23.2.

## Modelo de datos

- **Ingrediente:** nombre, sección, unidad base y si es fresco.
- **Precio:** ingrediente, supermercado, presentación (por ejemplo, 500 g), precio en USD, enlace y fecha de consulta.
- **Receta:** nombre, tipo (sopa, segundo o merienda), región, porciones, tiempo, ingredientes con cantidad, pasos, equipo, si se puede llevar y si alguien la probó.
- **Plan semanal:** preferencias y platos elegidos por día.

El precio va separado del ingrediente para poder agregar otro supermercado sin tocar las recetas.

## Generación del menú

1. Filtrar las recetas por región y alimentos que se evitan.
2. Elegir combinaciones variadas que no repitan plato.
3. Sumar los ingredientes de toda la semana y redondear a paquetes completos.
4. Comparar el total con el presupuesto y cambiar platos caros hasta que entre, o avisar que no alcanza.

El costo se calcula sobre la semana completa porque un mismo paquete puede servir para varios platos.

## Qué se agregaría después

| Necesidad | Opción |
|---|---|
| Cuentas y sincronizar dispositivos | Supabase (Postgres y autenticación) |
| Importar recetas o generar menús con IA | API de Claude, modelo Haiku 5.5 |
| Instalar en el celular | PWA sobre la misma webapp |
| Suscripciones | Por investigar qué pasarelas funcionan para un negocio en Ecuador |

## Reglas

- No publicar ni desplegar sin aprobación del dueño.
- No extraer de forma automatizada los precios de un supermercado cuyos términos lo prohíban (ver [contexto.md](contexto.md)).
- Todo precio visible lleva fuente y fecha; "estimado" se usa en el total y el costo por plato.
