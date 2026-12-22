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
| `.prices-frame.json` | Cabecera, pie y archivos del sitio. Lo escribe el build. |
| `shared/precios/` en el servidor | Historia, versiones y registro. No pertenece a ninguna publicación. |

Las páginas no cargan la aplicación React del sitio: ella no conoce estas rutas
y mostraría «no encontrada». Por eso los enlaces hacia aquí son `<a href>` o
llevan `outside: true` en `siteNavigation.ts`.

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
