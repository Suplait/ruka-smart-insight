import { marketBySlug } from "./catalog.mjs";
import { drawChart, HEIGHT, WIDTH } from "./chart.mjs";
import { IVA, KINDS, SECTION, costs, direction, manyOf, marketAt, marketPath, monthNames, moreOrLess, moved, productFacts, productPath, productQuestions, spanOf, verdictLabel, verdictWord, signed } from "./facts.mjs";
import { median, toIso } from "./history.mjs";
import { html, raw } from "./html.mjs";
import { disclosures, icon, offer, source, trailNav } from "./layout.mjs";
import { MONTHS, capital, dayAndMonth, fullDate, list, longDay, percent, pesos, qualityName, saleOf, shortDay, specName, unitName, unitWithArticle, varietyName } from "./words.mjs";

const title60 = (options) => options.find((title) => title.length <= 60) ?? options[options.length - 1];

/** A change with its arrow and its sign: the colour never says it alone. */
export const changeTag = (ratio) => {
  const way = direction(ratio);
  return html`<span class="pm-change" data-way="${way}">${way === "igual" ? (ratio ? "Casi igual" : "Sin cambio") : [icon(way === "sube" ? "up" : "down"), signed(ratio)]}</span>`;
};

/** The date, honest by itself: the browser only adds «hoy» or «ayer» when it is true. */
const lately = ({ fresh, market }) => (fresh ? "Último precio informado" : market ? `Sin precio reciente de esta variedad y formato ${marketAt(market)}. El último` : "Sin datos más nuevos. Último precio");
export const informed = (item) => html`<p class="pm-when" data-date="${item.date}" data-fresh="${item.fresh ? "si" : "no"}"><span class="pm-when__dot" aria-hidden="true"></span><span><span data-when>${lately(item)}</span>:</span> <time datetime="${item.date}">${longDay(item.date)}</time></p>`;

function chartFigure(item, facts) {
  const { chart } = item;
  if (chart.year.length < 8) return "";
  const drawn = drawChart({ points: chart.year, band: chart.band, start: chart.start, end: chart.end });
  const [lastDay, lastPrice] = chart.year[chart.year.length - 1];
  const place = (day, price) => raw(`--x:${drawn.x(day).toFixed(2)}%;--y:${drawn.y(price).toFixed(2)}%`);
  const since = chart.all.length ? new Date(chart.all[0][0] * 86_400_000).getUTCFullYear() : null;
  const long = chart.all.length > 70;
  // The months of the chart, each one whole: it starts in the middle of the first.
  const months = new Map(chart.year.map(([day]) => [toIso(day).slice(0, 7), []]));
  for (const { day, price } of item.days) months.get(toIso(day).slice(0, 7))?.push(price);
  return html`<section class="pm-chart" id="grafico" data-v3-section="precio_hoy_grafico" aria-labelledby="grafico-titulo">
<div class="pm-chart__head"><div><h2 id="grafico-titulo" class="v3-h3">Precio ${facts.words.of} ${facts.name} <span data-pm-span data-all="desde ${since}">en 12 meses</span></h2>
<p class="v3-small">${capital(facts.unit)} ${facts.at}, con IVA</p></div>
${long ? html`<div class="v3-seg" role="group" aria-label="Período del gráfico" data-pm-range hidden><button type="button" class="v3-seg__item" aria-pressed="true" data-range="year">12 meses</button><button type="button" class="v3-seg__item" aria-pressed="false" data-range="all">Desde ${since}</button></div>` : ""}</div>
<div class="pm-plot" data-pm-plot data-view="year"><svg viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
<path class="pm-plot__band" data-band d="${drawn.band}"/>
<path class="pm-plot__usual" data-usual vector-effect="non-scaling-stroke" d="${drawn.usual}"/>
<path class="pm-plot__line" data-line vector-effect="non-scaling-stroke" d="${drawn.line}"/></svg>
<div class="pm-plot__y" aria-hidden="true">${drawn.yTicks.map(({ value, at }) => html`<i style="--y:${at}%"></i><span style="--y:${at}%">${pesos(value)}</span>`)}</div>
<div class="pm-plot__x" aria-hidden="true">${drawn.xTicks.map(({ label, at }) => html`<span style="--x:${at}%">${label}</span>`)}</div>
<div class="pm-plot__marks" data-marks aria-hidden="true">
<span class="pm-plot__last" style="${place(lastDay, lastPrice)}"></span></div>
<div class="pm-plot__cursor" data-cursor hidden><span></span></div>
<div class="pm-plot__tip" data-tip role="status" hidden></div></div>
<div class="pm-chart__foot"><p class="pm-key"><span class="pm-key__line"></span>${capital(facts.name)}${facts.variety ? ` ${facts.variety}` : ""}</p>
${chart.band.length ? html`<p class="pm-key" data-band-key><span class="pm-key__usual"></span>Lo habitual en los tres años anteriores</p><p class="pm-key" data-band-key><span class="pm-key__band"></span>Del año más barato al más caro</p>` : ""}</div>
<details class="pm-table"><summary>Ver los 12 meses como tabla</summary><div class="v3-table-wrap"><table class="v3-table"><caption class="sr-only">Precio ${facts.words.of} ${facts.name} por mes, ${facts.unit}, ${facts.at}</caption>
<thead><tr><th scope="col">Mes</th><th scope="col">Precio típico</th><th scope="col">Más bajo</th><th scope="col">Más alto</th></tr></thead>
<tbody>${[...months].reverse().map(([month, prices]) => html`<tr><th scope="row">${capital(MONTHS[Number(month.slice(5)) - 1].slice(0, 3))} ${month.slice(0, 4)}</th><td>${pesos(median(prices))}</td><td>${pesos(Math.min(...prices))}</td><td>${pesos(Math.max(...prices))}</td></tr>`)}</tbody></table></div><p class="v3-hint">Cada mes va completo. El primero empieza antes que los 12 meses del gráfico.</p></details></section>`;
}

/** Three readings of the price of today, each against the same product. Out of season, what is known of the year. */
function readings(item, facts) {
  const range = { label: "En los últimos 12 meses", value: html`<span class="pm-range">${pesos(item.low.price)} a ${pesos(item.high.price)}</span>`, note: "Precio más bajo y más alto" };
  const cells = !item.fresh ? [
    { label: "Último precio informado", value: html`<span class="pm-range">${dayAndMonth(item.date)}</span>`, note: `${pesos(item.price)} ${facts.theUnit}` },
    range,
    { label: "Días con precio", value: html`<span class="pm-range">${item.seen}</span>`, note: "En los 12 meses anteriores a esa fecha" },
  ] : [
    { label: "En una semana", value: item.week ? changeTag(item.week.ratio) : "—", note: item.week ? `Costaba ${pesos(item.week.price)} el ${dayAndMonth(item.week.date)}` : "Sin un precio comparable de hace una semana" },
    { label: "En un año", value: item.year ? changeTag(item.year.ratio) : "—", note: item.year ? `Costaba ${pesos(item.year.price)} en estas fechas de ${item.year.year}` : "Sin un precio comparable de hace un año" },
    item.normal
      ? { label: "Para esta fecha", value: html`<span class="pm-verdict" data-verdict="${item.normal.verdict}">${verdictLabel(item.normal.verdict, item.product)}</span>`, note: `Lo habitual en estas semanas: ${pesos(item.normal.price)}` }
      : range,
  ];
  return html`<dl class="pm-readings">${cells.map(({ label, value, note }) => html`<div><dt>${label}</dt><dd>${value}</dd><dd class="pm-readings__note">${note}</dd></div>`)}</dl>`;
}

const optionName = (row, product) => `${capital(specName(row, product, { noun: false }) || "Sin variedad informada")}, ${unitName(row.unit)}`;

/**
 * «¿Te están cobrando caro?»: the reader's own price against the wholesale one. Works out in the browser; nothing is
 * sent. The mask keeps that true: without it, Microsoft Clarity records the answer that appears in the card.
 */
function checker(item, facts) {
  const options = item.rows.filter((row) => row.each && KINDS[row.kind]).slice(0, 12);
  if (!item.fresh || !options.length || !item.size) return { markup: "", options: [] };
  const at = Math.max(0, options.findIndex((row) => row.variety === item.variety && row.quality === item.quality && row.unit === item.unit));
  const words = facts.words;
  return {
    options,
    selected: at,
    markup: html`<section id="comparar" class="v3-block" data-v3-section="precio_hoy_comparar" aria-labelledby="comparar-titulo">
<div class="pm-intro"><h2 id="comparar-titulo" class="v3-h2">¿Te están cobrando ${facts.plural ? "caros" : item.product.gender === "f" ? "cara" : "caro"} ${words.the} ${facts.name}?</h2>
<p class="v3-body">Escribe lo que pagas y compáralo con el precio mayorista. Se calcula en tu navegador: no guardamos ni enviamos tu precio.</p></div>
<div class="v3-card v3-card--panel pm-check" data-pm-check data-clarity-mask="true">
<form class="pm-check__form" novalidate><div class="pm-check__wide"><label class="v3-label" for="pm-option">Qué compras</label><select id="pm-option" class="v3-input" name="option">${options.map((row, index) => html`<option value="${index}"${raw(index === at ? " selected" : "")}>${optionName(row, item.product)}</option>`)}</select></div>
<div><label class="v3-label" for="pm-price">Cuánto te cobran</label><div class="pm-money"><span aria-hidden="true">$</span><input id="pm-price" class="v3-input" name="price" inputmode="numeric" autocomplete="off" placeholder="${pesos(item.price / IVA).slice(1)}"></div>
<div class="pm-check__quick"><p data-pm-quick aria-live="polite"></p><a class="v3-text-link" href="#pm-result" data-pm-quick-go hidden>Ver detalle${icon("down")}</a></div></div>
<div><label class="v3-label" for="pm-per">Por cuánto</label><select id="pm-per" class="v3-input" name="per"><option value="format">${capital(facts.unit)}</option><option value="one">${capital(KINDS[item.size.kind].one)}</option></select></div>
<fieldset class="pm-check__wide"><legend class="v3-label">Ese precio es</legend><div class="v3-seg v3-seg--block"><label class="v3-seg__item pm-radio"><input type="radio" name="tax" value="net" checked><span>Neto (factura)</span></label><label class="v3-seg__item pm-radio"><input type="radio" name="tax" value="gross"><span>Con IVA</span></label></div></fieldset>
<div class="pm-check__wide"><label class="v3-label" for="pm-month"><span data-many>${KINDS[item.size.kind].howMany}</span> compras al mes <span class="pm-optional">(opcional)</span></label><input id="pm-month" class="v3-input" name="month" inputmode="numeric" autocomplete="off" placeholder="100"></div></form>
<div class="pm-check__result" id="pm-result"><div data-pm-empty><p class="v3-label">${capital(facts.unit)} ${facts.at}</p>
<dl class="pm-pair"><div><dt>Neto</dt><dd class="v3-figure">${pesos(item.price / IVA)}</dd></div><div><dt>Con IVA</dt><dd class="v3-figure">${pesos(item.price)}</dd></div></dl>
<p class="v3-small">Tu factura muestra el valor neto. ODEPA informa el precio con IVA. Aquí los igualamos antes de comparar.</p></div><div data-pm-answer hidden></div></div></div></section>`,
  };
}

function marketsSection(item, facts) {
  if (item.markets.length < 2) return "";
  const { kind } = facts;
  const top = Math.max(...item.markets.map((row) => row.each ?? row.price));
  const { same, cheapest, lowest } = facts;
  const reference = same.find((row) => row.market === item.market);
  const others = item.markets.length - same.length;
  const notes = { igual: "", formato: "Otro formato", calidad: "Otra calidad", variedad: "Otra variedad" };
  // Two prices of different days cannot be subtracted: between them the whole market may have moved.
  const sameDay = lowest && reference && lowest.date === reference.date;
  const saving = sameDay && !lowest.rows.includes(reference) ? 1 - cheapest.price / reference.price : 0;
  const best = (row) => lowest && !lowest.all && lowest.rows.includes(row);
  const reported = `los ${same.length} mercados que informaron esta semana la misma variedad, calidad y formato`;
  const other = (row) => (row.match === "formato" ? notes.formato : row.match === "variedad" && !varietyName(row.variety, item.product) ? `Variedad no informada, ${specName(row, item.product, { noun: false })}` : `${notes[row.match]}: ${specName(row, item.product, { noun: false })}`);
  return html`<section id="mercados" class="v3-block" data-v3-section="precio_hoy_mercados" aria-labelledby="mercados-titulo">
<div class="pm-intro"><h2 id="mercados-titulo" class="v3-h2">Dónde ${facts.plural ? "están más baratos" : item.product.gender === "f" ? "está más barata" : "está más barato"}.</h2>
<p class="v3-body">${cheapest
    ? `${lowest.all ? `${capital(reported)} tienen el mismo precio` : `${lowest.names} ${lowest.rows.length > 1 ? "tienen" : "tiene"} el menor precio entre ${reported}`}: ${pesos(cheapest.price)}${sameDay || !lowest.date ? "" : ` el ${dayAndMonth(lowest.date)}`}${saving >= 0.01 ? `, un ${percent(saving)} menos que ${marketBySlug.get(item.market).short}` : ""}.`
    : "Esta semana no hay dos mercados con la variedad, calidad y formato de esta página. Úsalos como referencia, no como comparación exacta."}</p></div>
<div class="v3-table-wrap"><table class="v3-table pm-markets"><caption class="sr-only">Precio ${facts.words.of} ${facts.name} por mercado mayorista</caption>
<thead><tr><th scope="col">Mercado</th><th scope="col">${kind ? capital(kind.per) : "Precio"}</th><th scope="col" class="pm-wide"><span class="sr-only">Barra del precio</span></th><th scope="col">Se vende como</th></tr></thead>
<tbody>${item.markets.map((row) => html`<tr${raw(best(row) ? ' data-best=""' : "")}><th scope="row"><a href="${marketPath(row.market)}">${marketBySlug.get(row.market).short}</a>${best(row) ? html`<span class="v3-badge" data-tone="ok">Menor precio</span>` : ""}</th>
<td class="pm-num">${pesos(row.each ?? row.price)}</td><td class="pm-wide" aria-hidden="true"><span class="pm-bar"${raw(row.match === "igual" ? "" : ' data-other=""')} style="--w:${(((row.each ?? row.price) / top) * 100).toFixed(1)}%"></span></td>
<td><span class="pm-sold">${pesos(row.price)} ${unitWithArticle(row.unit)}</span><span class="pm-sub">${[row.match === "igual" ? "" : other(row), capital(dayAndMonth(row.date))].filter(Boolean).join(" · ")}</span></td></tr>`)}</tbody></table></div>
<p class="v3-hint">${others && cheapest ? html`<span class="pm-wide">Las barras tenues son de otra variedad, calidad o formato, y no compiten por el menor precio. </span>` : ""}Suma el flete antes de cambiar de mercado.</p></section>`;
}

function varietiesSection(item, facts) {
  if (item.rows.length < 2) return html`<section class="v3-block pm-intro" aria-labelledby="variedades-titulo"><h2 id="variedades-titulo" class="v3-h2">Antes de comparar.</h2><p class="v3-body">${item.product.about}</p></section>`;
  // The reference of the page opens the table.
  const own = (row) => row.variety === item.variety && row.quality === item.quality && row.unit === item.unit;
  const shown = [...item.rows.filter(own), ...item.rows.filter((row) => !own(row))].slice(0, 16);
  return html`<section id="variedades" class="v3-block" data-v3-section="precio_hoy_variedades" aria-labelledby="variedades-titulo">
<div class="pm-intro"><h2 id="variedades-titulo" class="v3-h2">Por variedad, calidad y formato.</h2><p class="v3-body">Todo lo que ${marketBySlug.get(item.market).short} informó de ${facts.name} en su último día. ${item.product.about}</p></div>
<div class="v3-table-wrap"><table class="v3-table pm-rows"><caption class="sr-only">Precios de ${facts.name} ${facts.at} por variedad, calidad y formato</caption>
<thead><tr><th scope="col">Variedad y calidad</th><th scope="col">Formato</th><th scope="col">Precio</th><th scope="col">${item.size ? capital(KINDS[item.size.kind].per) : "Por unidad"}</th><th scope="col">En una semana</th></tr></thead>
<tbody>${shown.map((row) => html`<tr><th scope="row">${capital(varietyName(row.variety, item.product) || facts.name)}<span class="pm-sub">${capital(qualityName(row.quality, item.product))}</span></th><td data-label="Formato">${capital(unitName(row.unit))}</td><td data-label="Precio" class="pm-num">${pesos(row.price)}${row.min < row.max ? html`<span class="pm-sub">${pesos(row.min)} a ${pesos(row.max)}</span>` : ""}</td><td data-label="${row.kind ? capital(KINDS[row.kind].per) : "Por unidad"}" class="pm-num">${row.each ? pesos(row.each) : "—"}${row.each && item.size && row.kind !== item.size.kind ? html`<span class="pm-sub pm-wide">${capital(KINDS[row.kind].per)}</span>` : ""}</td><td data-label="En una semana">${row.week ? changeTag(row.week.ratio) : html`<span class="pm-none">Sin dato</span>`}</td></tr>`)}</tbody></table></div></section>`;
}

function calendarSection(item, facts) {
  const { calendar, season } = item;
  const now = Number(item.latest.slice(5, 7)) - 1;
  const { plural, words, name } = facts;
  const ending = plural ? "os" : words.ending;
  if (calendar) {
    const known = calendar.months.filter((month) => month.ratio !== null);
    const top = Math.max(...known.map((month) => Math.abs(month.ratio)), 0.1);
    // A phone has room for three figures: the cheapest month, the dearest and this one.
    const ends = known.length ? [Math.min, Math.max].map((pick) => pick(...known.map((month) => month.ratio))) : [];
    const { cheap, dear } = monthNames(calendar);
    const was = [cheap.length && `más barat${ending} en ${list(cheap)}`, dear.length && `más car${ending} en ${list(dear)}`].filter(Boolean);
    const said = was.length ? `${words.the} ${name} ${plural ? "estuvieron" : "estuvo"} casi siempre ${list(was)}`
      : known.every((month) => Math.abs(month.ratio) < 0.05) ? "el precio cambió poco de un mes a otro" : "ningún mes fue casi siempre más barato ni más caro: cambió con cada cosecha";
    return html`<section id="meses" class="v3-block" data-v3-section="precio_hoy_meses" aria-labelledby="meses-titulo">
<div class="pm-intro"><h2 id="meses-titulo" class="v3-h2">Cuándo ${plural ? "bajan" : "baja"} de precio.</h2>
<p class="v3-body">${spanOf(calendar)}, ${said}.${was.length ? " Sirve para planificar la carta; no asegura lo que pasará este año." : ""}</p></div>
<ol class="pm-months" aria-label="Diferencia de cada mes con el precio habitual del año">${calendar.months.map((month, index) => html`<li${raw(`${index === now ? ' data-now=""' : ""}${index === now || ends.includes(month.ratio) ? ' data-mark=""' : ""}`)} data-way="${month.ratio === null ? "nada" : direction(month.ratio)}" style="--v:${month.ratio === null ? 0 : (month.ratio / top).toFixed(3)}"><span class="pm-months__bar" aria-hidden="true"></span><span class="pm-months__value">${month.ratio === null ? "—" : moved(month.ratio) ? signed(month.ratio) : "0%"}</span><span class="pm-months__name"><abbr title="${month.name}">${month.name.slice(0, 3)}</abbr></span></li>`)}</ol>
<p class="v3-hint">Diferencia con el precio habitual de cada año. La marca señala el mes en curso.</p></section>`;
  }
  if (season.filter(Boolean).length === 0 || season.every(Boolean)) return "";
  const names = MONTHS.filter((_, index) => season[index]);
  return html`<section id="meses" class="v3-block" data-v3-section="precio_hoy_meses" aria-labelledby="meses-titulo">
<div class="pm-intro"><h2 id="meses-titulo" class="v3-h2">Cuándo hay ${name}.</h2><p class="v3-body">Desde 2023, al menos tres mercados informaron precios de ${name} casi todos los años en ${list(names)}. En los demás meses informan menos mercados, o no todos los años.</p></div>
<ol class="pm-season" aria-label="Meses con precios en al menos tres mercados">${MONTHS.map((month, index) => html`<li${raw(season[index] ? ' data-on=""' : "")}${raw(index === now ? ' data-now=""' : "")}><abbr title="${month}">${month.slice(0, 3)}</abbr><span class="sr-only">: ${season[index] ? "con precios" : "con menos mercados"}</span></li>`)}</ol></section>`;
}

function shelfSection(item, facts) {
  const { shelf } = item;
  if (!shelf || !(shelf.supermercado || shelf.feria)) return "";
  const kind = KINDS[shelf.kind];
  const steps = [
    { name: `Mayorista ${facts.at}`, price: shelf.wholesale.price, note: shelf.wholesale.week ? `Semana al ${dayAndMonth(shelf.wholesale.week)}` : capital(dayAndMonth(item.date)) },
    shelf.feria && { name: "Feria libre", price: shelf.feria.price, note: `Semana al ${dayAndMonth(shelf.feria.week)}` },
    shelf.supermercado && { name: "Supermercado", price: shelf.supermercado.price, note: `Semana al ${dayAndMonth(shelf.supermercado.week)}` },
  ].filter(Boolean);
  const top = Math.max(...steps.map((step) => step.price));
  const last = steps[steps.length - 1];
  const times = last.price / shelf.wholesale.price;
  const where = last.name === "Supermercado" ? "el supermercado" : "la feria";
  // The three are of that week. In present, it would contradict a price of today that already moved.
  const { week } = shelf.wholesale;
  const cost = week ? "costó" : "cuesta";
  const said = times >= 1.95 ? `${times.toFixed(1).replace(".", ",").replace(",0", "")} veces el precio mayorista${week ? " de esos días" : ""}` : `un ${percent(times - 1)} más que al por mayor`;
  return html`<section id="canales" class="v3-block pm-split" data-v3-section="precio_hoy_canales" aria-labelledby="canales-titulo">
<div><h2 id="canales-titulo" class="v3-h2">Mayorista, feria o supermercado.</h2>
<p class="v3-body">En Santiago, ${week ? `en la semana al ${dayAndMonth(week)}, ` : ""}${kind.the} ${times > 1.01 ? `${cost} en ${where} ${said}. ${times > 4 ? "Es tanta la diferencia que lo más probable es que sea otro calibre o envase." : "Esa diferencia paga el traslado, la pérdida y vender de a poco."}` : times < 0.99 ? `costó en ${where} un ${percent(1 - times)} menos que al por mayor. Pasa cuando el precio mayorista acaba de subir o la calidad es otra.` : `${cost} casi lo mismo en ${where} que al por mayor.`}</p>
${shelf.sameVariety ? "" : html`<p class="v3-hint">Los precios de feria y supermercado son de otra variedad.</p>`}</div>
<dl class="pm-shelf">${steps.map((step, index) => html`<div><dt>${step.name}<span class="pm-sub">${step.note}</span></dt><dd><span class="pm-bar" aria-hidden="true"${raw(index === 0 ? "" : ' data-other=""')} style="--w:${((step.price / top) * 100).toFixed(1)}%"></span><span class="pm-num">${pesos(step.price)}</span></dd></div>`)}</dl></section>`;
}

/** What a serving costs: arithmetic with the loss the reader chooses, never a waste figure of ours. */
function servingSection(item, facts) {
  if (!item.fresh || item.product.pods || !item.each || !["kilo", "unidad"].includes(item.size.kind)) return "";
  const byKilo = item.size.kind === "kilo";
  const cost = item.each / IVA;
  const clean = (value) => pesos(value < 10 ? Math.max(1, value) : value);
  const rows = byKilo
    ? [100, 150, 200, 250].map((grams) => [`${grams} g`, [0, 0.1, 0.2, 0.3].map((loss) => clean((cost * grams) / 1000 / (1 - loss)))])
    : null;
  if (!byKilo && cost < 300) return "";
  const parts = byKilo ? null : [2, 4, 6, 8, 10].map((count) => [count, clean(cost / count)]);
  return html`<section id="porcion" class="v3-block pm-split" data-v3-section="precio_hoy_porcion" aria-labelledby="porcion-titulo">
<div><h2 id="porcion-titulo" class="v3-h2">Cuánto cuesta en el plato.</h2>
<p class="v3-body">${byKilo ? `A ${pesos(cost)} netos el kilo, 200 gramos de ${facts.name} cuestan ${rows[2][1][0]}. Si botas un 20% al limpiar, cuestan ${rows[2][1][2]}.` : `A ${pesos(cost)} netos la unidad, si sacas 4 porciones cada una cuesta ${parts[1][1]}.`}</p>
<p class="v3-hint">${byKilo ? "Gramos servidos. Para saber cuánto botas, pesa antes y después de limpiar." : "Valor neto, sin IVA y sin contar lo que se bota."}</p></div>
<div class="v3-table-wrap">${byKilo
    ? html`<table class="v3-table pm-plate"><caption class="sr-only">Costo neto por porción según lo que se bota al limpiar</caption><thead><tr><th scope="col">Porción</th><th scope="col">Sin pérdida</th><th scope="col">Botas 10%</th><th scope="col">Botas 20%</th><th scope="col">Botas 30%</th></tr></thead><tbody>${rows.map(([label, costs]) => html`<tr><th scope="row">${label}</th>${costs.map((value) => html`<td class="pm-num">${value}</td>`)}</tr>`)}</tbody></table>`
    : html`<table class="v3-table pm-plate"><caption class="sr-only">Costo neto por porción según cuántas salen de una unidad</caption><thead><tr><th scope="col">Porciones por unidad</th><th scope="col">Cuesta cada una</th></tr></thead><tbody>${parts.map(([count, value]) => html`<tr><th scope="row">${count}</th><td class="pm-num">${value}</td></tr>`)}</tbody></table>`}</div></section>`;
}

/** The next product to look at, with its own price: a link that already says something. */
export const productLink = (item) => html`<a class="pm-tile" href="${productPath(item.product.slug)}"><span class="pm-tile__name">${capital(item.product.name)}</span><span class="pm-tile__price">${pesos(item.price)}</span><span class="pm-tile__unit">${capital(unitName(item.unit))}</span><span class="pm-tile__change">${item.date !== item.latest ? `Precio del ${shortDay(item.date)}` : item.week ? html`${changeTag(item.week.ratio)} en una semana` : ""}</span></a>`;

/** What Google shows under the title: the product, its price and its date first; then only what the page really has. */
function describe(item, facts) {
  const sale = capital(saleOf(item.unit, manyOf(item)));
  const comma = sale.includes(", ") ? "," : "";
  if (!item.today) {
    const sold = `${sale}${comma} se vendió a ${pesos(item.price)} ${facts.at} el ${facts.date}. Revisa su historia de precios`;
    const whole = `${sold} y en qué mercados se informa.`;
    return item.markets.length > 1 && whole.length <= 160 ? whole : `${sold}.`;
  }
  const price = `${sale}${comma} ${costs(item.unit)} ${pesos(item.price)} ${facts.at} (${dayAndMonth(item.date)}).`;
  const year = item.year && moved(item.year.ratio) ? ` Un ${moreOrLess(item.year.ratio)} que hace un año.` : "";
  const dear = item.normal ? ` mira si ${facts.be} ${verdictWord("caro", item.product)} para la fecha y` : "";
  const options = [`${price}${year} Compara mercados,${dear} revisa lo que te cobran.`, `${price} Compara mercados,${dear} revisa lo que te cobran.`, `${price}${year} Compara mercados y lo que te cobran.`, `${price} Compara mercados y lo que te cobran.`]
    .map((text) => (dear ? text : text.replace("mercados, revisa", "mercados y revisa")));
  return options.find((text) => text.length <= 160) ?? options[3];
}

export function productPage(item, { bySlug, published, modified }) {
  const { product } = item;
  const facts = productFacts(item);
  const questions = productQuestions(item, facts);
  const { words, name } = facts;
  const path = productPath(product.slug);
  const check = checker(item, facts);
  const heading = `Precio ${words.of} ${name}${facts.now}`;
  const related = product.related.map((slug) => bySlug.get(slug)).filter(Boolean).slice(0, 4);
  const page = {
    path,
    name: heading,
    crumb: capital(name),
    trail: [{ name: "Precios mayoristas", path: SECTION }],
    title: title60([`${heading} en Chile: ${facts.unit} | Ruka`, `${heading} en Chile por mayor | Ruka`, `${heading} en Chile | Ruka`]),
    description: describe(item, facts),
    image: `/og-v3/precios/${product.slug}.png`,
    imageAlt: `Precio mayorista ${words.of} ${name} en Chile, actualizado con datos de ODEPA`,
    published, modified, questions,
    cite: `Ruka, con datos de ODEPA. «${heading}»: ${pesos(item.price)} ${facts.theUnit} ${facts.at}, ${fullDate(item.date)}. https://www.ruka.ai${path}`,
    data: {
      product: product.slug, name, start: item.chart.start, end: item.chart.end, year: item.chart.year.map(([day, price]) => [day - item.chart.start, price]), band: item.chart.band.map(([day, ...prices]) => [day - item.chart.start, ...prices]),
      all: item.chart.all.length > 70 ? item.chart.all : [],
      ...(check.options.length ? { check: {
        place: marketBySlug.get(item.market).short, at: facts.at, date: dayAndMonth(item.date),
        options: check.options.map((row) => ({ name: specName(row, product), unit: unitName(row.unit), the: unitWithArticle(row.unit), price: row.price, size: row.price / row.each, kind: row.kind })),
        shelf: item.shelf && item.shelf.sameVariety && check.options[check.selected].kind === item.shelf.kind ? { option: check.selected, feria: item.shelf.feria?.price ?? null, supermercado: item.shelf.supermercado?.price ?? null, week: dayAndMonth((item.shelf.supermercado ?? item.shelf.feria).week) } : null,
      } } : {}),
    },
  };
  page.body = html`<header class="pm-hero"><div class="pm-hero__copy">${trailNav(page)}
${informed(item)}
<h1 class="pm-title"><span class="pm-title__name">${heading}</span> <span class="pm-title__price">${pesos(item.price)}</span> <span class="pm-title__unit">${facts.theUnit}</span></h1>
<p class="pm-spec">${capital(facts.spec)}, ${facts.at}.${facts.apart ? html` <strong>${facts.each}</strong>, con IVA.` : " Con IVA."}</p>
<p class="v3-lead pm-lead">${[facts.sentences.normal, facts.sentences.year].filter(Boolean).join(" ") || facts.sentences.price}</p>
${check.options.length ? html`<p class="pm-hero__go"><a class="v3-btn v3-btn--lg" href="#comparar" data-pm-jump>Comparar con lo que pago${icon("down", "v3-btn__icon")}</a></p>` : ""}</div>
${chartFigure(item, facts)}</header>
${readings(item, facts)}
${check.markup}
${marketsSection(item, facts)}
${varietiesSection(item, facts)}
${calendarSection(item, facts)}
${shelfSection(item, facts)}
${servingSection(item, facts)}
${offer("precio_hoy_oferta", `¿Y ${facts.plural ? "los" : product.gender === "f" ? "la" : "el"} que ya compraste, a cuánto ${facts.plural ? "salieron" : "salió"}?`)}
${disclosures(questions)}
${related.length ? html`<section class="v3-block" aria-labelledby="otros"><h2 id="otros" class="v3-h2">Otros precios.</h2><div class="pm-tiles">${related.map(productLink)}</div><p class="pm-links"><a class="v3-text-link" href="${SECTION}">Ver todos los productos${icon("right")}</a></p></section>` : ""}
${source(page, { csv: `${path}.csv`, csvLabel: "Descargar la historia en CSV" })}`;
  return page;
}
