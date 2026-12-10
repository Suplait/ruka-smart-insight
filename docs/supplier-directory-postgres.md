# Catálogo PostgreSQL del directorio

Fase 2 parte del release editorial `2026-10-26-sii-1000`. La prueba en
Vercel Preview se difirió por decisión del usuario. Caché, revalidación y
retirada en la CDN siguen pendientes de validación.

## Azure

Flexible Server `ruka-supplier-directory-clc`, en el grupo
`rg-ruka-supplier-directory-clc`. La VNet dedicada usa
`10.243.0.0/24` y la subred PostgreSQL delegada usa `10.243.0.0/27`.
La zona DNS vinculada es
`supplier-directory.private.postgres.database.azure.com`.
El acceso SQL requiere conectividad privada desde esa red y Microsoft Entra.
Usar TLS con `PGSSLMODE=verify-full` y una cadena de confianza instalada.

La talla inicial B2s tiene 2 vCPU y 4 GiB. Azure también ofrece D2ds v5
(2 vCPU, 8 GiB) en Chile Central. Medir carga y créditos de CPU antes de
cambiar de talla en la fase de búsqueda.

## Migración e importación

1. Desde un runner con ruta privada, conectar como administrador Entra a
   `supplier_directory` y aplicar
   `scripts/suppliers/catalog/migrations/20261210201549_create_directory.sql`
   con `psql -X -v ON_ERROR_STOP=1 -f`.
2. Crear dos logins Entra con `pgaadauth_create_principal_with_oid` desde
   `postgres`. Conceder exclusivamente `directory_importer` al importador
   y `directory_reader` al lector. Usar identidades separadas y tokens de corta
   duración fuera del repositorio.
3. Configurar `PGHOST`, `PGDATABASE=supplier_directory`, `PGUSER` y las
   credenciales del importador. Ejecutar desde la raíz
   `node scripts/suppliers/catalog/import.mjs`. Repetir para comprobar que el
   destino coincide con la proyección y sus huellas.
4. Preparar el renderer con `npm run build:supplier-poc`. Cambiar al login
   lector y ejecutar `node scripts/suppliers/catalog/verify.mjs`.

La importación exige las 1.000 aprobaciones, sus huellas por ficha y la
huella global. Conserva los slugs literales. Las siete fichas sin comuna y
región conservan NULL. Una base cargada sólo admite una verificación
idempotente del mismo contenido. Un destino parcial o divergente falla.

La vista de lectura expone la proyección pública. Las huellas de auditoría
quedan fuera de la vista. Los textos y fuentes editoriales permanecen en el
artefacto aprobado. La verificación combina la proyección SQL con ese
artefacto y compara el HTML completo y los metadatos de cada ficha usando
el mismo renderer. El sitio sigue entregando el prerender vigente.

## Validación local

```sh
npm ci
npm run build:supplier-poc
PGBIN=/usr/lib/postgresql/17/bin bash scripts/suppliers/catalog/test-postgres.sh
```

El test usa un clúster temporal por socket Unix. Comprueba importación
repetida, 1.000 RUT y slugs únicos, paridad de HTML, permisos separados y
rechazo de divergencias. Detiene y elimina el clúster al terminar.
