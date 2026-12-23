/**
 * Reading version of a page (/precios-mayoristas/papa.md), taken from the same HTML so both always say the same.
 * It only understands what our own pages write.
 */
const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
const decode = (text) => text.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (found) => ENTITIES[found]);
const flat = (source) => decode(source.replace(/<span class="pm-sub">/g, " · ").replace(/<\/(?:p|div|dd|dt|span|h\d)>/g, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").replace(/\s+([.,:;])/g, "$1").replace(/^ ?· /, "").trim();

function links(source, origin) {
  return source.replace(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, label) => {
    const name = flat(label);
    if (!name) return "";
    return href.startsWith("#") ? name : `[${name}](${href.startsWith("/") ? origin : ""}${href})`;
  });
}

function table(source, origin) {
  const rows = [...source.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/<t[hd]\b([^>]*)>([\s\S]*?)<\/t[hd]>/g)].map(([, , cell]) => flat(links(cell, origin)).replace(/(\]\([^)\s]*\))(?=[^\s.,;:])/g, "$1 · ").replace(/\|/g, "\\|")));
  const [head, ...body] = rows;
  // Columns that only draw (the bars of a comparison) have no text at all.
  const used = head.map((_, column) => body.some((row) => row[column]));
  const line = (row) => `| ${row.filter((_, column) => used[column] ?? true).join(" | ")} |`;
  return [line(head), `|${" --- |".repeat(used.filter(Boolean).length)}`, ...body.map(line)].join("\n");
}

export function markdown(page, origin) {
  const blocks = [];
  const keep = (text) => `\n\n@@${blocks.push(text) - 1}@@\n\n`;
  let source = page.body.toString()
    .replace(/<(svg|script|style|noscript|form|button|nav)\b[\s\S]*?<\/\1>/g, "")
    // The drawing of the chart and its key: the table comes right after.
    .replace(/<div class="pm-plot__[xy]"[^>]*>[\s\S]*?<\/div>/g, "")
    .replace(/<p class="(?:pm-key|pm-hero__go)"[\s\S]*?<\/p>/g, "")
    .replace(/<summary\b[^>]*>(?!<h3>)[\s\S]*?<\/summary>/g, "")
    .replace(/<label\b[\s\S]*?<\/label>/g, "")
    .replace(/<span class="pm-months__value">([^<]*)<\/span><span class="pm-months__name"><abbr title="([^"]*)">[^<]*<\/abbr><\/span>/g, (_, value, month) => `${month}: ${value}`)
    .replace(/<([a-z]+)\b[^>]*\bhidden(?:="")?[^>]*>[^<]*<\/\1>/g, "")
    .replace(/<caption\b[\s\S]*?<\/caption>/g, "")
    .replace(/<\/dd>\s*<dd\b/g, "</dd>. <dd");
  source = source.replace(/<table\b[\s\S]*?<\/table>/g, (found) => keep(table(found, origin)));
  source = links(source, origin)
    .replace(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/g, (_, level, text) => keep(`${"#".repeat(Number(level))} ${flat(text)}`))
    .replace(/<dt\b[^>]*>([\s\S]*?)<\/dt>/g, (_, text) => `\n- **${flat(text)}:** `)
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/g, (_, text) => `\n- ${flat(text)}`)
    .replace(/<\/(?:p|div|section|dl|ul|ol|header|article|summary|details|figure|figcaption)>/g, "\n\n");
  const text = decode(source.replace(/<[^>]+>/g, " ")).split("\n").map((line) => line.replace(/\s+/g, " ").replace(/\s+([.,;:])/g, "$1").trim()).join("\n")
    // Links that a page draws as cards or buttons, side by side.
    .replace(/(\]\([^)\s]*\))(?=\[)/g, "$1\n")
    .replace(/@@(\d+)@@/g, (_, index) => blocks[Number(index)]).replace(/\n{3,}/g, "\n\n").replace(/^(- .*)\n\n(?=- )/gm, "$1\n").trim();
  return `---\ntitle: ${JSON.stringify(page.title)}\ndescription: ${JSON.stringify(page.description)}\nurl: ${origin}${page.path}\nupdated: ${page.modified}\n---\n\n${text}\n`;
}
