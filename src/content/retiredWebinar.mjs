// Shared, fixed public content for the HTTP 410 page and client-side navigation.
export const webinarTitle = "Este webinar ya terminó | Ruka.ai";
export const webinarDescription = "El webinar de Ruka del 27 de noviembre de 2025 ha finalizado. Consulta las guías actuales sobre compras, costos y conciliaciones.";
export const webinarBody = `
  <main class="retired-webinar">
    <article>
      <a href="/" aria-label="Ir al inicio de Ruka"><img src="/logo-ink.svg" alt="Ruka.ai" width="162" height="28"></a>
      <p class="eyebrow">Webinar · 27 de noviembre de 2025</p>
      <h1>Este webinar ya terminó.</h1>
      <p class="copy">Las inscripciones están cerradas. Puedes seguir explorando nuestras guías sobre compras, costos y conciliaciones.</p>
      <a class="button" href="/blog">Ver las guías de Ruka <span aria-hidden="true">→</span></a>
      <a class="home" href="/">Volver al inicio</a>
    </article>
  </main>`;
// Shared with the server's 410 response, so it repeats the few tokens it needs from src/styles/v3/base.css.
export const webinarStyles = `
  @font-face { font-family: "Figtree Variable"; src: url(/fonts/figtree-latin-wght.woff2) format("woff2"); font-weight: 300 900; font-display: swap; }
  html:has(.retired-webinar) { background: #070a13; color-scheme: dark !important; }
  .retired-webinar { box-sizing: border-box; min-height: 100svh; display: grid; place-items: center; padding: 48px 24px; background: radial-gradient(900px 520px at 80% -10%, rgb(78 104 235 / .22), transparent 70%) #070a13; color: #f2f4fb; color-scheme: dark; font-family: "Figtree Variable", Figtree, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-font-smoothing: antialiased; }
  .retired-webinar article { width: min(760px, 100%); }
  .retired-webinar img { display: block; width: 162px; height: auto; }
  .retired-webinar .eyebrow { margin: 64px 0 0; color: #a9b8ff; font-size: 14px; font-weight: 600; }
  .retired-webinar h1 { margin: 12px 0 0; font-size: clamp(40px, 8vw, 64px); font-weight: 600; line-height: 1.03; letter-spacing: -.032em; }
  .retired-webinar .copy { max-width: 34em; margin: 20px 0 0; color: #c2c8da; font-size: 18px; line-height: 1.55; }
  .retired-webinar .button { display: inline-flex; gap: 10px; min-height: 48px; align-items: center; justify-content: center; margin-top: 32px; border-radius: 12px; background: #4e68eb; color: #fff; padding: 0 22px; font-size: 16px; font-weight: 600; text-decoration: none; }
  .retired-webinar .button:hover { background: #4560e0; }
  .retired-webinar .home { display: block; width: fit-content; margin-top: 20px; color: #c2c8da; font-size: 15px; text-underline-offset: 4px; }
  .retired-webinar a:focus-visible { outline: 2px solid #a9b8ff; outline-offset: 4px; }
`;
export const webinarHtml = `<!doctype html>
<html lang="es-CL"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${webinarTitle}</title>
<meta name="description" content="${webinarDescription}">
<meta name="robots" content="noindex, nofollow, noarchive">
<link rel="icon" href="/favicon.ico">
<style>body{margin:0;background:#070a13}${webinarStyles}</style>
</head><body>${webinarBody}</body></html>`;
