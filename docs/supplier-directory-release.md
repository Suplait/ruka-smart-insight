# Validación y publicación del directorio

Fase 4 conserva el release editorial de 1.000 fichas. El backend probado es
`ca-supplier-directory-clc--0000001`. La base privada y sus índices se
conservan si se revierte el frontend. Vercel Preview se difirió por decisión
del usuario. El cambio de frontend se publica manualmente.

## Evidencia del 11 de diciembre de 2026

Se ejecutaron dos corridas HTTPS desde el equipo de prueba hacia Container
Apps sobre el catálogo real. Cada nivel de cada corrida tuvo 64 búsquedas.
El p95 usa sólo respuestas verificadas. Se midió desde el cliente hasta
recibir el cuerpo completo, incluyendo la red.

| Concurrencia | p95 sin precalentar conexiones | p95 con conexiones precalentadas | HTTP 503 con precalentamiento |
| ---: | ---: | ---: | ---: |
| 1 | 79,9 ms | 88,6 ms | 2 |
| 4 | 149,9 ms | 79,9 ms | 0 |
| 8 | 259,9 ms | 78,3 ms | 0 |
| 16 | 288,6 ms | 136,3 ms | 0 |

La corrida sin precalentamiento tuvo 256 respuestas 200. La repetición tuvo
254 respuestas 200 y dos 503. El tramo de logs consultado no dio una causa.
Estos datos no acreditan un p95 menor a 200 ms en ráfagas ni prueban arranque
en frío, carga sostenida o latencia pasando por Vercel.

El ensayo HTTP local usó 64 fichas distintas y 64 peticiones repetidas a
cuatro fichas, con concurrencia ocho. Las 128 respuestas fueron 200 con
canonical y JSON-LD. Los p95 fueron 37,0 y 19,6 ms. No se observó señal de
CDN en el servidor local.

Se construyeron el candidato y el rollback `f997b96`. En ambos, el
validador comprobó las 1.000 fichas, sitemaps, enlaces, datos estructurados
y HTML. Los 1.000 JSON públicos de perfil coincidieron byte a byte.
Se ensayó por HTTP candidato → rollback → candidato en cuatro rutas.
Volver al rollback restauró su HTML, sus assets y los fragmentos de
búsqueda. El HTML anterior referencia `/assets/index-ByQ2NcVL.js`, ausente
en el candidato. Una publicación debe conservar la correspondencia entre
HTML cacheado y assets de su deployment.

También pasaron el control de huellas editoriales, generación de discovery y
el límite de contenido público. El control de publicación falló por nueve
comparativas con revisiones vencidas. Renovar las revisiones de Emisso,
Tupana, Wasabil, Nubox, Defontana, Chipax, Kame, Bsale y Clay mediante el
proceso editorial antes del build de despliegue.

## Repetir las pruebas

```sh
DIRECTORY_QA_ORIGIN=https://<api-azure> node scripts/suppliers/measure-release.mjs search
node scripts/suppliers/rehearse-rollback.mjs /ruta/rollback/dist dist
```

Para Azure, obtener `DIRECTORY_QA_TOKEN` desde el secreto del servicio en
el entorno del proceso. No incluirlo en logs. La prueba ejecuta 64 búsquedas
por nivel, hasta 16 simultáneas. Ejecutarla contra la API aislada o un
Preview autorizado para carga.

Para el ensayo local, generar `dist` en dos checkouts limpios. En cada uno:

```sh
npm ci
node scripts/suppliers/generate-directory.mjs
node_modules/.bin/vite build
node_modules/.bin/vite build --ssr src/entry-prerender-ssr.tsx --outDir .prerender-ssr
node scripts/generate-prerendered-html.mjs
node scripts/suppliers/validate-built-directory.mjs
```

## Publicación manual y rollback

1. Registrar la URL del deployment estable y la del candidato. Pasar los
   controles de build y revisión editorial con el catálogo de 1.000 fichas.
   Confirmar el origen y el token de la API en Vercel, sólo en servidor.
2. En el candidato verificar el proxy público, búsqueda por RUT, filtros y
   navegación. Medir tráfico repetido y a slugs distintos en el entorno de
   despliegue. Guardar headers de caché, verificar que HTML retenido resuelva
   su JavaScript y verificar la tasa de 503 con la carga esperada.
3. Promover el deployment candidato sólo tras pasar las verificaciones.
   Ejecutar `node scripts/suppliers/verify-production.mjs` desde el commit
   publicado. Comparar búsquedas, sitemaps, canonical y cobertura de URLs.
4. Ante fallos de búsqueda, assets ausentes o regresiones de SEO, restaurar
   el deployment estable completo desde Vercel. Verificar `/proveedores`,
   `/proveedores/pagina/2`, una ficha por URL canónica y búsqueda estática
   desde ese deployment. Usar la verificación del commit restaurado.
   Registrar qué deployment quedó activo y el resultado.
