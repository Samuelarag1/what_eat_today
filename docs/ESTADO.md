# Estado del proyecto

Actualizado: 29 de diciembre de 2026.

**La app funciona en desarrollo, pero no está lista para producción.** Falta probarla con Haiku 5.5 real, publicar el servidor y usarla en un celular.

## Qué está hecho

- Rediseño completo: pestañas Cocinar, Favoritas e Historial, buscador, filtros y español/inglés.
- Las favoritas se conservan al borrar el historial.
- Servidor propio en `server/` que pide las recetas a Claude Haiku 5.5, con cantidades, porciones y pasos.
- Recetas básicas en el dispositivo cuando el servidor falla o no hay conexión.
- Imagen de Docker para el servidor.

## Qué se probó y qué no

| Qué | Estado |
| --- | --- |
| Pruebas del servidor | 8 de 8 pasan |
| Tipos y lint | Sin errores |
| Compilación del código para web, iOS y Android | Pasa |
| Recorrido completo en el navegador | Pasa, con una API simulada |
| Haiku 5.5 real (calidad, demora, costo) | **Sin probar:** falta la clave |
| Celular real y lector de pantalla | **Sin probar** |

## Cómo funciona

1. La app envía al servidor solo los ingredientes elegidos y el idioma.
2. El servidor acepta únicamente ingredientes del catálogo, consulta a Haiku y revisa que las recetas usen solo lo elegido más agua, aceite, sal y pimienta.
3. La misma combinación se guarda 24 horas para no volver a pagarla.
4. Límites por defecto: 6 pedidos por minuto y 40 por día por conexión, y 500 generaciones por día en total. Se cambian en `server/.env`.

Los límites y las recetas guardadas viven en la memoria del servidor: se pierden al reiniciarlo y no se comparten entre copias. Por ahora conviene usar una sola.

Costo estimado, sin medir: unos US$ 1,60 cada 1.000 generaciones.

## Qué falta para lanzar

- [ ] Crear la clave de la API y probar unas 20 combinaciones reales.
- [ ] Poner un límite de gasto en la consola de Claude.
- [ ] Publicar el servidor con https y definir `EXPO_PUBLIC_API_URL`, `ALLOWED_ORIGINS` y, si hay un proxy, `TRUST_PROXY`.
- [ ] Probar en un iPhone y un Android.
- [ ] Escribir la política de privacidad y enlazarla en la app.
- [ ] Actualizar Expo: hay versiones menores atrasadas y `npm audit` marca 32 avisos en la app (3 críticos).
- [ ] Web: `public/manifest.json` está vacío, `public/sw.js` es de la versión anterior y el sitio de Vercel da error 404.
- [ ] Tiendas: identificador de la app, `eas.json`, ícono de 1024 × 1024 y ficha.

## Decisiones pendientes

Nada de esto está definido. Lo que figura como propuesta es una sugerencia.

| Decisión | Propuesta |
| --- | --- |
| Dónde sale primero | Piloto web con 10 a 20 personas |
| Dónde se aloja el servidor | Un hosting que acepte Docker, con una sola copia |
| Alergias antes de lanzar | Sí: gluten, lácteos, huevo y pescado |
| Gratis o paga | Gratis durante el piloto |
| Sumar "cómo te sentís" | Después del piloto |

## Para retomar

```bash
npm install
npm --prefix server install
cp server/.env.example server/.env   # completar ANTHROPIC_API_KEY
npm run server
npm start                            # en otra terminal
```

Sin clave alcanza con `npm start`: la app muestra las recetas básicas.
