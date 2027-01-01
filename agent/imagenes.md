# Imágenes de platos con IA

Decisión del dueño, 2027-01-01: en esta versión las fotos de los platos se generan con IA. Después se reemplazan por fotos reales.

## Reglas

- Empezar con los 5 platos de abajo. Generar el resto solo cuando el dueño apruebe el estilo.
- Cada imagen coincide con los ingredientes y el último paso de su receta. Si agrega o quita algo visible, se descarta.
- El dueño revisa cada plato antes de publicarlo.
- La app muestra "Imagen ilustrativa" donde se vea la foto en grande (receta). Los datos distinguen imagen de IA y foto propia.
- Sin marcas, texto, manos ni personas. No usar fotos ajenas como base.
- Formato horizontal 3:2, al menos 1200 px de ancho, guardado en `public/platos/<id>.webp`.
- Antes de publicar, revisar las condiciones de uso comercial del servicio usado.

## Texto base

Reemplazar `[PLATO]` por la descripción de la tabla:

> Fotografía realista de comida casera ecuatoriana: [PLATO]. Porción normal para una persona, servida en vajilla blanca lisa sobre una mesa de madera clara. Luz natural suave de ventana desde la izquierda, cámara a 45 grados, plato completo y centrado, con espacio libre alrededor. Aspecto casero y apetitoso, no de restaurante elegante. Solo los ingredientes mencionados. Sin texto, marcas, manos ni personas. Formato horizontal 3:2.

## Primeros 5 platos

| Archivo | [PLATO] |
|---|---|
| `seco-pollo` | seco de pollo: presas de pollo guisadas en salsa espesa anaranjada de naranjilla, tomate y cilantro, con arroz blanco y tajadas de aguacate, en plato tendido |
| `encebollado` | encebollado de albacora: caldo de pescado con trozos grandes de albacora y de yuca, cubierto con curtido de cebolla colorada y tomate con cilantro, y chifles (rodajas finas de plátano verde frito) encima, en plato hondo |
| `locro-papa` | locro de papa: sopa espesa y cremosa de papa, de color amarillo claro, con cubos de queso fresco blanco, tajadas de aguacate y cilantro picado, en plato hondo |
| `menestra-lenteja-carne` | arroz con menestra y carne asada: arroz blanco, menestra espesa de lenteja y un bistec delgado de res a la plancha, con una rodaja de limón, en plato tendido |
| `llapingachos` | llapingachos: tortillas redondas y doradas de papa rellenas de queso, con salsa de maní, chorizo frito, un huevo frito, lechuga, tomate y aguacate, en plato tendido |
