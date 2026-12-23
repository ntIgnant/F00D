# F00D

Planificador de almuerzos semanales para Ecuador: arma el menú según presupuesto y gustos, y entrega la lista de compras con su costo estimado.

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
- `lib/menu.ts`: cálculo de la compra y armado del menú.
- `lib/almacen.ts`: guardado en el navegador.
- `components/` y `app/`: pantallas.
- `agent/`: contexto, especificaciones, tecnología y costos.

Los precios son estimados y llevan la fecha en que se consultaron.
