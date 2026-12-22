import { CATEGORIES, marketBySlug, markets } from "./catalog.mjs";
import { sparkline } from "./chart.mjs";
import { KINDS, ORIGIN, SECTION, dataPath, marketPath, moreOrLess, moved, productPath, verdictLabel } from "./facts.mjs";
import { html, raw } from "./html.mjs";
import { median, toIso } from "./history.mjs";
import { disclosures, icon, offer, source, trailNav } from "./layout.mjs";
import { RULES, isFirst } from "./model.mjs";
import { BULLETIN, CONSUMER_DATA, WHOLESALE_DATA } from "./odepa-files.mjs";
import { changeTag, informed } from "./product-page.mjs";
import { capital, dayAndMonth, fullDate, list, longDay, percent, pesos, qualityName, shortDay, specName, unitName, varietyName } from "./words.mjs";

const external = (href, label) => html`<a class="v3-text-link" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const named = (item) => item.product.name;

const tools = ({ label, placeholder, categories, extra }) => html`<div class="pm-tools" data-pm-tools hidden><div class="pm-search"><label class="sr-only" for="pm-search">${label}</label>${icon("search")}<input id="pm-search" class="v3-input" type="search" placeholder="${placeholder}" autocomplete="off"></div>
${categories ? html`<div class="v3-seg" role="group" aria-label="Tipo de producto"><button type="button" class="v3-seg__item" data-category="" aria-pressed="true">Todos</button>${categories.map((key) => html`<button type="button" class="v3-seg__item" data-category="${key}" aria-pressed="false">${CATEGORIES[key]}</button>`)}</div>` : ""}
${extra ? html`<button type="button" class="v3-seg__item pm-more" data-pm-more aria-pressed="false">Mostrar los ${extra} precios</button>` : ""}
<p class="pm-count" data-pm-count aria-live="polite"></p></div>`;
const nothing = html`<p class="pm-nothing" data-pm-nothing hidden>Ningún producto calza con esa búsqueda.</p>`;

function verdictBadge(item) {
  if (!item.normal || !item.fresh) return html`<span class="pm-none">Sin comparación</span>`;
  const { verdict } = item.normal;
  return html`<span class="v3-badge" data-tone="${{ caro: "danger", barato: "ok", normal: "neutral" }[verdict]}">${verdictLabel(verdict, item.product)}</span>`;
}

function productRow(item) {
  const { product, chart } = item;
  const line = sparkline(chart.year.filter((_, index) => index % 3 === 0 || index === chart.year.length - 1).map(([day, price]) => [day, price]), chart.start, chart.end);
  const unit = capital(unitName(item.unit));
  return html`<tr data-search="${[product.name, product.plural, ...(product.aliases ?? []), specName(item, product, { noun: false }), unitName(item.unit)].join(" ")}" data-category="${product.category}" data-name="${product.slug}">
<th scope="row"><a href="${productPath(product.slug)}">${capital(product.name)}</a><span class="pm-sub">${capital(specName(item, product, { noun: false }))}</span></th>
<td class="pm-num">${pesos(item.price)}<span class="pm-sub">${unit}</span></td>
<td class="pm-each">${item.size && item.size.size !== 1 ? html`<span class="pm-num">${pesos(item.each)}</span><span class="pm-sub">${capital(KINDS[item.size.kind].per)}</span>` : ""}</td>
<td class="pm-week">${item.date === item.latest ? (item.week ? changeTag(item.week.ratio) : html`<span class="pm-none">Sin dato</span>`) : html`<span class="pm-sub">Precio del ${shortDay(item.date)}</span>`}</td>
<td class="pm-year">${item.year ? changeTag(item.year.ratio) : html`<span class="pm-none">Sin dato</span>`}</td>
<td class="pm-date">${verdictBadge(item)}</td>
<td class="pm-spark" aria-hidden="true">${line ? html`<svg viewBox="0 0 100 28" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="${line}"/></svg>` : ""}</td></tr>`;
}

const mover = (item) => html`<li><a href="${productPath(item.product.slug)}"><span>${capital(named(item))}</span>${changeTag(item.week.ratio)}</a></li>`;

export function hubPage(model, meta) {
  const { items } = model;
  // The front page speaks of the last day: a price of another date does not enter its rankings.
  const current = items.filter((item) => item.date === model.latest);
  const withWeek = current.filter((item) => item.week && moved(item.week.ratio)).sort((a, b) => b.week.ratio - a.week.ratio);
  const up = withWeek.filter((item) => item.week.ratio > 0).slice(0, 5);
  const down = withWeek.filter((item) => item.week.ratio < 0).reverse().slice(0, 5);
  const cheap = current.filter((item) => item.normal?.verdict === "barato").sort((a, b) => a.normal.ratio - b.normal.ratio);
  const active = markets.filter(({ slug }) => model.lastDays.has(slug));
  const names = (chosen) => list(chosen.map((item) => `${named(item)} (${moreOrLess(item.week.ratio)})`));
  const questions = [
    up.length && { question: "¿Qué subió más esta semana?", answer: `Al ${dayAndMonth(model.latest)}, comparado con una semana antes: ${names(up.slice(0, 3))}. Cada cambio compara el mismo mercado, variedad, calidad y formato.` },
    down.length && { question: "¿Qué bajó más esta semana?", answer: `Al ${dayAndMonth(model.latest)}, comparado con una semana antes: ${names(down.slice(0, 3))}.` },
    cheap.length && { question: "¿Qué frutas y verduras están baratas para la fecha?", answer: `Están al menos un 10% bajo su precio habitual de estas semanas: ${list(cheap.map(named))}.` },
    { question: "¿Cada cuánto se actualizan?", answer: "Cada día hábil, cuando ODEPA publica su boletín, normalmente antes del mediodía. Si un día no hay boletín, mostramos el último precio con su fecha." },
    { question: "¿Son los precios que voy a pagar?", answer: "No exactamente. Son promedios de ventas al por mayor, con IVA. Lo que pagas depende del reparto, el crédito, la selección y cuánto compras. Sirven para saber si te están cobrando de más." },
  ].filter(Boolean);
  const heading = "Precios mayoristas de frutas y verduras hoy";
  const page = {
    path: SECTION, name: heading, crumb: "Precios mayoristas", trail: [], type: "CollectionPage",
    title: "Precios mayoristas de frutas y verduras hoy en Chile | Ruka",
    description: `Precios de ${items.length} frutas y verduras en ${active.length} mercados mayoristas de Chile, actualizados al ${dayAndMonth(model.latest)}. Mira qué subió, qué está barato y dónde conviene comprar.`,
    image: "/og-v3/precios/portada.png", imageAlt: "Precios mayoristas de frutas y verduras en Chile, con datos de ODEPA",
    ...meta, questions,
    cite: `Ruka, con datos de ODEPA. «${heading}», ${fullDate(model.latest)}. ${ORIGIN}${SECTION}`,
    main: {
      "@type": "ItemList", "@id": `${ORIGIN}${SECTION}#productos`, name: "Productos con precio mayorista", numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: `Precio de ${named(item)}`, url: `${ORIGIN}${productPath(item.product.slug)}` })),
    },
  };
  page.body = html`<header class="pm-opening"><div>${trailNav(page)}${informed({ date: model.latest, fresh: true })}
<h1 class="v3-h1 pm-heading">Precios mayoristas de frutas y verduras <em class="v3-accent">hoy.</em></h1>
<p class="v3-lead">${items.length} productos en ${active.length} mercados de Chile. Mira qué subió, qué está barato para la fecha y si te están cobrando de más.</p>
<p class="pm-hero__go"><a class="v3-btn v3-btn--lg" href="#productos">Buscar un producto${icon("down", "v3-btn__icon")}</a></p></div>
<div class="v3-card v3-card--panel pm-movers"><h2 class="v3-h3">Lo que más cambió en una semana</h2><div>
<div><h3>Subió</h3><ol>${up.map(mover)}</ol></div><div><h3>Bajó</h3><ol>${down.map(mover)}</ol></div></div></div></header>
<section id="productos" class="v3-block" data-v3-section="precios_productos" aria-labelledby="productos-titulo">
<div class="pm-intro"><h2 id="productos-titulo" class="v3-h2">Todos los precios.</h2><p class="v3-body">Cada producto tiene una referencia fija, casi siempre de Lo Valledor. «Para la fecha» lo compara con las mismas semanas de los años anteriores.</p></div>
${tools({ label: "Buscar un producto", placeholder: "Busca papa, palta, limón…", categories: Object.keys(CATEGORIES) })}
<div class="v3-table-wrap"><table class="v3-table pm-list pm-list--products" data-pm-list><caption class="sr-only">Precio mayorista de ${items.length} frutas y verduras al ${fullDate(model.latest)}, con IVA</caption>
<thead><tr><th scope="col">Producto</th><th scope="col">Precio</th><th scope="col">Por kilo o unidad</th><th scope="col">En una semana</th><th scope="col">En un año</th><th scope="col">Para la fecha</th><th scope="col">12 meses</th></tr></thead>
<tbody>${items.map(productRow)}</tbody></table>${nothing}</div></section>
${cheap.length ? html`<section class="v3-block" data-v3-section="precios_baratos" aria-labelledby="baratos-titulo"><div class="pm-intro"><h2 id="baratos-titulo" class="v3-h2">Buen momento para comprar.</h2>
<p class="v3-body">Están al menos un 10% bajo lo habitual para estas semanas.</p></div>
<div class="pm-tiles">${cheap.slice(0, cheap.length < 4 ? cheap.length : Math.min(8, cheap.length - (cheap.length % 4))).map((item) => html`<a class="pm-tile" href="${productPath(item.product.slug)}"><span class="pm-tile__name">${capital(named(item))}</span><span class="pm-tile__price">${pesos(item.price)}</span><span class="pm-tile__unit">${capital(unitName(item.unit))}</span><span class="pm-tile__change"><span class="pm-change" data-way="baja">${icon("down")}${percent(item.normal.ratio)} menos</span> que lo habitual</span></a>`)}</div></section>` : ""}
<section id="mercados" class="v3-block pm-split" data-v3-section="precios_mercados" aria-labelledby="mercados-titulo"><div><h2 id="mercados-titulo" class="v3-h2">Por mercado.</h2>
<p class="v3-body">Los ${active.length} mercados mayoristas que informan a ODEPA casi todos los días hábiles.</p></div>
<ul class="pm-places">${active.map(({ slug, short, city, region }) => html`<li><a href="${marketPath(slug)}"><span>${short}</span><span class="pm-sub">${city === short ? region : `${city}, ${region}`}</span><span class="pm-places__count">${model.marketTables.get(slug).length} productos</span></a></li>`)}</ul></section>
${offer("precios_portada_oferta", "Estos son los del mercado. ¿Y los tuyos?")}
${disclosures(questions)}
${source(page, { csv: `${SECTION}/hoy.csv`, csvLabel: "Descargar todos los precios en CSV" })}`;
  return page;
}

/** How a market stands against another one, over exactly the same goods of the same day. */
function against(model, slug, other) {
  if (model.lastDays.get(slug) !== model.lastDays.get(other)) return null;
  const key = (product, row) => `${product.slug}|${row.variety}|${row.quality}|${row.unit}`;
  const theirs = new Map(model.marketTables.get(other).flatMap(({ product, rows }) => rows.map((row) => [key(product, row), row.price])));
  const byProduct = new Map();
  for (const { product, rows } of model.marketTables.get(slug)) for (const row of rows) {
    const price = theirs.get(key(product, row));
    if (price) byProduct.set(product.slug, [...(byProduct.get(product.slug) ?? []), row.price / price - 1]);
  }
  const ratios = [...byProduct].map(([name, all]) => ({ name, ratio: median(all) }));
  if (ratios.length < 8) return null;
  return { count: ratios.length, cheaper: ratios.filter(({ ratio }) => ratio < -0.01).length, dearer: ratios.filter(({ ratio }) => ratio > 0.01).length, typical: median(ratios.map(({ ratio }) => ratio)) };
}

export function marketPage(model, market, meta) {
  const date = toIso(model.lastDays.get(market.slug));
  const table = model.marketTables.get(market.slug);
  const pages = new Set(model.items.map((item) => item.product.slug));
  const total = table.reduce((sum, { rows }) => sum + rows.length, 0);
  const other = market.slug === "lo-valledor" ? "vega-central-mapocho" : "lo-valledor";
  const versus = against(model, market.slug, other);
  const rival = marketBySlug.get(other);
  const late = Math.max(...model.lastDays.values()) - model.lastDays.get(market.slug);
  const now = late <= RULES.patience ? " hoy" : "";
  const heading = `Precios ${market.at.replace(/^en /, "de ")}${now}`;
  const examples = table.slice(0, 3).map(({ product }) => product.name);
  const costing = (count, how) => `${count} ${count === 1 ? "costaba" : "costaban"} ${how}`;
  const typical = versus && (moved(versus.typical) ? `La diferencia típica es de un ${moreOrLess(versus.typical)}.` : "La diferencia típica es casi cero.");
  const questions = [
    { question: `¿Cuántos productos informó ${market.short}?`, answer: `El ${longDay(date)} de ${date.slice(0, 4)} informó ${table.length} frutas y verduras, con ${total} precios distintos por variedad, calidad y formato.` },
    versus && { question: `¿Es más barato ${market.short} o ${rival.short}?`, answer: `Depende del producto. De ${versus.count} productos con la misma variedad, calidad y formato, ${costing(versus.cheaper, "menos")} en ${market.short} y ${costing(versus.dearer, "más")}. ${typical} No incluye el flete.` },
    { question: "¿Los precios incluyen IVA?", answer: "Sí. ODEPA informa precios con IVA. Para compararlos con el valor neto de tu factura, divide por 1,19." },
    { question: "¿A qué precio se vende?", answer: "La tabla muestra el promedio del día. Dentro del mercado hay vendedores más caros y más baratos, y el precio cambia según la hora y la cantidad." },
  ].filter(Boolean);
  const page = {
    path: marketPath(market.slug), name: heading, crumb: market.short, trail: [{ name: "Precios mayoristas", path: SECTION }],
    title: [`${market.short}: precios${now && " de hoy"} de frutas y verduras | Ruka`, `${market.short}: precios${now && " de hoy"} | Ruka`].find((title) => title.length <= 62),
    description: `Precios mayoristas de ${table.length} frutas y verduras ${market.at}, actualizados al ${dayAndMonth(date)}: ${examples.join(", ")} y más, por variedad, calidad y formato.`,
    image: "/og-v3/precios/portada.png", imageAlt: "Precios mayoristas de frutas y verduras en Chile, con datos de ODEPA",
    ...meta, questions,
    cite: `Ruka, con datos de ODEPA. «${heading}», ${fullDate(date)}. ${ORIGIN}${marketPath(market.slug)}`,
  };
  const rows = table.map(({ product, rows: all }) => {
    // The reference of the product opens it, or else the first-grade format that sold most. The rest waits behind the button.
    const reference = model.items.find((item) => item.product === product);
    const alike = (row) => (reference ? Number(row.variety === reference.variety && row.unit === reference.unit && row.quality === reference.quality) : 0);
    const main = [...all].sort((a, b) => alike(b) - alike(a) || Number(isFirst(b.quality)) - Number(isFirst(a.quality)) || b.volume - a.volume)[0];
    return [main, ...all.filter((row) => row !== main)].map((row, index) => html`<tr data-search="${[product.name, product.plural, ...(product.aliases ?? []), varietyName(row.variety, product), qualityName(row.quality, product), unitName(row.unit)].join(" ")}" data-category="${product.category}" data-name="${product.slug}"${raw(index ? ' data-extra=""' : "")}>
<th scope="row">${pages.has(product.slug) ? html`<a href="${productPath(product.slug)}">${capital(product.name)}</a>` : capital(product.name)}<span class="pm-sub">${capital([varietyName(row.variety, product), qualityName(row.quality, product)].filter(Boolean).join(", "))}</span></th>
<td class="pm-num">${pesos(row.price)}<span class="pm-sub">${capital(unitName(row.unit))}</span></td>
<td class="pm-each">${row.each && Math.round(row.each) !== row.price ? html`<span class="pm-num">${pesos(row.each)}</span><span class="pm-sub">${capital(KINDS[row.kind].per)}</span>` : ""}</td>
<td class="pm-range-cell">${row.min < row.max ? `${pesos(row.min)} a ${pesos(row.max)}` : html`<span class="pm-none">Un solo precio</span>`}</td>
<td class="pm-week">${row.week ? changeTag(row.week.ratio) : html`<span class="pm-none">Sin dato</span>`}</td></tr>`);
  });
  const others = markets.filter(({ slug }) => slug !== market.slug && model.lastDays.has(slug));
  page.body = html`<header class="pm-opening pm-opening--market"><div>${trailNav(page)}${informed({ date, fresh: late <= RULES.fresh })}
<h1 class="v3-h1 pm-heading">${heading.replace(/ hoy$/, "")}${now ? html` <em class="v3-accent">hoy.</em>` : "."}</h1>
<p class="v3-lead">${table.length} frutas y verduras en ${market.name}, ${market.region.replace(/^Región Metropolitana$/, "Santiago")}. ${market.note}</p></div>
${versus ? html`<div class="v3-card v3-card--panel pm-versus"><h2 class="v3-h3">Frente a ${rival.short}</h2><p class="v3-small">${versus.count} productos con la misma variedad, calidad y formato</p>
<dl><div><dt>Cuestan menos</dt><dd class="v3-figure" data-way="baja">${versus.cheaper}</dd></div><div><dt>Cuestan más</dt><dd class="v3-figure" data-way="sube">${versus.dearer}</dd></div><div><dt>Casi igual</dt><dd class="v3-figure">${versus.count - versus.cheaper - versus.dearer}</dd></div></dl><p class="v3-small">${typical} Suma el flete antes de decidir.</p></div>` : ""}</header>
<section id="productos" class="v3-block" data-v3-section="precios_mercado_lista" aria-labelledby="productos-titulo">
<div class="pm-intro"><h2 id="productos-titulo" class="v3-h2">Qué se vendió y a cuánto.</h2><p class="v3-body">Promedio del ${longDay(date)}, con IVA.</p></div>
${tools({ label: `Buscar un producto ${market.at}`, placeholder: `Busca ${examples.join(", ")}…`, categories: Object.keys(CATEGORIES).filter((key) => table.some(({ product }) => product.category === key)), extra: total > table.length ? total : 0 })}
<noscript><style>.pm-list[data-short] [data-extra]{display:table-row!important}</style></noscript>
<div class="v3-table-wrap"><table class="v3-table pm-list pm-list--market" data-pm-list data-short><caption class="sr-only">Precios mayoristas ${market.at} al ${fullDate(date)}, con IVA</caption>
<thead><tr><th scope="col">Producto</th><th scope="col">Precio promedio</th><th scope="col">Por kilo o unidad</th><th scope="col">Desde y hasta</th><th scope="col">En una semana</th></tr></thead><tbody>${rows}</tbody></table>${nothing}</div></section>
${offer("precios_mercado_oferta", "¿Pagas estos precios o más?")}
${disclosures(questions)}
<section class="v3-block pm-split" aria-labelledby="otros"><div><h2 id="otros" class="v3-h2">Otros mercados.</h2></div><ul class="pm-places">${others.map(({ slug, short, city, region }) => html`<li><a href="${marketPath(slug)}"><span>${short}</span><span class="pm-sub">${city === short ? region : `${city}, ${region}`}</span><span class="pm-places__count">${model.marketTables.get(slug).length} productos</span></a></li>`)}</ul></section>
${source(page, { csv: `${marketPath(market.slug)}.csv`, csvLabel: "Descargar estos precios en CSV" })}`;
  return page;
}

export function dataPage(model, meta) {
  const { items } = model;
  const heading = "Cómo se calculan los precios mayoristas";
  const questions = [
    { question: "¿Puedo usar estos datos?", answer: "Sí. Los precios son de ODEPA y se pueden reproducir citando la fuente. Los cálculos de Ruka también, si nos citas con el enlace a la página." },
    { question: "¿Por qué a veces el precio no es de hoy?", answer: "Porque ODEPA no publica todos los días, y no todos los mercados informan todos los productos. En ese caso mostramos el último precio con su fecha. Si ese precio es más de tres días anterior al último boletín, el título deja de decir «hoy»." },
    { question: "¿Por qué un precio puede ser distinto al de otro sitio?", answer: "Porque la misma verdura tiene varios precios el mismo día: cambia por mercado, variedad, calidad y formato. Cada página dice exactamente cuál usa." },
    { question: "¿Descuentan la inflación?", answer: "No. Son pesos de cada fecha. Una comparación con años anteriores incluye la inflación de ese período." },
    { question: "Encontré un error. ¿Qué hago?", answer: "Escríbenos desde la página de contacto con el producto, el mercado y la fecha. Lo contrastamos con el boletín de ODEPA." },
  ];
  const days = [...new Set(items.flatMap((item) => item.chart.all.map(([day]) => day)))];
  const from = toIso(Math.min(...days));
  const page = {
    path: dataPath, name: heading, crumb: "Datos y método", trail: [{ name: "Precios mayoristas", path: SECTION }],
    title: "Datos de precios mayoristas en Chile: fuente y método | Ruka",
    description: "De dónde salen los precios, cómo se compara cada uno, qué revisamos antes de publicarlos y qué no pueden decir. Datos de ODEPA para descargar.",
    image: "/og-v3/precios/portada.png", imageAlt: "Precios mayoristas de frutas y verduras en Chile, con datos de ODEPA",
    ...meta, questions,
    cite: `Ruka, con datos de ODEPA. «Precios mayoristas de frutas y verduras en Chile», ${fullDate(model.latest)}. ${ORIGIN}${dataPath}`,
    main: {
      "@type": "Dataset", "@id": `${ORIGIN}${dataPath}#dataset`, name: "Precios mayoristas de frutas y verduras en Chile",
      description: `Precio promedio diario de ${items.length} frutas y verduras en mercados mayoristas de Chile, por variedad, calidad y formato, con IVA. Datos de ODEPA, revisados y ordenados por Ruka.`,
      url: `${ORIGIN}${dataPath}`, inLanguage: "es-CL", isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      creator: { "@id": `${ORIGIN}/#organization` }, isBasedOn: [WHOLESALE_DATA, CONSUMER_DATA], dateModified: model.latest, temporalCoverage: `${from}/${model.latest}`,
      spatialCoverage: { "@type": "Place", name: "Chile" }, variableMeasured: ["Precio promedio", "Precio mínimo", "Precio máximo"], measurementTechnique: `${ORIGIN}${dataPath}`,
      distribution: [
        { "@type": "DataDownload", name: "Último día de todos los mercados", encodingFormat: "text/csv", contentUrl: `${ORIGIN}${SECTION}/hoy.csv` },
        ...items.map((item) => ({ "@type": "DataDownload", name: `Historia: ${named(item)}`, encodingFormat: "text/csv", contentUrl: `${ORIGIN}${productPath(item.product.slug)}.csv` })),
      ],
    },
  };
  page.body = html`<header class="pm-opening pm-opening--plain"><div>${trailNav(page)}<h1 class="v3-h1 pm-heading">Cómo se calculan los precios.</h1>
<p class="v3-lead">Los precios son públicos y los informa ODEPA. Nosotros los ordenamos, los revisamos y los comparamos.</p></div></header>
<article class="v3-prose pm-method">
<h2 id="fuente-datos">De dónde salen</h2>
<p>La Oficina de Estudios y Políticas Agrarias (ODEPA), del Ministerio de Agricultura, registra cada día hábil a cuánto se vende en los mercados mayoristas. Usamos tres publicaciones:</p>
<ul><li><strong>Boletín diario:</strong> el precio del día. Sale normalmente antes del mediodía.</li><li><strong>Archivo anual de precios mayoristas:</strong> la historia desde 2023. ODEPA la actualiza y corrige cada semana.</li><li><strong>Precios al consumidor:</strong> ferias y supermercados de Santiago, una vez por semana.</li></ul>
<h2 id="referencia">Qué precio mostramos primero</h2>
<p>Una misma verdura tiene muchos precios el mismo día. Por eso cada producto tiene una referencia fija: un mercado, una variedad, una calidad y un formato. Casi siempre es Lo Valledor, porque es el que informa más precios.</p>
<p>Si esa referencia pasa más de tres días sin precio, usamos la siguiente de una lista que tampoco cambia. La página siempre dice cuál es. Cuando ninguna de esa lista tiene precio en una semana, mostramos el último con su fecha, sin decir si está caro o barato.</p>
<h2 id="comparaciones">Cómo comparamos</h2>
<ul><li><strong>En una semana:</strong> el precio más cercano a siete días antes, con dos días de margen.</li><li><strong>En un año:</strong> la mediana de las mismas cuatro semanas del año anterior.</li><li><strong>Para la fecha:</strong> la mediana de estas semanas en los tres años anteriores. El rango va del año más barato al más caro. Si el precio está más de un 10% arriba, decimos «caro»; más de un 10% abajo, «barato».</li><li><strong>Menor precio entre mercados:</strong> sólo compite la misma variedad, calidad y formato, con precios de los últimos siete días. El porcentaje sale sólo entre precios del mismo día.</li><li><strong>Meses más baratos o más caros:</strong> nombramos sólo los que se repitieron en al menos tres de cada cuatro años.</li></ul>
<p>Nunca comparamos un saco con una malla ni una variedad con otra. Si falta historia, escribimos «sin dato».</p>
<h2 id="kilo">Precio por kilo</h2>
<p>Dividimos el precio por el peso que informa ODEPA. Si el envase no trae un peso exacto, como un atado de 1,5 a 2 kilos, no lo calculamos.</p>
<h2 id="iva">IVA</h2>
<p>Los precios incluyen IVA. Tu factura muestra el valor neto. Para igualarlos, divide el precio por 1,19.</p>
<h2 id="controles">Qué revisamos antes de publicar</h2>
<ul><li>Que cada mercado traiga su propia fecha y que no sea futura.</li><li>Que ningún mercado repita, precio por precio, lo del día anterior.</li><li>Que Lo Valledor, la referencia, no llegue con menos de la mitad de sus precios.</li><li>Que ningún precio sea más del triple ni menos de un tercio de lo reciente. Si pasa, lo dejamos en espera hasta que otro día lo confirme.</li></ul>
<h2 id="limites">Qué no pueden decir</h2>
<ul><li>No son una oferta ni el precio de un proveedor.</li><li>Cuando un producto no aparece, sabemos que no se informó, no que no se vendió.</li><li>Los pesos son de cada fecha, sin descontar la inflación.</li></ul>
<h2 id="palabras">Palabras del mercado</h2>
<dl><dt>Nueva, de cosecha y de guarda</dt><dd>Recién cosechada, de la cosecha principal y almacenada para vender después.</dd><dt>Primera, segunda y tercera</dt><dd>La calidad, según tamaño, forma y daños. Extra y especial están sobre la primera.</dd><dt>Calibre</dt><dd>Cuántas unidades caben en la caja. Un número más alto es una fruta más chica.</dd><dt>Granel y empedrada</dt><dd>Suelta en la bandeja o acomodada en capas.</dd><dt>Bin</dt><dd>Cajón grande, de 350 a 500 kilos.</dd></dl></article>
<section class="v3-block pm-split" aria-labelledby="originales"><div><h2 id="originales" class="v3-h2">Los datos originales.</h2><p class="v3-body">Los precios del último día están en un solo archivo. La historia de cada producto desde 2023 se descarga al final de su página.</p></div><p class="pm-stack">${external(BULLETIN, "Boletín diario de ODEPA")}${external(WHOLESALE_DATA, "Historia de precios mayoristas de ODEPA")}${external(CONSUMER_DATA, "Precios al consumidor de ODEPA")}<a class="v3-text-link" href="${SECTION}/hoy.csv" download>${icon("download")}Todos los precios de hoy, en CSV</a></p></section>
${disclosures(questions)}
<section class="v3-block"><h2 class="v3-label" id="citar">Para citar estos datos</h2><p class="pm-cite" id="pm-cite">${page.cite}</p><button type="button" class="v3-text-link pm-copy" data-copy="pm-cite" hidden>${icon("copy")}<span>Copiar cita</span></button></section>`;
  return page;
}

