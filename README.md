# yatecomo

Planificador de almuerzos y meriendas semanales para Ecuador: arma el menú según presupuesto y gustos, y entrega la lista de compras con su costo estimado.

## Usar en tu computadora

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## Comprobaciones

```bash
npm test
npm run typecheck
npm run build
```

## Dónde está cada cosa

- `data/`: ingredientes, precios de Tía y recetas.
- `lib/menu.ts`: cálculo de la compra, armado del menú y macros.
- `lib/filtros.ts`: preferencias y qué recetas cumplen.
- `lib/semana.ts`: cocinar, despensa y poner platos a mano.
- `lib/semanas.ts`: semana actual, próxima y pasadas, y cambio de lunes.
- `lib/almacen.ts`: guardado en el navegador.
- `components/` y `app/`: pantallas.
- `agent/`: contexto, especificaciones, tecnología y costos.

Cada precio es el publicado en tia.com.ec y lleva su fecha de consulta; pasados 30 días, la app avisa. El total y el costo por plato son estimados. Los valores nutricionales vienen de USDA FoodData Central y son aproximados.

Para mostrar la foto de un plato, guárdala en `public/platos/` y agrega el campo `foto` a su receta en `data/recetas.json`.
