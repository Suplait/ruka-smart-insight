# Ampliación por lotes del directorio

El catálogo publicado parte de las 1.000 fichas del release
`2026-10-26-sii-1000`. El nuevo importador prepara lotes en tablas privadas.
Las fichas preparadas quedan fuera del buscador, las rutas y los sitemaps.
La ampliación requiere un export autorizado, revisión editorial y una
entrega pública validada para las nuevas fichas.

## Preparar un lote

1. Identificar la fuente autorizada y guardar su export fuera de Git. La
   extracción sólo admite RUT, razón social, nombre comercial, giro,
   comuna, región y web corporativa pública verificada. Excluir toda
   información de facturas, montos, relaciones con clientes, datos
   bancarios y contactos personales.
2. Ejecutar `node scripts/suppliers/profile-candidates.mjs /ruta/privada/export.json`
   y registrar conteos de RUT válidos, únicos, duplicados, conflictos y
   campos completos. Resolver conflictos con fuentes oficiales. Un RUT
   válido y un registro completo son condiciones de entrada para revisión.
3. Preparar perfiles en el formato editorial de `config/supplier-profiles.json`
   y aprobaciones con el contrato de `config/supplier-approvals.json`. Cada
   ficha nueva requiere actividad, comuna y región verificadas. Una web
   faltante es válida si la ficha cumple la revisión y el contrato.
4. Empaquetar fuera de Git un JSON único con estas claves exactas:

| Campo | Contenido |
| --- | --- |
| `version` | Número 1 |
| `id` | Identificador de lote, en formato slug |
| `sourceSha256` | SHA-256 del export autorizado |
| `profiles` | Entre 1 y 5.000 perfiles revisados |
| `approvals` | Una aprobación con SHA-256 exacto por perfil |
| `lastmod` | Objeto que vincula cada slug a la fecha ISO de su cambio sustantivo |

5. Recibir aprobación del SHA-256 del archivo completo. Ejecutar:

```sh
node scripts/suppliers/catalog/expansion.mjs /ruta/privada/lote.json "$APPROVED_SHA256"
```

El comando valida los bytes, el perfil, la aprobación y las fechas. Su
salida contiene identificador y conteo. La importación inicial conserva su
contrato de 1.000 perfiles y el validador de fichas conserva su contrato
editorial.

## Preparar en PostgreSQL

Aplicar `scripts/suppliers/catalog/migrations/20261211202325_stage_directory_expansion.sql`
como administrador desde la red privada. Usar la identidad importadora y
la configuración de conexión del [procedimiento PostgreSQL](supplier-directory-postgres.md).

```sh
node scripts/suppliers/catalog/expansion.mjs /ruta/privada/lote.json "$APPROVED_SHA256" --stage
```

El lote se registra en una transacción. Una repetición verifica el mismo
conjunto. Un ID de lote con bytes distintos falla. Un RUT o slug que colisiona
con una ficha publicada provoca rollback. Las tablas guardan la proyección
específica del catálogo, las huellas de origen y perfil, y el lastmod. El
lector público carece de acceso. Conservar el JSON editorial aprobado fuera
del servidor y de Git para generar y auditar la futura publicación.

## Ensayar la entrega del lote

Generar el bundle Vite y renderizar las fichas en un directorio nuevo,
fuera del checkout:

```sh
npm run build:supplier-poc
node scripts/suppliers/catalog/render-expansion.mjs   /ruta/privada/lote.json "$APPROVED_SHA256" /ruta/privada/ensayo-lote
```

El ensayo genera HTML, JSON de las fichas e inventario de slugs y fechas.
Comprueba canonical, título de ficha, descripción, RUT, JSON-LD y huella
del perfil embebido. Utiliza la plantilla y los assets de ese mismo
build. El inventario y los archivos del ensayo quedan fuera de `dist`.
Conservar el HTML y sus assets como una unidad al preparar un deployment.

## Publicación y seguimiento

Para promover un lote falta conectar su artefacto editorial al mecanismo
de entrega. Antes de habilitar altas en el buscador, verificar
HTTP 200, HTML semántico, canonical, JSON-LD y ausencia de cambios en las
URLs anteriores. La ruta del directorio debe enlazar sólo fichas servidas.
Conservar la identidad y el slug de todo RUT previo.

El generador `supplierSitemapFiles` divide un inventario de URLs publicadas
en archivos de hasta 5.000 entradas y conserva la fecha `lastmod` de cada
entrada. El build actual sigue produciendo el sitemap de las fichas
vigentes con su tamaño de 2.000. No cargar lotes privados al sitemap.

Una vez habilitada y validada la publicación de nuevas fichas, promover
en niveles de 2.000, 5.000, 10.000 y total publicable. Registrar por lote
la cobertura de URLs activas, estados HTTP, errores de rastreo e indexación
en Search Console, latencia y fallas del buscador, CPU y créditos en Azure.
Detener la ampliación si hay regresión de URLs, respuestas vacías, errores
del catálogo o latencia superior al objetivo. Usar el
[procedimiento de rollback](supplier-directory-release.md) para el frontend.
