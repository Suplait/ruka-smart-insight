# Precios mayoristas de hoy

`/precios-mayoristas` muestra el precio diario de frutas y verduras en diez
mercados de Chile: una portada, una página por producto, una por mercado y una
con el método. Se actualiza sola en el servidor, sin compilar ni publicar el
sitio. Los textos públicos del método están en `/precios-mayoristas/datos`.

## Cómo funciona

1. Cada 20 minutos, de lunes a viernes por la mañana y la tarde, el servidor
   mira si ODEPA publicó un boletín nuevo. Suele salir entre las 10:00 y las
   10:40 de Chile.
2. `checks.mjs` revisa cada hoja. Una hoja con fecha futura, repetida del día
   anterior o cortada queda fuera. Un precio que se triplica o cae a un tercio
   espera a que otro día lo confirme.
3. `render.mjs` arma todas las páginas, su Markdown, los CSV y el sitemap.
   `store.mjs` las cambia de una vez. Quedan guardadas tres versiones.
4. Los viernes en la noche `--week` relee el archivo abierto de ODEPA, que
   corrige días pasados, y los precios de ferias y supermercados.

Si algo falla, el público sigue viendo las últimas páginas buenas con su fecha.
La página dice «Informado hoy» sólo cuando es cierto en la hora de Santiago.

| Dónde | Qué hay |
| --- | --- |
| `scripts/prices/` | Lectura de ODEPA, reglas, textos y páginas. Corre sólo con Node. |
| `src/prices/` | Estilos y comportamiento en el navegador, sin React. |
| `api/prices/download.js` | Entrega el CSV a cambio de un correo. |
| `.prices-frame.json` | Cabecera, pie y archivos del sitio. Lo escribe el build. |
| `shared/precios/` en el servidor | Historia, versiones y registro. No pertenece a ninguna publicación. |

Las páginas no cargan la aplicación React del sitio: ella no conoce estas rutas
y mostraría «no encontrada». Por eso los enlaces hacia aquí son `<a href>` o
llevan `outside: true` en `siteNavigation.ts`.

## La descarga a cambio de un correo

Los precios, el Markdown y la historia en gráficos siguen abiertos. Sólo el CSV
pide un correo, y sale por un único camino:

1. `render.mjs` deja los CSV en `versiones/<id>/csv`, fuera de la carpeta que
   sirve Nginx. No tienen dirección propia: `/precios-mayoristas/papa.csv` da 404.
2. El formulario del final de cada página (`download` en `layout.mjs`) manda el
   correo a `/api/prices/download`. Funciona sin JavaScript; con él,
   `src/prices/download.ts` lo resuelve ahí mismo y recuerda el correo en ese
   navegador.
3. `api/prices/download.js` revisa el correo: forma, errores de tipeo comunes,
   que el dominio reciba correo (DNS) y que no sea temporal. Admite 40 pedidos
   por hora desde una misma conexión.
4. La función de Supabase `price-download` guarda el correo, el archivo, la
   página, la fecha y la campaña en `price_downloads`, y avisa en Slack cuando
   el correo es nuevo. El archivo sale sólo si contestó que quedó guardado.

No usa la tabla `leads`: ahí cada fila inicia llamadas, tareas y conversiones.
Los eventos `v3_price_csv_open` y `v3_price_csv` llevan el archivo, nunca el correo.

Esta revisión no prueba que el correo sea de quien lo escribe, ni que la casilla
exista. Eso sólo lo prueba mandar el archivo. Cuando haya cómo enviar, pasa a
`createDownload` una función `mail({ to, name, csv })`: el archivo deja de salir
en la página y el formulario ya muestra «Te mandamos el archivo a tu correo».

### Instalarla

Hazlo **antes** de publicar la primera versión que la trae. `release.sh` sólo
revisa que la VM tenga la ruta y la clave, y si faltan vuelve a la publicación
anterior; no prueba Supabase. Por eso no te saltes el paso 3.

1. En Supabase, desde el commit revisado. Usa una clave nueva y larga, por
   ejemplo la que entrega `openssl rand -hex 32`:

   ```bash
   supabase db push --dry-run   # debe mostrar sólo 20261223120000_add_price_downloads
   supabase db push
   supabase secrets set PRICE_DOWNLOADS_TOKEN=<clave>
   supabase functions deploy price-download
   ```

2. En la VM, agrega la misma clave a `/etc/ruka-smart-insight/api.env` como
   `PRICE_DOWNLOADS_TOKEN=<clave>`. Luego, desde el checkout revisado:

   ```bash
   sudo deploy/azure/install.sh
   sudo systemctl restart ruka-smart-insight
   ```

3. Desde la VM, prueba el guardado completo: la función, la clave, la tabla y
   Slack. Debe responder `{"saved":true}` y llegar el aviso. Con otra respuesta,
   no publiques.

   ```bash
   clave=$(sudo sed -n 's/^PRICE_DOWNLOADS_TOKEN=//p' /etc/ruka-smart-insight/api.env)
   curl -sS https://rmxzryueysmzksmvpwpv.supabase.co/functions/v1/price-download \
     -H "Authorization: Bearer $clave" -H 'Content-Type: application/json' \
     -d '{"email":"<tu correo>","file":"hoy","page":"/precios-mayoristas"}'
   ```

4. Publica como siempre y purga en Cloudflare `/precios-mayoristas/*`: guarda
   los CSV antiguos hasta cuatro horas.
5. Descarga un archivo con tu correo y busca la fila en `price_downloads`.
   El límite por conexión usa la dirección del visitante que informa Cloudflare
   (`CF-Connecting-IP`), porque Nginx sólo ve las de Cloudflare.

### Ver los interesados y borrar a quien lo pida

En el editor SQL de Supabase:

```sql
select email, min(created_at) as primera, count(*) as descargas,
  array_agg(distinct file) as archivos, max(utm_source) as origen
from price_downloads group by email having bool_and(stopped_at is null) order by primera desc;

-- No quiere más mensajes. Vale aunque vuelva a descargar.
update price_downloads set stopped_at = now() where email = '<correo en minúsculas>';

-- Pide que lo eliminemos.
delete from price_downloads where email = '<correo en minúsculas>';
```

Si pide que lo eliminemos, busca también su correo en el canal de Slack donde
llegan los avisos y borra ese mensaje.

## Instalar la actualización

La primera publicación (`release.sh`) descarga la historia desde 2023, en unos
dos minutos. Después, con la cuenta `ruka-smart-insight`, agrega con
`crontab -e` estas dos líneas. El reloj del servidor está en UTC.

```cron
*/20 13-21 * * 1-5 /var/www/ruka-smart-insight/current/scripts/prices/run.sh /var/www/ruka-smart-insight/shared/precios >> /var/www/ruka-smart-insight/shared/precios/registro.log 2>&1
30 1 * * 6 /var/www/ruka-smart-insight/current/scripts/prices/run.sh /var/www/ruka-smart-insight/shared/precios --week >> /var/www/ruka-smart-insight/shared/precios/registro.log 2>&1
```

El archivo anual de ODEPA llega hasta el viernes anterior. Para no estrenar con
días de menos, lee después los boletines de esta semana que falten, del más
antiguo al más nuevo:

```bash
/var/www/ruka-smart-insight/current/scripts/prices/run.sh /var/www/ruka-smart-insight/shared/precios --bulletin <dirección del .xlsx>
```

Para recibir un aviso cuando falle, crea en GitHub la variable de repositorio
`PRICES_WATCH_ENABLED=1`. El flujo «Precios mayoristas al día» mira
`/precios-mayoristas/estado.json` cada día hábil a las 20:45 UTC. Si falla,
GitHub envía un correo.

## Cuando llega un aviso

1. Lee el campo `problema` de `estado.json` y las últimas líneas de
   `shared/precios/registro.log`.
2. «Hoja desconocida» significa que ODEPA cambió el nombre de un mercado o
   agregó uno. Agrégalo en `MARKET_NAMES` de `odepa.mjs`.
3. Si faltó un día, vuelve a leer su boletín:
   `run.sh <carpeta> --bulletin <dirección del .xlsx>`. Si ya pasó más de una
   semana, usa `run.sh <carpeta> --week`.
4. «La lectura semanal no termina» significa que el viernes falló `--week`.
   Córrelo de nuevo; los precios del día siguen saliendo mientras tanto.
5. Si los datos quedaron mal, `run.sh <carpeta> --seed` rehace la historia
   y conserva las páginas publicadas. El archivo anual llega hasta el viernes
   anterior: después lee con `--bulletin` los boletines de esta semana que
   falten, como en la instalación.

## Cambiar algo

- **Producto nuevo:** agrégalo a `catalog.mjs` con su referencia fija. Aparece
  solo cuando tiene datos suficientes.
- **Quitar o renombrar un producto:** no lo hagas sin más. Su página daría 404
  y `estado.json` lo avisa. Crea antes una redirección 301 y borra su registro
  de `datos/estado.json`.
- **Imágenes para compartir:** `node scripts/prices/social-images.mjs --store
  <carpeta con historia> <producto>`. Necesita Google Chrome.
- **Ver las páginas en tu computador:** compila el sitio y corre
  `node scripts/prices/update.mjs --store <carpeta> --seed`. Las páginas quedan
  en `<carpeta>/publicado/html`.
- **Pruebas:** `npx vitest run src/__tests__/prices*`. La prueba de
  publicación (`deploy/azure/test.sh`) usa una historia inventada y no llama a
  ODEPA.
