# Directorio público: contrato de mantenimiento

El directorio es una selección editorial de entidades jurídicas con información
pública. No es una exportación del maestro de proveedores de clientes.

## Promoción

1. Preparar `config/supplier-profiles.json` con fuentes primarias verificables.
2. Confirmar identidad jurídica, RUT/DV, marca/sociedad, ausencia de conflictos,
   finalidad pública y exclusión de datos personales, bancarios y operacionales.
3. Registrar una aprobación exacta en `config/supplier-approvals.json`, con SHA256
   sobre JSON.stringify del registro. No hacerlo automáticamente en build.
4. Revisar el diff contra el manifiesto de release y actualizarlo deliberadamente.
   Toda expansión masiva exige revisión editorial humana del lote y sus conflictos.
5. Generar, probar, revisar las fichas modificadas en móvil y escritorio, construir
   y verificar HTTP/HTML/SEO antes y después del deploy.

`auditDirectory` pone en cuarentena ambos registros de un RUT duplicado, registros
no aprobados, personas naturales, información desconocida, fechas inválidas,
fuentes inseguras y contenido distinto del aprobado. El build falla si hay una
sola cuarentena: no publica parcialmente un archivo ambiguo.

## Salida pública

Cada ficha produce HTML y un JSON independiente. El cliente solo importa un
manifiesto compacto y 25 resultados iniciales. Los filtros consultan la API
paginada. Los perfiles completos quedan fuera del bundle de búsqueda. Ver
[el procedimiento de búsqueda](supplier-directory-search.md).
Los JSON auxiliares tienen X-Robots-Tag noindex; las fichas HTML tienen canonical,
Organization de la entidad y fuentes visibles. No hay rating ni relación de
partnership inferida.

El sitemap general conserva las URLs; además se genera una familia de sitemaps
de proveedores por lotes de 2.000, bajo 50 MB por archivo. Lastmod corresponde a
una revisión sustantiva, nunca a Date.now() del build.

## Retirada, corrección y rollback

El contacto de corrección está en cada ficha. Solicitar fuente pública y mantener
la solicitud privada. No pedir facturas, documentos personales o datos bancarios.
Ante un conflicto serio, retirar perfil, aprobación y rutas/registro editorial en
el mismo cambio; verificar que el build no conserve el JSON antiguo. El generador
solo limpia artefactos JSON generados dentro de public/supplier-data.

Para revertir un lote, recuperar los archivos curados y aprobaciones del commit
anterior mediante otro commit revisado. El rebuild reproduce los artefactos.
No restaurar un JSON público aislado dejando el HTML o sitemap incoherente.

## Antes de escalar

Medir primero el build real con el catálogo vigente y luego la entrega local
sintética por tamaño. Ejecutar desde la raíz con las dependencias instaladas:

```sh
/usr/bin/time -v npm run build
du -sh dist
node_modules/.bin/vite build --ssr scripts/suppliers/benchmark-entry.tsx --outDir dist-ssr
for size in 1000 10000 30000; do
  node scripts/suppliers/benchmark.mjs dist-ssr/benchmark-entry.js "$size" || break
done
```

Cada tamaño usa un proceso separado. Mide generación de artefactos de
directorio, render de ficha y metadatos, escritura en disco temporal, bytes
lógicos y pico RSS. Conserva estructura y longitud aproximada de las fichas
vigentes, con identidades sintéticas. El benchmark no ejecuta el build completo
a 30k ni mide límites de Vercel. La guarda de 1.000 sigue activa.

Medición local del 10-12-2026 (Node 24.11.0, Vite 5.4.20, temporal en
tmpfs). Una corrida por tamaño, con otras validaciones locales en paralelo.

| Fichas | Tiempo total | Pico RSS | Bytes de salida | Archivos |
| ---: | ---: | ---: | ---: | ---: |
| 1.000 | 13,98 s | 191 MiB | 85.728.936 | 2.045 |
| 10.000 | 87,23 s | 295 MiB | 857.727.807 | 20.441 |
| 30.000 | 282,82 s | 406 MiB | 2.574.280.532 | 61.321 |

La salida medida incluye fragmentos de ficha con metadatos y JSON del
directorio. El build del sitio con el catálogo vigente produjo 1.116 rutas
prerenderizadas y aproximadamente 146 MiB en `dist`. El gate editorial quedó
bloqueado por revisiones vencidas de comparativas. La validación independiente
del HTML de las 1.000 fichas pasó.

Perfilar sólo un export autorizado que proyecte desde origen `rut`,
`legalName`, `activity`, `commune`, `region` y, cuando existan, `name`
y `website` pública corporativa verificada. Formato JSON, arreglo de objetos
con valores texto o null. No usar volcados de tenants.

```sh
node scripts/suppliers/profile-candidates.mjs /ruta-privada/candidatos.json
```

El resultado se limita a conteos. `present` y `complete` cuentan RUTs
únicos válidos sin conflicto en campos obligatorios. Dividir cada conteo por
`uniqueRut` para reportar cobertura conservadora sobre el universo válido.
`complete` mide presencia de campos. Antes de publicar, verificar origen
oficial, identidad jurídica, utilidad y privacidad. Un RUT con versiones
distintas de los campos obligatorios queda fuera de la completitud hasta
resolver el conflicto, incluso cuando una versión sólo tiene campos vacíos.

No promover más de 1.000 fichas sin revisión de arquitectura: búsqueda por
prefijo/categoría bajo demanda, caché y generación incremental del HTML por hash,
presupuesto de despliegue y medición de interacciones en dispositivos móviles.
El índice actual es adecuado para el piloto; un benchmark rápido no elimina
estos requisitos. La siguiente ampliación debe aportar demanda y utilidad propia
por ficha, no texto intercambiable a escala.

Pruebas: `node --test scripts/suppliers/directory.test.mjs`; `npm test`;
`npm run build`; `npm run validate:seo`; `npm run validate:discovery`.
