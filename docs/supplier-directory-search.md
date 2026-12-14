# Búsqueda del directorio

El listado inicial y sus páginas sin filtro conservan HTML y enlaces
prerenderizados. Una búsqueda envía al servidor sólo los filtros y la
página solicitada. El navegador recibe hasta 25 entradas y el total.
Las fichas mantienen sus URLs y su HTML estático. El frontend no solicita
fragmentos con el índice completo.

## API

- `GET /api/suppliers/search?q=colun&page=1&category=&region=&limit=25`
  devuelve `{ entries, total, page, limit }`. Admite texto, RUT con o sin
  puntuación, abreviados por prefijo, nombre, razón social y alias. Los
  filtros de rubro y región usan las etiquetas exactas del catálogo.
- `GET /api/suppliers/:slug` devuelve la proyección pública del catálogo.
  El slug `search` está reservado para la búsqueda.
- El servicio exige `Authorization: Bearer …`. Responde 400 ante parámetros
  inválidos, 404 ante una ficha ausente y 503 ante indisponibilidad de
  PostgreSQL. Las respuestas no se cachean.

El navegador llama al proxy de Vercel del mismo origen. Configurar
`SUPPLIER_API_ORIGIN` y `SUPPLIER_API_TOKEN` sólo en Vercel del lado
servidor. El backend usa el mismo token y autentica en PostgreSQL con
`supplier-directory-reader`. El proxy mantiene el secreto fuera del
bundle. El servicio usa un pool de hasta cinco conexiones por réplica.

## Puesta en marcha

1. Desde un runner en la VNet aplicar
   `scripts/suppliers/catalog/migrations/20261211113729_index_directory_search.sql`
   a `supplier_directory` con un administrador Entra y
   `psql -X -v ON_ERROR_STOP=1 -f`. En Azure, incluir `pg_trgm` en
   `azure.extensions` preservando extensiones autorizadas previamente.
   El índice GIN atiende texto normalizado. Los índices B-tree atienden
   prefijos de RUT, slugs y filtros.
2. Construir la imagen desde `services/supplier-directory`. Ejecutarla en
   Azure Container Apps con una subred dedicada de la VNet del catálogo
   delegada a `Microsoft.App/environments`. Usar ingreso externo HTTPS,
   puerto 8080, con PostgreSQL accesible sólo por la red privada. Asignar la
   identidad existente `supplier-directory-reader` y configurar
   `AZURE_CLIENT_ID` con su client ID.
3. Configurar `PGHOST=ruka-supplier-directory-clc.postgres.database.azure.com`,
   `PGUSER=supplier-directory-reader`, `PGDATABASE=supplier_directory` y
   `SUPPLIER_API_TOKEN` como secreto de Container Apps. La aplicación
   obtiene un token Entra temporal y verifica TLS contra el nombre del
   servidor. No configurar un password de base de datos.
4. Probar búsqueda y detalle en el servicio antes de publicar el frontend.
   Configurar el mismo secreto y el origen HTTPS en Vercel. Comprobar
   búsqueda, filtros y navegación a una ficha. Verificar
   `/proveedores` y `/proveedores/pagina/2` con curl.
5. Un rollback del frontend restaura los artefactos de búsqueda estática
   con el build de la revisión anterior. Mantener el catálogo y sus
   índices durante el rollback. Conservar la medición y retirar sólo
   recursos temporales.

## Recursos Azure

La API usa `ca-supplier-directory-clc` en el entorno
`cae-supplier-directory-clc`, grupo `rg-ruka-supplier-directory-clc`.
La subred de Container Apps ocupa `10.243.0.64/27`.
`rukasupplierdirectorybrs` aloja únicamente la imagen. Se usa Brazil South
porque ACR Tasks no admite builds en Chile Central. Container Apps y
PostgreSQL permanecen en Chile Central.

La revisión usa el digest de la imagen. El secreto `api-token` está en
Container Apps. Al preparar Vercel, transferirlo por un canal de secretos
sin mostrarlo en logs ni añadirlo al repositorio. Configurar las variables
de Vercel antes de promover el frontend.

## Validación del 11 de diciembre de 2026

La revisión `ca-supplier-directory-clc--0000001` respondió el detalle,
búsquedas por RUT y alias, filtros combinados, paginación y errores 400,
401 y 404. En 40 búsquedas HTTPS calientes sobre el catálogo de 1.000
fichas se midió p50 de 66,3 ms y p95 de 74,6 ms desde el equipo de prueba.
La primera consulta autenticada tras promover la revisión devolvió 503.
La siguiente validación pasó después de comprobar Entra y TLS desde el
contenedor. No se ha caracterizado el arranque en frío ni la concurrencia.

El frontend requiere publicación manual con sus variables de Vercel.
No hay medición extremo a extremo a través del proxy de Vercel.

## Local

```sh
npm ci
npm ci --prefix services/supplier-directory
npm run build:supplier-poc
PGBIN=/usr/lib/postgresql/17/bin bash scripts/suppliers/catalog/test-postgres.sh
```

Para probar en navegador sin configurar una base a mano, ejecutar desde la
raíz del repo después de instalar dependencias:

```sh
npm ci --prefix services/supplier-directory
PGBIN=/usr/lib/postgresql/17/bin bash scripts/suppliers/catalog/test-postgres.sh --serve
```

Este modo crea PostgreSQL temporal, importa el catálogo base y conecta
Vite con la API usando un token local aleatorio. Abrir
http://127.0.0.1:8081/proveedores?q=colun. El puerto 8081 permite mantener
otra sesión de Vite en 8080. Al presionar Ctrl+C se retiran los dos
servidores y se elimina el clúster temporal.

Para explorar manualmente, aplicar las migraciones e importar las fichas
en un PostgreSQL de desarrollo dedicado. Iniciar el servicio con las
variables libpq del rol lector y un token local. Luego iniciar Vite con el
mismo token para su proxy.

```sh
# Terminal 1, con PGHOST, PGUSER, PGDATABASE y credenciales locales
SUPPLIER_API_TOKEN=prueba-local HOST=127.0.0.1 PORT=8787 npm start --prefix services/supplier-directory
# Terminal 2
SUPPLIER_API_TOKEN=prueba-local SUPPLIER_DEV_API_ORIGIN=http://127.0.0.1:8787 npm run dev -- --host 127.0.0.1
```

Abrir http://127.0.0.1:8080/proveedores?q=colun. Debe verse una lista
filtrada con el enlace a la ficha original de Colun. Detener los procesos
al terminar.
