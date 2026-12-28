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

### Primer lote de expansión en Azure

El lote `sii-2026-11-expansion-01` contiene 1.000 fichas aprobadas. Se
cargó en stage en `supplier_directory` y se repitió la carga para
comprobar idempotencia. La huella aprobada es
`67643a112b48a60340eca0dda5948c6acb2ad25d442bd98f237e5f2da5a49ddd`.

El artefacto de build se aloja en la cuenta Blob `strukasupplierclc`,
grupo `rg-ruka-supplier-directory-clc`, región Chile Central. La cuenta
tiene deshabilitados el acceso público a blobs y las claves compartidas.
Una identidad con `Storage Blob Data Contributor` puede crear el
contenedor privado `approved-releases` y cargar el JSON aprobado con
`az storage blob upload --auth-mode login --overwrite false`. Guardar
el JSON como `sii-2026-11-expansion-01.json`, separado de los exports
de candidatos y borradores.

El 14 de diciembre de 2026 se publicó el artefacto del CI `49402622445`
en el release `sii-2026-11-expansion-01-49402622445-readable`. El release
anterior para rollback es `10fb17584de4ae9d3d5ad49aeb0955bf888d27a0`.
El job temporal en `cae-supplier-directory-clc`, con identidad
`supplier-directory-importer`, validó la entrega pública de las 1.000
fichas y confirmó su activación. El sitemap público enumeró 2.000 fichas
y la búsqueda por `76289587-0` devolvió
`comercial-el-manio-limitada-762895870`. Antes de revertir a un release
que carezca de este lote, retirar el lote de búsqueda como se indica abajo.

El build se autentica en Azure por OIDC con la identidad
`supplier-directory-ci-reader` en el grupo del catálogo. Tiene
`Storage Blob Data Reader` sobre el contenedor `approved-releases`.
Las variables `SUPPLIER_AZURE_CLIENT_ID` y `SUPPLIER_AZURE_TENANT_ID`
identifican la aplicación y el tenant en GitHub Actions. La credencial
federada usa el emisor `https://token.actions.githubusercontent.com`,
la audiencia `api://AzureADTokenExchange` y el sujeto
`repo:Suplait/ruka-smart-insight:ref:refs/heads/main`. Para probar
una rama, agregar una credencial con su referencia exacta y retirarla
al terminar. El acceso de build es independiente de las credenciales del
servicio Node y de las identidades PostgreSQL.

### Secuencia de publicación

1. Aplicar la migración de activación `20261211210651_activate_directory_expansion.sql`
   desde la red privada. Mantener la identidad importadora para el stage y la
   activación. La identidad lectora sigue consultando las mismas vistas.
2. Preparar un plan privado fuera de Git. Usar una lista JSON de objetos
   `{ "file": "/ruta/al/lote.json", "sha256": "<huella aprobada>" }`.
   Incluir todos los lotes que ya están activos, además del nuevo lote.
   Las rutas relativas se resuelven desde el archivo de plan.
3. Ejecutar `npm run build:supplier-expansion -- /ruta/privada/plan.json`.
   El comando ejecuta el build vigente, valida las fichas aprobadas,
   agrega HTML y JSON al artefacto de entrega y regenera la familia de
   sitemaps. Conserva los perfiles originales y verifica que los assets
   referenciados existan en el build. No promover un build fallido.
4. Publicar según el [runbook de Azure](azure-landing.md). El workflow
   descarga el primer lote aprobado de Azure Blob con su identidad federada.
   El workflow fija el SHA-256 aprobado y
   falla si el lote no está disponible o cambia. Al agregar un lote,
   actualizar el paso de build para descargar e incluir todos los lotes
   aprobados que deban seguir publicados. Para un release manual usar el
   build del paso 3 y ejecutar las pruebas y el empaquetado de Azure.
   Registrar los releases estable y candidato, y comprobar que el sitio
   sirve las fichas y sus recursos. Los perfiles nuevos ya tienen destino
   público en este punto. El buscador los incorpora en el paso siguiente.
5. Desde un runner autorizado en la VNet y con la identidad importadora, ejecutar
   `node scripts/suppliers/catalog/activate-expansion.mjs /ruta/privada/lote.json "$APPROVED_SHA256"`.
   La activación comprueba HTML, JSON de navegación, canonical, JSON-LD,
   indexabilidad, huella y lastmod contra `www.ruka.ai`. El sitemap debe
   incluir también todos los slugs que ya están activos. Sólo entonces
   inserta los proveedores, su auditoría y el recibo en una transacción.
   El importador verifica otra vez que el stage coincide exactamente.
6. Verificar en la API y la interfaz pública que los nuevos RUT sean
   buscables y que las URLs anteriores sigan respondiendo. Registrar los
   resultados junto con el identificador y la huella del lote.

El generador `supplierSitemapFiles` divide las URLs en archivos de hasta
5.000 entradas y conserva el `lastmod` de cada ficha. El build base
mantiene 2.000 entradas por archivo. Las fichas que sólo están en stage
quedan fuera del inventario de producción.

## Retirada y expansión gradual

Para revertir un lote activo, usar
`node scripts/suppliers/catalog/withdraw-expansion.mjs /ruta/privada/lote.json "$APPROVED_SHA256"`
desde el runner privado. Se desactiva su visibilidad en búsqueda y detalle
de la API, conservando sus filas, RUT, slugs y auditoría. Después restaurar
el deployment anterior completo, con su HTML y sus sitemaps, como indica el
[procedimiento de rollback](supplier-directory-release.md). Verificar
también la retirada en web y caché. La retirada sigue disponible cuando
vence la revisión editorial. La reactivación exige volver a comprobar el
deployment y la aprobación vigente.

Promover en niveles de 2.000, 5.000, 10.000 y total publicable. Registrar
por lote la cobertura de URLs activas, estados HTTP, errores de rastreo e
indexación en Search Console, latencia y fallas del buscador, CPU y
créditos en Azure. Ante regresión, detener y conservar la evidencia.

## Validar candidatos de Ruka V3

La entrada de V3 es un arreglo JSON de hasta 500 candidatos. Cada fila
contiene el RUT canónico y la razón social, con giro y comuna opcionales.
El adaptador verifica la huella del archivo, el dígito verificador, el
umbral de 50 millones, la unicidad del RUT y los campos permitidos.
Solid Queue ejecuta el export de V3 los domingos a las 23:00
(America/Santiago), con `PUBLIC_DIRECTORY_EXPORT_ENABLED=1`. Configurar
`PUBLIC_DIRECTORY_CANDIDATES_CONTAINER_URL` en V3 como URL HTTPS de un
contenedor privado de Azure Blob con SAS de delegación de usuario,
acotada a creación y con expiración. Usar un contenedor separado de
`approved-releases`. El nombre de cada blob es el SHA-256 de sus bytes,
seguido de `.json`. El checkpoint de V3 avanza al confirmar la carga de
todos los blobs de la ventana. El primer envío cubre la última semana
con una hora de margen para transacciones en curso.

El bot de V3 requiere el ID de **#ruka-landing-fichas** en
`SLACK_CHANNEL_RUKA_LANDING_FICHAS` y acceso al canal. Reporta el total
recibido en el contenedor o el fallo al agotar los reintentos.

Descargar el blob desde el runner privado con identidad Azure y usar la
huella del nombre para validar el contenido. Para iniciar el cruce con
el registro oficial y omitir RUTs que ya existen en el catálogo, generar
el CSV privado con la conexión importadora de PostgreSQL:

```sh
umask 077
node scripts/suppliers/catalog/v3-candidates.mjs /ruta/privada/export.json "$SOURCE_SHA256" --exclude-published > /ruta/privada/candidatos-ruka.csv
```

Use el CSV en el flujo SII siguiente para obtener comuna, región y
actividades verificadas antes de preparar el borrador editorial. El
receptor informa en stderr los conteos de candidatos y RUTs existentes.

Tras la aprobación editorial, cargar el JSON sellado en
`approved-releases` y agregar su nombre y SHA-256 a
`config/supplier-expansion-releases.json`. Conservar todas las entradas
activas, ya que el siguiente release se construye a partir de ese plan.

Para promover, ejecutar **Azure landing** en `main` con `activate_batch`
igual al nombre aprobado. La activación optativa espera el despliegue y la
purga de caché configurada. Requiere
`SUPPLIER_EXPANSION_ACTIVATION_ENABLED=1`, el entorno protegido
`supplier-directory-activation` restringido a `main`, y un runner
`supplier-directory-importer` en la red privada con Azure CLI, jq y
libpq 17+. Configurar `SUPPLIER_IMPORTER_CLIENT_ID`, `SUPPLIER_PGHOST` y
`SUPPLIER_IMPORTER_PGUSER`. La identidad administrada requiere lectura del
contenedor de aprobaciones y el rol importador de PostgreSQL.

Para ejecutar la misma comprobación desde el runner privado tras un
despliegue manual:

```sh
node scripts/suppliers/catalog/process-approved-expansion.mjs /ruta/privada/lote.json "$APPROVED_SHA256"
```

El comando prepara el lote y ejecuta la verificación en vivo antes de
activarlo en PostgreSQL. Configurar el secreto `SLACK_TOKEN` del bot con permiso `chat:write` y
la variable `SLACK_CHANNEL_RUKA_LANDING_FICHAS` con el ID del canal. Si falla la entrega
pública, el lote queda en staging. Corregir la entrega y ejecutar el
mismo comando. El reporte cuenta nuevas altas una vez. Un fallo de
Slack se registra en el runner sin revertir la activación. Los lunes,
el mismo runner envía el total de altas activas publicadas la semana
anterior y el total de lotes pendientes en staging.

## Corte SII de noviembre de 2026

Con un CSV privado de una columna `rut` y un directorio con los tres ZIP
oficiales más `sources-manifest.json`, ejecutar:

```sh
python3 scripts/suppliers/catalog/enrich-sii-candidates.py /ruta/privada/candidatos-ruka.csv /ruta/privada/fuentes-sii
node scripts/suppliers/catalog/draft-sii-2025.mjs /ruta/privada/resultados/enriched.jsonl /ruta/privada/lote-borrador.json 2026-12-14 1000
```

El cruce verifica el SHA-256 de los tres ZIP contra el manifiesto. Procesa
los TXT tabulados por streaming. Excluye antecedentes ambiguos y escribe
resultados y motivos en un directorio privado. El adaptador conserva
la selección basada en SHA-256 de los RUT dada la misma fecha de entrada,
excluye RUT publicados y deriva slugs con sufijo RUT. Reutiliza las
categorías editoriales de sectores previamente clasificados de forma
inequívoca. Para los otros sectores usa «Otros servicios y actividades».
La ubicación corresponde al año comercial 2025. El lote omite dotación,
sitios, canales, fechas de inicio y fechas de actividad sin evidencia.
El borrador no incluye aprobaciones. Sellar el lote sólo después de la
revisión y guardar su SHA-256 aprobado según el procedimiento anterior.
