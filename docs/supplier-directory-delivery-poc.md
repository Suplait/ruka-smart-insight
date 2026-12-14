# PoC de entrega del directorio

La prueba usa 20 fichas con aprobación vigente y el mismo componente de
producción. Las rutas de prueba viven bajo `/proveedores-poc/:slug`, quedan
fuera del sitemap y responden con `X-Robots-Tag: noindex, nofollow`. Cada
ficha conserva el canonical de `/proveedores/:slug`. Las fichas vigentes
siguen entregándose como HTML estático. No activar la PoC en el proyecto
productivo.

## Reproducción local

```sh
npm ci
npm run build:supplier-poc
node scripts/suppliers/poc/preview.mjs
```

Abrir http://127.0.0.1:4173/proveedores-poc/bidfood-chile. La ficha debe mostrar
nombre, razón social, RUT, actividades y fuentes, con el diseño vigente.
El servidor local confirma las revisiones desde una simulación en memoria.
Detenerlo con Ctrl+C.

```sh
curl -si http://127.0.0.1:4173/proveedores-poc/bidfood-chile
node --test scripts/suppliers/poc/*.test.mjs
npm test -- src/__tests__/supplierInteraction.test.tsx
node scripts/suppliers/poc/compare.mjs
```

Se comprobó con curl el HTML con título, descripción, canonical y JSON-LD
antes de ejecutar JS. Se revisó la ficha en Chrome a 390 y 1.280 px.
La prueba SPA navega entre dos fichas y entrega tarde la respuesta
anterior para comprobar que el perfil visible no se mezcle.

## Comparación local

Una corrida Node 24 de 20 fichas produjo 1.818.912 bytes de HTML.
Renderizar los documentos bajo demanda tomó 432 ms en total. Escribir
ese mismo HTML tomó 32 ms y leerlo de vuelta tomó 17 ms. Regenerar
un documento tomó 18 ms. La salida archivada coincide byte a byte.
El costo de generar se paga en la escritura inicial o al actualizar la ficha.
Estos tiempos excluyen red, cold start de Vercel y distribución CDN.

## Validación pendiente en Vercel Preview

Usar un proyecto de prueba separado, sin alias público, configurado con
`npm run build:supplier-poc` como build command y `dist` como output.
La función requiere `VERCEL_ENV=preview` y `SUPPLIER_POC_ENABLED=1`.
Configurar `SUPPLIER_POC_UPSTREAM` con el origen HTTPS de un backend de
prueba y `SUPPLIER_POC_TOKEN` como secreto del servidor. El backend simulado
puede devolver las revisiones de `.supplier-poc/sample.json` por slug.

`GET /api/suppliers/:slug` lleva `Authorization: Bearer …` y espera JSON
`{ slug, state: "active", revision }` o `{ slug, state: "withdrawn" }` con
HTTP 200. El deadline es de 1,5 s. Un error de transporte, timeout, 404 del
upstream o respuesta incoherente se trata como indisponibilidad.

1. Tomar dos muestras consecutivas con curl y guardar estado, cuerpo y
   `x-vercel-cache`. Confirmar cache caliente y revalidación entre los 30 y
   120 segundos. La función envía `Vercel-CDN-Cache-Control` para HTML activo.
2. Calentar la primera ficha, simular timeout y probar primero esa ficha
   y luego una segunda sin calentar. La primera debe conservar su HTML
   mientras exista una copia vigente. La segunda debe responder 503 con
   `Retry-After` y contenido visible.
3. Volver a habilitar el backend, calentar la ficha y marcarla retirada.
   Medir hasta observar HTTP 410 desde el mismo punto de presencia, sin
   `Pragma: no-cache`, y comprobar después desde un segundo punto. Verificar
   que la navegación SPA retire la ficha y que una caída posterior no
   recupere su HTML en instancias que observaron la baja.
4. Comparar rendimiento extremo a extremo con un HTML generado
   incrementalmente. Usar las mismas fichas y el mismo bundle.

El fallback local dura hasta 120 s por instancia desde una validación
correcta. Las respuestas stale, JSON, 410 y 503 usan `no-store`. La baja
observada borra el fallback de la instancia y bloquea respuestas anteriores
en vuelo. El vencimiento previsto de CDN y la efectividad de la baja
entre instancias y puntos de presencia requieren medición en Preview.
El paso a Fase 2 queda bloqueado hasta que esas pruebas pasen.
