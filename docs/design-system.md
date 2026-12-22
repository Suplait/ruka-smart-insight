# Design system de Ruka

El sitio completo usa el lenguaje del landing (`/`): una sala oscura donde lo único encendido es el producto.
La vitrina viva está en `/design-system` (solo con `npm run dev`).

Quedan fuera, a propósito: `/one` y `/one/contacto` (Ruka One tiene su propio lenguaje, en `src/styles/one.css`)
y `/home-anterior` (archivo del home antiguo, `noindex`).

## Dónde vive cada cosa

| Capa | Archivo |
| --- | --- |
| Tokens, tipografía, botones, header y footer | `src/styles/v3/base.css` |
| Bandas de producto e industria | `src/styles/v3/marketing.css` |
| Piezas de página (tarjetas, formularios, tablas, lectura) | `src/styles/v3/system.css` |
| Componentes React | `src/components/v3/ds/` |
| Marco de página | `src/components/v3/marketing/V3PageShell.tsx` |
| Marco de recursos, guías y herramientas | `src/components/resources/ResourceLayout.tsx` |
| Colores y radios para Tailwind | `tailwind.config.ts` (`v3-*`) |

Los tokens existen solo en documentos que contienen `.v3-root`. Por eso los menús y diálogos que Radix
monta en `body` también los reciben, y Ruka One no cambia.

## Armar una página

```tsx
<V3PageShell seo={<MiSeo />} stickyAction={false}>
  <div className="v3-page">
    <div className="v3-container">
      <V3PageHead
        trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Seguridad" />}
        title="Tus datos, en su lugar."
        lead="Una o dos frases."
        actions={<V3ButtonLink to="/register">Empezar gratis</V3ButtonLink>}
      />
      <section className="v3-block">…</section>
    </div>
  </div>
</V3PageShell>
```

`V3PageShell` ya pone el header, el `<main>`, el footer, el fondo y la medición. La página no los repite.

## Color

Clases de Tailwind: `bg-v3-raise`, `text-v3-soft`, `border-v3-line`. No aceptan opacidad (`/50`), porque son variables CSS.

| Token | Uso |
| --- | --- |
| `bg`, `raise`, `sunk` | Página, superficie, campo o inserto |
| `fg`, `soft`, `muted` | Títulos, texto, dato secundario |
| `line`, `line-strong`, `control` | Separación, borde de panel, borde de campo |
| `brand`, `brand-hover` | Solo la acción principal |
| `accent`, `wash` | Enlaces, énfasis, fondo de selección |
| `ok`, `warn`, `danger` (y `-wash`) | Estados, siempre junto a una palabra |

## Tipografía

Figtree, con `v3-display`, `v3-h1`, `v3-h2`, `v3-h3`, `v3-lead`, `v3-body`, `v3-small` y `v3-micro`.
Un solo H1 por página. La frase destacada va en `<em className="v3-accent">`.

## Piezas

- **Acciones:** `V3ButtonLink`, `V3TextLink`, `<button className="v3-btn">`. Una acción sólida por vista; las demás, `ghost` o texto.
- **Superficies:** `V3Card` (`default`, `panel`, `sunk`, `dashed`), `V3CardLink`, `V3Callout`, `V3Badge`.
- **Lectura:** `V3Prose`, `V3Disclosure` dentro de `.v3-disclosures`, `.v3-toc__link`, `.v3-code`.
- **Formularios:** `.v3-label`, `.v3-input`, `.v3-hint`, con `aria-invalid` para el error.
- **Selección:** `.v3-seg` y `.v3-seg__item`; el estado sale de `aria-selected`, `aria-pressed` o `aria-current`.
- **Datos:** `.v3-table-wrap` y `.v3-table`.
- **Imágenes de terceros:** `.v3-tile` para logos hechos para fondo blanco; `.v3-shot` para capturas del producto.

## Reglas

1. Sin colores hex ni grises de Tailwind en páginas nuevas: usa los tokens.
2. Las clases del sistema cargan después de Tailwind. Para ajustar una, usa el modificador `!` (`!pb-0`).
3. No anides dos tarjetas de la misma variante.
4. Zonas táctiles de 44 px y campos de 16 px como mínimo.
5. El movimiento respeta `prefers-reduced-motion`, y el contenido se lee sin JavaScript.
