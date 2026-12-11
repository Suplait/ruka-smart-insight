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

## Carga inicial verificada en Azure

El 11 de diciembre de 2026 se cargó `2026-10-26-sii-1000` desde un runner
temporal en la VNet. Se repitió la importación para probar idempotencia.
La identidad lectora confirmó la igualdad de la proyección y el HTML
completo de las 1.000 URLs. También se comprobó que esa identidad carece de
permisos de lectura sobre auditoría y de escritura sobre proveedores.

Las identidades administradas son `supplier-directory-importer` y
`supplier-directory-reader`, en el grupo del catálogo. Sus logins
PostgreSQL tienen esos mismos nombres y pertenecen, respectivamente, a
`directory_importer` y `directory_reader`. El runner y su subred temporal
se eliminaron. Un nuevo runner debe estar en la VNet o tener una ruta
privada equivalente. Mantener PostgreSQL con acceso público deshabilitado.

Para reverificar la carga inicial, usar un checkout limpio y un runner con
Azure CLI, Node, npm y psql. Asignar al runner la identidad que corresponda.
Usar un directorio de configuración CLI temporal para cada identidad.
Autenticar con `az login --identity --client-id "$DIRECTORY_CLIENT_ID"` y
cargar el token sólo para el proceso que lo usa. Para el lector:

```sh
export PGHOST=ruka-supplier-directory-clc.postgres.database.azure.com
export PGDATABASE=supplier_directory PGUSER=supplier-directory-reader
export PGSSLMODE=verify-full PGCONNECT_TIMEOUT=10
export PGSSLROOTCERT=/etc/ssl/certs/ca-certificates.crt
npm ci
npm run build:supplier-poc
PGPASSWORD="$(az account get-access-token --resource-type oss-rdbms --query accessToken -o tsv)" \
  node scripts/suppliers/catalog/verify.mjs
```

Para comprobar idempotencia, iniciar sesión con la identidad importadora,
usar `PGUSER=supplier-directory-importer` y ejecutar
`node scripts/suppliers/catalog/import.mjs` con su propio token. Al terminar,
retirar la sesión y el runner temporal. No renovar permisos de los roles.

## Encargar a un agente una nueva carga

La importación actual acepta exactamente el release inicial de 1.000 fichas.
Para preparar un lote nuevo, seguir el
[procedimiento de ampliación](supplier-directory-expansion.md). La entrega
pública de nuevas fichas sigue pendiente. La aprobación o carga privada de un
lote candidato no lo hace visible en el directorio.

1. **Fijar el lote y su procedencia.** Registrar fuente autorizada, fecha,
   identificador de lote, tamaño y responsable. Exportar desde origen sólo
   RUT, razón social, nombre comercial, giro, comuna, región y web pública
   corporativa verificada. Guardar el export fuera de Git. Excluir facturas,
   montos, frecuencias de compra, vínculos con clientes, datos bancarios y
   correos personales.
2. **Perfilar y resolver conflictos.** Ejecutar
   `node scripts/suppliers/profile-candidates.mjs /ruta-privada/candidatos.json`.
   Informar válidos, duplicados, conflictos y completitud. Contrastar RUT y
   slug con el catálogo vigente. Conservar literalmente todo slug publicado.
   Un RUT con datos incompatibles, un slug ocupado o una identidad con
   evidencia insuficiente queda pendiente de revisión.
3. **Preparar un release revisable.** Verificar identidad jurídica, giro,
   ubicación y utilidad concreta. Registrar la fuente y las huellas del
   manifiesto y de cada ficha. Presentar altas, cambios y exclusiones al
   responsable para aprobación exacta. Ver
   [contrato editorial](supplier-directory-maintenance.md).
4. **Ensayar la ampliación.** Antes de habilitar la publicación, probar en
   un destino aislado que la promoción aplica el manifiesto en una transacción, conserva
   las 1.000 filas y slugs anteriores, rechaza cambios no aprobados y se puede
   repetir sin duplicar ni alterar datos. Verificar con el rol lector el
   conjunto completo de RUT y slugs y la paridad del HTML previo.
5. **Cargar y comprobar.** Usar la identidad importadora desde un runner
   privado. Verificar con la identidad lectora el incremento exacto, las
   URLs anteriores y nuevas, el HTML y los sitemaps correspondientes. Dejar
   registrados release, huellas, conteos, resultados y URL de verificación.
   Si hay discrepancias, detener la publicación y conservar la evidencia.
6. **Publicar por etapas.** Aplicar el plan de expansión aprobado y medir
   errores de rastreo y uso de Azure tras cada lote. Retirar todos los
   recursos temporales al terminar.

Para lotes nuevos, mantener vigente el límite del importador inicial. El
camino de ampliación debe tener sus propias pruebas de replay, conflictos,
concurrencia y rollback antes de usar datos reales.
