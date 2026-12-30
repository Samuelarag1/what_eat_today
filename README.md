# Que Comemos Hoy

Aplicacion mobile con Expo y React Native para decidir que cocinar con lo que hay en casa.

Estado, pendientes y decisiones: [docs/ESTADO.md](docs/ESTADO.md).

## Que cambio en esta version

- Migracion de la base web/Next.js a Expo Router.
- Recetas creadas con Claude Haiku 5.5 a través de un servidor propio (`server/`), con recetas básicas en el dispositivo si no hay conexión.
- Persistencia local con AsyncStorage para historial y favoritas.
- Arquitectura tipada y modular con TypeScript estricto.
- UI movil nueva, preparada para Android, iOS y web desde Expo.

## Stack actual

- Expo SDK 54
- React Native 0.81
- Expo Router
- AsyncStorage
- TypeScript estricto
- React Compiler habilitado

## Como levantarlo

```bash
npm install
npm run start
```

Tambien puedes abrirlo con:

```bash
npm run android
npm run ios
npm run web
```

## Servidor de recetas

Necesita Node 24 y una clave de la API de Claude. La clave vive solo en el servidor, nunca en la app.

```bash
npm --prefix server install
cp server/.env.example server/.env   # completar ANTHROPIC_API_KEY
npm run server
```

En desarrollo la app encuentra sola el servidor en la misma computadora (puerto 8787). Para publicar, definir `EXPO_PUBLIC_API_URL` (ver `.env.example`) y construir la imagen con `docker build -f server/Dockerfile -t what-eat-today-server .`.

Pruebas: `npm --prefix server test` y `npm --prefix server run typecheck`.

## Verificaciones utiles

```bash
npm run lint
npm run typecheck
npm run check
```

## Notas de producto

- Con conexion, el servidor crea las recetas. Sin conexion, la app arma ideas basicas con plantillas locales.
- Al servidor solo se envian los ingredientes elegidos y el idioma.
- Se asume una despensa minima con agua, aceite, sal y pimienta.
- El historial queda guardado en el dispositivo.

## Estructura

```text
src/
  app/         rutas Expo Router: pestañas (cocinar, favoritas, historial), ideas y receta
  components/  UI reutilizable
  context/     estado global y persistencia
  data/        catalogo de ingredientes y textos
  lib/         generador offline, storage y helpers
  types/       tipos del dominio
```
