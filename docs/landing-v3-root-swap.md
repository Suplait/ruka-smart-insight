# Landing nuevo: de `/v3` a la raíz

El landing nuevo (`src/pages/V3.tsx`) se publica en dos fases.

- **Fase A (cerrada).** Vivió en `/v3`, prerenderizado completo, con
  `noindex, nofollow, noarchive` en la meta y en la cabecera `X-Robots-Tag`,
  sin JSON-LD y fuera del sitemap.
- **Fase B (aplicada en el código, diciembre de 2026).** Reemplaza a la portada
  en `https://www.ruka.ai/`, indexable y con datos estructurados. `/v3` redirige
  a `/` conservando la query. La tabla «Cambios del PR» está hecha, con dos
  diferencias: el H1 es «Agentes de IA que cuidan el margen de tu negocio.» (sin la marca;
  la marca queda en el title) y `LandingV2` ya se borró junto con
  `landingV2Seo.json`, `LandingV2Seo.tsx` y `src/components/landing-v2/`.
  Siguen pendientes las tareas manuales de «Antes de empezar», «Publicación» y
  «Verificación».

## Tracking hacia el self-onboarding

- Los botones apuntan a `https://onboarding.ruka.ai/selfonboarding`, no a la
  raíz del host: su redirección (`routes.rb` de ruka_v3) descarta la query y con
  ella `stage`, `objective`, UTMs y click ids.
- Cada enlace lleva las UTMs y un click id (`gclid`, `gbraid`, `wbraid`,
  `fbclid` o `msclkid`) de la URL actual o, si el visitante ya cambió de
  página, del registro de atribución (`ruka_lead_attribution_v1`) o del store
  de UTMs. `buildPortalUrl` en `src/utils/v3Onboarding.ts`.
- `trackV3Exit` espera a que GTM procese `v3_cta_click` (`eventCallback`, como
  máximo 1 s) antes de salir: el contenedor se carga con la primera interacción
  y sin esa espera un clic inmediato se perdería.
- En ruka_v3, el GTM del portal depende de `GTM_CONTAINER_ID` en el entorno.

La portada actual solo posiciona por marca. El cambio no debe perder nada de
eso: URL y canonical, la marca en el title y en el H1, los `@id` del grafo,
la pregunta «¿Qué es Ruka.ai?», los 25 destinos internos, el ancla `#precios`,
las direcciones y redes del pie y al menos 1.000 palabras visibles.

## Dónde vive cada cosa

| Qué | Archivo |
|---|---|
| Contrato SEO de la página (ruta, H1, H2 por sección, 25 destinos, enlaces de cuerpo, FAQ literal, cadenas prohibidas, mínimo de palabras) | `src/content/v3/seoContract.json` |
| Reglas que aplican el contrato a un HTML | `scripts/v3-landing-rules.mjs` |
| Metadatos de la raíz y constructor del grafo JSON-LD | `src/content/v3/seo.ts` |
| Head de la raíz (Helmet), todavía sin montar | `src/components/seo/V3Seo.tsx` |
| Metadatos de la fase A | `src/content/internalRouteSeo.json` («/v3») |
| Estilos y chunk de la ruta en el `<head>` del prerender | `scripts/prerender-route-assets.mjs`, `routeEntries` en `src/entry-prerender-ssr.tsx` |
| Conteo de palabras visibles | `visibleWordCount()` en `scripts/seo-body-text.mjs` |
| Pruebas | `src/__tests__/v3{Prerender,Navigation,Seo,Performance}.test.tsx`, `scripts/prerender-route-assets.test.mjs` |

`validate-seo.mjs` y las pruebas leen el mismo contrato. Las reglas no nombran
la ruta: en la fase B se cambian `path` e `indexable` en el contrato y las
mismas afirmaciones pasan a proteger la portada.

## Decisiones tomadas

1. **Facturadores.** Bajo «Funciona con el SII y con tu facturador.» se nombran
   solo SII, Ingefactura, eBill, iDTECloud, DTEiGlobal y Facturacion.cl. Bsale,
   Toteat, Nubox y Defontana no se nombran en la portada; la respuesta a
   «¿Tengo que cambiar mi facturador?» es «No. Sigues emitiendo donde ya lo
   haces.»
2. **Prueba gratis.** No se afirma que sea «una por RUT»: ni en las preguntas
   ni en el JSON-LD. La oferta se escribe siempre «7 días gratis. Sin tarjeta.»
3. **Acceso de clientes.** «Entrar a Ruka» abre el portal. El footer añade
   «Clientes con subdominio», que abre el selector de subdominio existente.
4. **Agendar.** «Agendar 30 min» → `/register` es un enlace de texto (panel
   Producto, menú móvil y footer), no un botón.
5. **WhatsApp.** La portada no lleva botón flotante de WhatsApp.
6. **H1.** «Ruka: agentes de IA para tus compras.», en un solo nodo de texto y
   con la marca dentro.
7. **Ancla de planes.** `#precios` (antes `#planes`). No se crean alias
   `#trabajo` ni `#demo`: se reapuntan sus orígenes.
8. **Montaje.** El cliente sigue usando `createRoot`, no `hydrateRoot`: el
   prerender renderiza la página suelta, no `<App>`. El requisito es un montaje
   sin salto sobre un DOM geométricamente idéntico.

## Antes de empezar

- [ ] La fase A estuvo en producción el tiempo suficiente para revisarla y el
      dueño aprobó copy, preguntas e imagen social.
- [ ] **Línea base de Search Console exportada justo antes del cambio**: 28 y
      90 días, filtrada por `page = https://www.ruka.ai/` y desglosada por
      consulta. Un export de la propiedad de dominio no sirve: mezcla
      subdominios de clientes y sus consultas no traen página. Se guarda fuera
      del repositorio.
- [ ] `https://onboarding.ruka.ai` (destino de «Empezar gratis», con
      `?stage=` y `?objective=`) e `https://ingresa.ruka.ai` (destino de
      «Entrar a Ruka») responden en producción. Si alguno cambia, se ajusta con
      `VITE_SELFONBOARDING_URL` o `VITE_LOGIN_URL` en el build.
- [ ] Copia del HTML y de las cabeceras actuales de `/`.
- [ ] Release activo anotado: `readlink /var/www/ruka-smart-insight/current`.
- [ ] Línea base de Lighthouse de la raíz actual (móvil y escritorio, mediana
      de 5) en `docs/qa/`.
- [ ] `public/ruka-compras-costos-pagos-og.png` existe, es un PNG de 1200×630
      y pesa menos de 300 KB.
- [ ] La rama está al día con `origin/main`.
- [ ] `npm run build && npm run validate:seo && npm run validate:discovery &&
      npm test && npm run lint` y `deploy/azure/test.sh` en verde.
- [ ] `dist/index.html` pasa Rich Results Test y validator.schema.org.
- [ ] `/v3` prerenderizado iguala o mejora a `/` en Performance, LCP, CLS y TBT
      con el mismo arnés.

## Cambios del PR

| # | Archivo | Cambio |
|---|---|---|
| 1 | `src/content/v3/seoContract.json` | `"path": "/"`, `"indexable": true` |
| 2 | `src/pages/V3.tsx` | Renderiza `<V3Seo />` |
| 3 | `src/entry-prerender-ssr.tsx` | `"/": V3` en `pages`; `v3Path = "/"` sin el envoltorio `InternalRouteSeo`; `routeEntries` queda `{ "/": "src/pages/V3.tsx" }` |
| 4 | `src/App.tsx` | `/` → `<V3 />`. `/v3` → redirección que conserva search y hash (patrón `LegacyOneRedirect`). Quitar el import de `LandingV2` y revisar el fallback de carga de `/` |
| 5 | `src/content/internalRouteSeo.json` | Quitar «/v3» |
| 6 | `vercel.json` | Quitar el header y los dos rewrites de `/v3`. Añadir `{ "source": "/v3/:path*", "destination": "/", "permanent": true }` junto a `/v2`. No tocar `/precios` |
| 7 | `src/content/pageModified.json` | `/` = fecha del despliegue |
| 8 | `public/llms.txt` | Línea 1 intacta. Resumen e «Inicio» con el producto nuevo; conserva `https://www.ruka.ai/#precios` |
| 9 | `index.html` | Bloque SEO por defecto con title, description e imagen nuevos |
| 10 | `src/components/seo/ProductLandingPage.tsx` | `/#trabajo` → `/#tareas` |
| 11 | `src/pages/AboutUs.tsx` | Cita del H1 antiguo; `/#demo` → `/#tareas` |
| 12 | `src/components/MarketingWhatsAppButton.tsx` | Quitar `/` |
| 13 | `scripts/validate-seo.mjs` | Entrada `/` de `routes`: title y H1 nuevos. `offers` como arreglo de 3 Offer en CLP. Lista de href de la portada: la del contrato. Centinela `agentes de IA para tus compras` en lugar de «Tu empresa ya tiene los sistemas». Nuevas: redirect `/v3/:path*` → `/` y ausencia de `dist/v3/index.html` |
| 14 | `scripts/suppliers/verify-production.mjs` | Expresión del H1: `/agentes de IA para tus compras/` |
| 15 | `src/__tests__/seoBodyText.test.tsx`, `internalIndexability.test.tsx`, `pageLoading.test.tsx` | Apuntan a V3, a `src/content/v3/seo.ts` y a `faq.ts` |
| 16 | `scripts/organic-growth/safety-guard.mjs`, `docs/organic-growth/AGENT_PROMPT.md` | Protegen `src/pages/V3.tsx`, `src/content/v3/`, `src/content/siteNavigation.ts`, `src/components/v3/` y `src/components/seo/V3Seo.tsx` |
| 17 | `deploy/azure/test-http.mjs` | `/v3` → 301 a `/`; `/v3/?utm_source=test` → 301 a `/?utm_source=test`; `/` → 200 sin `x-robots-tag`. Quitar los 200 de la fase A |
| 18 | `src/utils/resourceJourney.ts` + `config/editorial-source-lock.json` | Opcional. Si cambia el texto, recalcular el `sha256` del lock en el mismo commit o `npm run build` aborta en su primer paso |

`LandingV2` queda sin ruta. No se reutiliza en otra URL (su SEO emite canonical
`/` e index); se borra en un PR posterior junto con `landingV2Seo.json`,
`LandingV2Seo.tsx` y `src/components/landing-v2/`.

Redirecciones resultantes: `/v3` y `/v3/*` → 301 a `/` conservando la query;
`/v2` → 301 a `/`; `/precios` → 301 a `/#precios`. La raíz no redirige.

## Publicación

1. En la VM, como root, desde el commit revisado: `sudo deploy/azure/install.sh`
   y `nginx -t`. Va **antes** del merge: `rules.conf` se genera ahí a partir de
   `vercel.json`, y en el orden inverso `/v3` daría 404 un rato.
2. Merge a `main`. El workflow «Azure landing» compila, valida y publica.
3. Confirmar `readlink /var/www/ruka-smart-insight/current` y los sondeos de
   origen.
4. Purgar el hostname `www.ruka.ai` en Cloudflare si el workflow no lo hizo.

## Verificación

- `curl -sL https://www.ruka.ai/`: 200, sin `x-robots-tag`, title y H1 nuevos,
  canonical `/`, robots index, un solo H1, JSON-LD parseable con 5 tipos y 10
  preguntas, los 25 href y la hoja `V3-*.css` enlazada.
- `/v3` → 301 a `/`. `/precios` → 301 a `/#precios`. `/v2` → 301.
- `/sitemap.xml` con el lastmod nuevo y sin `/v3`. `/llms.txt` actualizado.
  `/index.md` con las 6 tareas, los 5 pasos y las 10 preguntas.
- Comprobaciones de `AGENTS.md`: un perfil real de proveedor (200), uno
  inexistente (404), una búsqueda de proveedores (200) y `/webinar` (410).
- Search Console: inspeccionar `/`, pedir indexación y reenviar el sitemap.
  IndexNow con `npm run organic:indexnow`.
- Refrescar la imagen social en LinkedIn Post Inspector y en el depurador de
  Facebook.
- PageSpeed Insights de `/`.
- Seguimiento a 7, 14 y 28 días contra la línea base filtrada por página.

## Reversión

Inmediata si falla cualquier comprobación técnica. A evaluar a los 14 días,
filtrando `page = https://www.ruka.ai/`, si ocurre una de estas dos cosas:

- La suma de clics de las consultas navegacionales de marca («ruka ai»,
  «ruka.ia», «ruka ia», «ruka.ai», «rukai», «ruka login») cae más de 25 %
  frente a la línea base de 28 días.
- «ruka ai» deja la posición 1–2.

«ruka» a secas no es gatillo: su posición media mezcla el significado genérico
de la palabra.

Pasos:

1. Como `ruka-smart-insight` en la VM:
   `RUKA_ORIGIN_IP=127.0.0.1 bash release.sh <ID_ANTERIOR> --rollback`.
2. Purgar el hostname y repetir la verificación.
3. `git revert` del merge en `main`; si no, el siguiente push republica el
   landing nuevo.
4. La regla `/v3` → `/` puede quedarse.
5. Volver a pedir indexación.
