# Publicación de www.ruka.ai en Azure

Origen Azure `20.118.243.185`. Nginx existente termina TLS en un vhost exclusivo.
El proceso Node se ejecuta como `ruka-smart-insight`, por socket Unix compartido
con `www-data`. Los sitios existentes siguen usando su configuración. Mise
instala la versión de Node de `mise.toml` bajo `/opt/ruka-smart-insight/mise`
y systemd usa esa instalación. Supabase, PostgreSQL y el servicio de búsqueda
conservan sus orígenes.

## 1. Preparar Cloudflare y certificados sin cambiar DNS

1. En la zona **ruka.ai → DNS → Records**, anota todos los valores actuales
   del registro `www`, incluidas las variantes A/AAAA si existen, estado
   proxied y el deployment estable en Vercel. Guarda la configuración de
   SSL, Origin Rules y Cache Rules actuales. Conserva el dominio conectado
   a Vercel durante el periodo de reversión.
2. Abre **SSL/TLS → Origin Server → Create Certificate**. Crea un certificado
   de Cloudflare Origin CA para `www.ruka.ai`. Transfiere certificado y
   clave al servidor mediante un canal privado. Copia como root a
   `/etc/ruka-smart-insight/origin.pem` y `origin.key`. Instala la raíz
   oficial correspondiente al certificado como `origin-ca.pem` en el mismo
   directorio. La raíz sirve a los probes directos de CI y a curl. No
   importes esa raíz al almacén global ni desactives la verificación TLS.
3. Haz que TCP 443 sea alcanzable desde Cloudflare y desde los IP de prueba
   autorizados. En una VM compartida, revisa primero el NSG y firewall de
   cada servicio. Cambiar una regla global de 443 puede afectar otros
   sitios. Mantén SSH acotado a los orígenes operativos. Certbot puede
   seguir gestionando los certificados de los otros vhosts.
4. Configura **SSL/TLS → Overview → Full (strict)** si todos los demás
   orígenes proxied de la zona ya cumplen. De lo contrario, aplica una
   **Configuration Rule** limitada a `http.host eq "www.ruka.ai"` con modo
   Full (strict), si está disponible. Verifica SNI y comportamiento TLS en
   Azure y Vercel. Evita reglas de Origin Host Header o puerto que sigan
   apuntando a Vercel tras el corte.

## 2. Preparar el origen

1. Ingresa con una sesión interactiva y ejecuta `sudo -v` allí. Usa un
   checkout de la rama revisada que sólo el administrador pueda modificar.
   Instala Mise por el método oficial en una ruta accesible a root,
   por ejemplo `/usr/local/bin/mise`. Comprueba `command -v mise` dentro del
   entorno sudo. Reutiliza el Nginx de la VM.
2. Crea `/etc/ruka-smart-insight/api.env` con modo 0600. Introduce
   `SUPPLIER_API_ORIGIN` (HTTPS) y `SUPPLIER_API_TOKEN` mediante un canal
   de secretos de servidor. Reserva el POC para un entorno preview.
3. Desde la raíz del checkout, ejecuta `sudo deploy/azure/install.sh`.
   Comprueba `sudo nginx -t` y
   `sudo systemctl status ruka-smart-insight nginx`. El script habilita un
   vhost y servicio propios. Nginx hace una recarga suave.
4. Crea una clave SSH dedicada para el pipeline. Instala sólo su parte
   pública en `/var/lib/ruka-smart-insight/.ssh/authorized_keys` con
   prefijo `restrict`. Usa permisos 0700 para el directorio y 0600 para el
   archivo, ambos de `ruka-smart-insight`. Esta cuenta no requiere sudo.
   Obtén la clave pública del host desde la sesión ya autenticada
   (`/etc/ssh/ssh_host_ed25519_key.pub`) y prepara la línea
   `20.118.243.185 ssh-ed25519 ...` de known_hosts.
5. En GitHub, crea el entorno `azure-landing` con acceso de despliegue
   limitado a main. Configura los secretos `AZURE_LANDING_SSH_KEY` y
   `AZURE_LANDING_KNOWN_HOSTS`. Habilita la variable de repositorio
   `AZURE_LANDING_ENABLED=1` cuando el servidor y acceso SSH para el runner
   estén listos. GitHub Actions compila, prueba con Nginx y publica al merge
   en main. Mantén la purga deshabilitada hasta el corte.
6. Para subir un candidato antes de publicar main, compila localmente con
   `mise exec -- npm ci` y `mise exec -- npm run build`. Genera
   `deploy/azure/package.sh /tmp/ruka-release.tar.gz`. Transfiere el
   artefacto y ejecuta `release.sh` como `ruka-smart-insight`, con un ID
   único, la ruta del origen en `RUKA_ORIGIN_IP=127.0.0.1` y el archivo
   comprimido por stdin. Conserva artefacto y commit para comparar.
   Los cambios futuros de Nginx o del supervisor requieren aplicar su
   configuración revisada en la VM antes de publicar dependencias de esa
   configuración. Una publicación normal de contenido y de handlers no
   reinicia servicios.

## 3. Probar Azure antes del corte

Usa la raíz pública de Origin CA en `origin-ca.pem` y el host canónico en
SNI y Host. El endpoint queda provisionalmente en origen directo mientras el
DNS de producción sigue sirviendo Vercel.

```sh
curl --cacert origin-ca.pem --resolve www.ruka.ai:443:20.118.243.185 -I https://www.ruka.ai/
curl --cacert origin-ca.pem --resolve www.ruka.ai:443:20.118.243.185 -A Googlebot https://www.ruka.ai/proveedores/
curl --cacert origin-ca.pem --resolve www.ruka.ai:443:20.118.243.185 -I https://www.ruka.ai/supplier-data/test.json
```

Elige una ficha real de sitemap, una página de paginación, un post y una
guía. Compara con Vercel el HTML sin JavaScript, canonical, datos
estructurados, tipo MIME, sitemap, robots, RSS, Markdown y PDFs. Verifica
códigos inesperados, rutas válidas 200, ficha y archivos ausentes 404,
redirecciones históricas **301** según el CDA y webinar **410**, incluido
HEAD. Vercel devolvió 308 para `/works`; el destino permanece `/one`.
Prueba la búsqueda con una consulta real y un error controlado. Comprueba
formularios y reserva con datos de prueba acordados. Registra TTFB con
`curl -w '%{time_starttransfer}\n'` desde las regiones relevantes.

Ensaya dos despliegues y su rollback mientras se sondea el origen. Conserva
los releases completos a efectos de rollback y los assets con hash en
`shared/assets` para HTML retenido por cachés o clientes. Vigila espacio en
disco. Retira releases sólo tras conservar al menos las últimas tres y las
que requiera el rollback. Conserva los assets compartidos hasta que ya no
pueda existir HTML que los referencie. Los datos de perfiles carecen de hash
y revalidan en navegador. Evita cambiar su contrato durante este corte.

## 4. Activar reglas y cambiar origen

1. En **Caching → Cache Rules**, crea una regla de elegibilidad para dominio
   `www.ruka.ai`, métodos GET/HEAD y query vacía, con esta expresión.

   ```
   (http.host eq "www.ruka.ai" and http.request.method in {"GET" "HEAD"}
     and http.request.uri.query eq "" and
     (starts_with(http.request.uri.path, "/assets/") or
      http.request.uri.path in {"/proveedores" "/blog"} or
      starts_with(http.request.uri.path, "/proveedores/") or
      starts_with(http.request.uri.path, "/blog/")))
   ```

   Elige **Eligible for cache** y **Use cache-control header if present,
   bypass cache if not**. Respeta el TTL de navegador del origen. El origen
   entrega `Cloudflare-CDN-Cache-Control: public, max-age=300, stale-while-revalidate=60`
   para HTML público seleccionado y un año `immutable` para assets con hash.
   Los navegadores revalidan el HTML según su `Cache-Control`. Comprueba en
   respuestas reales que el plan y la configuración de Cloudflare respetan
   estas directivas. No fuerces TTL para 4xx/5xx.
2. Coloca una regla de bypass posterior para `www.ruka.ai` que cubra
   cualquier query no vacía, `/api/*`, `/proveedores-poc/*`,
   `/supplier-data/*`, `/webinar` y `/webinar/`. Revisa el orden y
   cualquier regla heredada de Cache Everything. Ejecuta Cloudflare Trace
   para ejemplos de caché y bypass.
3. Si la zona ya tiene Cloudflare Load Balancing, incorpora Azure como
   origen con peso cero, health check HTTPS con host `www.ruka.ai` y
   aumenta el peso por etapas únicamente al pasar los controles. Sin Load
   Balancing, valida primero contra el origen directo y luego cambia el
   registro `www` de Vercel a A `20.118.243.185`, manteniendo **Proxied**.
   Reemplaza registros antiguos del mismo nombre de forma coherente. Con
   DNS proxied el cambio de origen no es una distribución gradual de tráfico.
4. En **Caching → Configuration → Purge Cache**, purga por hostname
   `www.ruka.ai`. Comprueba MISS en la primera solicitud, HIT en
   repeticiones elegibles y BYPASS/DYNAMIC donde corresponda. Crea un API
   token restringido a **Zone → Cache Purge → Purge** en esta zona. Guarda
   el token como secreto `CLOUDFLARE_LANDING_PURGE_TOKEN` del entorno
   GitHub y configura `CLOUDFLARE_ZONE_ID` y
   `CLOUDFLARE_LANDING_PURGE_ENABLED=1` como variables de repositorio.
   Confirma que el plan admite purga por hostname. Si falla la purga del
   workflow, repítela desde Cloudflare y verifica el resultado.
5. Durante el cambio, sondea continuamente portada, ficha real, asset,
   búsqueda y webinar. Compara 4xx/5xx, 52x, TTFB, tráfico y conversiones
   con la línea base. Revisa logs del vhost y Analytics de Cloudflare.
   Identifica solicitudes de Googlebot verificado mediante los datos de
   Cloudflare, sin confiar sólo en el User-Agent. Vigila rastreo e
   indexación en Search Console durante los días siguientes.

## 5. Revertir

Ante fallos sostenidos o divergencia SEO, restaura el origen Vercel guardado
y purga el hostname. Comprueba un hit después de regenerar caché y vuelve a
sondear búsqueda, ficha y assets. Para revertir sólo una publicación de
Azure, ejecuta: `RUKA_ORIGIN_IP=127.0.0.1 bash release.sh ID --rollback`
como usuario de despliegue y purga el hostname. La operación reemplaza
`current` por renombrado atómico bajo lock. Verifica por HTTPS el release
restaurado y mantén Vercel hasta cerrar la observación. Una sola VM puede
sufrir indisponibilidad propia. El ensayo y los sondeos durante el corte
aportan evidencia de continuidad, no una garantía de disponibilidad futura.

## Consulta de correo de intercambio SII

### Corte hacia Ruka Biller

El navegador llama a `POST /api/tools/sii-exchange-lookup`. El sitio valida
el RUT y limita por IP. Siteverify exige un token Turnstile válido para la
acción `sii_exchange_lookup` y el hostname configurado. Solo entonces
consulta `POST /internal/sii/exchange-lookup` en Biller. El proxy envía un
identificador HMAC del visitante para que Biller aplique su límite por cliente
aunque las solicitudes compartan IP de salida. Suplait (`77.525.124-7`)
autentica la sesión en Biller. El RUT ingresado identifica al contribuyente
consultado. Biller gestiona el cierre y la caché cifrada de 72 horas.

1. Configura `BILLER_SII_EXCHANGE_TOKEN` en el archivo de entorno de Biller
   y `site_sii_exchange.company_id` en sus credenciales cifradas. Usa una empresa habilitada con un
   certificado vigente y autorizado para este uso. Despliega Biller primero y
   comprueba la consulta directa con el RUT acordado, el cierre de sesión y
   el resultado idéntico desde caché.
2. Crea un widget Turnstile **Managed** para `www.ruka.ai`. Configura
   `VITE_TURNSTILE_SITE_KEY` al compilar. El workflow Azure Landing la lee
   de la variable de GitHub Actions homónima. En
   `/etc/ruka-smart-insight/api.env` configura `TURNSTILE_SECRET_KEY`,
   `TURNSTILE_HOSTNAME=www.ruka.ai`, `BILLER_SII_EXCHANGE_URL` (HTTPS,
   ruta exacta `/internal/sii/exchange-lookup`) y
   `BILLER_SII_EXCHANGE_TOKEN` (mismo token que en Biller). Mantén
   los secretos fuera de Git y de las variables `VITE_*`.
3. Valida la configuración Nginx, incluyendo la CSP de Turnstile y
   `CF-Connecting-IP` solo desde proxies Cloudflare de confianza. Publica
   el sitio y verifica el trayecto público, tokens ausentes o vencidos,
   RUT inválido, casilla de Suplait y de un tercero, y caché con un segundo token.
Si falla una consulta, la vista muestra un mensaje y, cuando Biller recibió
la petición, una referencia. Busca esa referencia en el log de
`ruka-biller-web`, en el mensaje `SII exchange lookup failed`. El log
incluye el código, la fase y el estado del cliente SII cuando corresponden.
La respuesta pública solo incluye el código y la referencia.

El diagnóstico directo del SII se retiró del sitio. Si existe una reserva
histórica `sii-directory-session` en Azure, consérvala hasta que se confirme
el cierre o expiración de aquella sesión. El proxy de Biller no usa esa reserva.

El RUT compartido en la URL puede aparecer en registros de acceso de CDN
y origen. La página elimina el parámetro al cargar y evita enviarlo a la
instrumentación del sitio.
