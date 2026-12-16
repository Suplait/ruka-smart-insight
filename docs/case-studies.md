# Casos de éxito

Agrega una ficha TypeScript en `src/content/caseStudies/data/` con un `export default` que cumpla `CaseStudy`. El catálogo valida los slugs y expone solo los casos con `status: "published"`. Esos mismos casos alimentan el listado, el detalle, el prerender y el sitemap. Usa un slug único y una imagen social PNG de 1200 × 630 px cuando se requiera una imagen propia.

Antes de pasar una ficha a publicada, confirma con Editorial las cifras, las citas y el permiso de uso de nombres e imágenes. Registra la aprobación y sus fuentes en `config/editorial-publications.json`; el build bloquea rutas nuevas que no tengan registro. Las fichas importadas forman parte del código fuente: usa datos ficticios para borradores que aún no se puedan compartir.

Para validar, usa la versión de Node indicada en `mise.toml` y ejecuta `npm test` y `npm run build`. Comprueba el HTML de ambas rutas, su canonical, Open Graph, JSON-LD y presencia en el sitemap. Desde el listado, abre un caso con UTMs y verifica que el CTA los conserve al entrar a `/register`, sin enviar el formulario.
