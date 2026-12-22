import { trackV3 } from "@/utils/v3Onboarding";
import { comparePrice, IVA, readAmount, type CheckOption, type Shelf } from "./check";

export type CheckData = { place: string; at: string; date: string; options: CheckOption[]; shelf: Shelf };

const WORDS = {
  kilo: { the: "el kilo", per: "por kilo", one: "Kilo", many: "kilos", howMany: "Cuántos kilos" },
  unidad: { the: "la unidad", per: "por unidad", one: "Unidad", many: "unidades", howMany: "Cuántas unidades" },
  atado: { the: "el atado", per: "por atado", one: "Atado", many: "atados", howMany: "Cuántos atados" },
  mata: { the: "la mata", per: "por mata", one: "Mata", many: "matas", howMany: "Cuántas matas" },
  paquete: { the: "el paquete", per: "por paquete", one: "Paquete", many: "paquetes", howMany: "Cuántos paquetes" },
} as const;
const pesos = (value: number) => `$${Math.round(value).toLocaleString("de-DE")}`;
const percent = (ratio: number) => `${Math.abs(Math.round(ratio * 100)).toLocaleString("de-DE")}%`;
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Builds nodes, never HTML: part of the text comes from what the visitor typed. */
function node(tag: string, attributes: Record<string, string> = {}, ...children: (Node | string)[]) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = node("textarea", { readonly: "", style: "position:fixed;opacity:0" }) as HTMLTextAreaElement;
    area.value = text;
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  }
}

export function startChecker(root: HTMLElement, data: CheckData, product: string) {
  const form = root.querySelector("form")!;
  const empty = root.querySelector<HTMLElement>("[data-pm-empty]")!;
  const answer = root.querySelector<HTMLElement>("[data-pm-answer]")!;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const quick = root.querySelector<HTMLElement>("[data-pm-quick]");
  const go = root.querySelector<HTMLElement>("[data-pm-quick-go]");
  let sent = "";
  let timer = 0;
  let typing = 0;
  const taxed = () => form.querySelector<HTMLInputElement>('input[name="tax"]:checked')?.value !== "net";
  /** The answer in one line beside the price: on a phone the whole one is below the fold. It is also what a screen reader hears. */
  const brief = (text: string) => {
    if (quick && quick.textContent !== text) quick.textContent = text;
    go?.toggleAttribute("hidden", !text);
  };

  const ladder = (rows: { name: string; price: number; you?: boolean }[]) => {
    const top = Math.max(...rows.map((row) => row.price));
    return node("dl", { class: "pm-ladder" }, ...rows.sort((a, b) => a.price - b.price).map((row) => node("div", row.you ? { "data-you": "" } : {}, node("dt", {}, row.name), node("dd", {}, pesos(row.price)), node("span", { class: "pm-bar", "aria-hidden": "true", ...(row.you ? {} : { "data-other": "" }), style: `--w:${Math.max(1, (row.price / top) * 100)}%` }))));
  };

  const update = () => {
    const option = data.options[Number(field("option").value)];
    const words = WORDS[option.kind];
    const price = readAmount(field("price").value);
    empty.hidden = price !== null;
    answer.hidden = price === null;
    if (price === null) return brief("");
    const net = !taxed();
    const result = comparePrice({ price, per: field("per").value === "one" ? "one" : "format", net, option });
    // The answer speaks in the same terms the visitor typed: net against net, gross against gross.
    const shown = (value: number) => (net ? value / IVA : value);
    const tax = net ? "netos" : "con IVA";
    if (result.doubtful) {
      brief("¿Es el precio por ese formato?");
      answer.replaceChildren(
        node("p", { class: "pm-answer__title" }, "¿Es el precio por ese formato?"),
        node("p", { class: "v3-body" }, `Te daría ${pesos(shown(result.mine))} ${words.per}, y ${data.at} está a ${pesos(shown(result.wholesale))}. ${option.size !== 1 ? `Revisa si lo que escribiste es por ${option.unit} o ${words.per}.` : `Aquí se compara ${words.per}.${result.ratio > 0 ? " Si ese es el total de una caja, un saco o una malla, divídelo por lo que trae." : ""}`}`),
      );
      return;
    }
    const more = result.ratio > 0;
    const title = result.reading === "parecido"
      ? node("p", { class: "pm-answer__title" }, `Pagas casi lo mismo que ${data.at}.`)
      : node("p", { class: "pm-answer__title" }, "Pagas ", node("b", { "data-way": more ? "sube" : "baja" }, `un ${percent(result.ratio)} ${more ? "más" : "menos"}`), ` que el precio mayorista ${data.at}.`);
    brief(result.reading === "parecido" ? "Pagas casi lo mismo." : `Pagas un ${percent(result.ratio)} ${more ? "más" : "menos"}.`);
    const shelf = data.shelf && data.shelf.option === Number(field("option").value) ? data.shelf : null;
    const rows = [
      { name: "Tú", price: shown(result.mine), you: true },
      { name: data.place, price: shown(result.wholesale) },
      ...(shelf?.feria ? [{ name: "Feria libre", price: shown(shelf.feria) }] : []),
      ...(shelf?.supermercado ? [{ name: "Supermercado", price: shown(shelf.supermercado) }] : []),
    ];
    const month = readAmount(field("month").value);
    const gap = (result.mine - result.wholesale) * (month ?? 0);
    const parts: Node[] = [title, node("div", {}, node("p", { class: "v3-label" }, `${capital(words.the)}, en pesos ${tax}`), ladder(rows), ...(shelf ? [node("p", { class: "v3-hint" }, `${[shelf.feria && "Feria", shelf.supermercado && "supermercado"].filter(Boolean).join(" y ").replace(/^s/, "S")}: semana al ${shelf.week}.`)] : []))];
    if (month && result.reading !== "parecido") parts.push(node("p", { class: "v3-body" }, `En ${month.toLocaleString("de-DE")} ${words.many} al mes son `, node("strong", {}, `${pesos(Math.abs(shown(gap)))} ${more ? "de diferencia" : "menos"}`), "."));
    if (result.reading === "sobre") {
      const message = `Hola. Estoy revisando mis compras. El ${data.date}, ${option.name} se vendió en promedio a ${pesos(shown(result.wholesale))} ${tax} ${words.the} ${data.at}, según ODEPA. A mí me está llegando a ${pesos(shown(result.mine))} ${tax}, un ${percent(result.ratio)} más. Entiendo que hay reparto y otros costos. ¿Podemos revisar el precio?`;
      const button = node("button", { type: "button", class: "v3-btn v3-btn--ghost" }, "Copiar mensaje para mi proveedor");
      button.addEventListener("click", async () => {
        button.textContent = (await copyText(message)) ? "Mensaje copiado" : "No se pudo copiar";
        trackV3("v3_price_copy", { product, what: "mensaje" });
        window.setTimeout(() => (button.textContent = "Copiar mensaje para mi proveedor"), 2400);
      });
      parts.push(node("p", { class: "v3-small" }, "Pagar algo más es normal: el reparto, el crédito y la selección cuestan. Esto te da un número para conversarlo."), node("div", { class: "pm-answer__acts" }, button));
    } else if (result.reading === "bajo") parts.push(node("p", { class: "v3-small" }, "Es un buen precio. Confirma que la variedad, la calidad y el peso sean los mismos."));
    answer.replaceChildren(...parts);

    // One event per reading once the visitor stops typing. The price itself never leaves the browser.
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (sent === result.reading) return;
      sent = result.reading;
      trackV3("v3_price_check", { product, reading: result.reading });
    }, 1200);
  };

  field("option").addEventListener("change", () => {
    const option = data.options[Number(field("option").value)];
    const words = WORDS[option.kind];
    const per = field("per") as unknown as HTMLSelectElement;
    per.options[0].textContent = capital(option.unit);
    per.options[1].textContent = words.one;
    // Sold by the kilo already: the two choices would be the same one.
    per.options[1].hidden = per.options[1].disabled = option.size === 1;
    if (option.size === 1) per.value = "format";
    form.querySelector("[data-many]")!.textContent = words.howMany;
    example();
  });
  // The example is in the same terms as the choice beside it: an invoice shows net prices.
  const example = () => { field("price").placeholder = pesos(data.options[Number(field("option").value)].price / (taxed() ? 1 : IVA)).slice(1); };
  for (const choice of form.querySelectorAll('input[name="tax"]')) choice.addEventListener("change", example);
  // While somebody types, half a price would be answered as if it were the whole one.
  form.addEventListener("input", () => {
    window.clearTimeout(typing);
    typing = window.setTimeout(update, 450);
  });
  form.addEventListener("change", () => {
    window.clearTimeout(typing);
    update();
  });
  form.addEventListener("submit", (event) => event.preventDefault());
  field("option").dispatchEvent(new Event("change", { bubbles: true }));
}
