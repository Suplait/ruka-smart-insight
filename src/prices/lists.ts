/** Search and category of a list of prices. The whole list is in the page: this only hides rows. */
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
/** «saco de papas» looks for «saco» and «papas», each from the start of a word: «piña» is not in «espinaca». */
const terms = (text: string) => plain(text).split(/[\s,()]+/).filter((word) => word && !/^(de|del|la|el|los|las|en)$/.test(word));

export function startLists() {
  const tools = document.querySelector<HTMLElement>("[data-pm-tools]");
  const list = document.querySelector<HTMLElement>("[data-pm-list]");
  if (!tools || !list) return;
  tools.hidden = false;
  const search = tools.querySelector<HTMLInputElement>('input[type="search"]');
  const buttons = Array.from(tools.querySelectorAll<HTMLButtonElement>("[data-category]"));
  const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-search]")).map((node) => ({ node, words: terms(node.dataset.search ?? ""), category: node.dataset.category ?? "" }));
  const count = document.querySelector<HTMLElement>("[data-pm-count]");
  const nothing = document.querySelector<HTMLElement>("[data-pm-nothing]");
  const more = tools.querySelector<HTMLButtonElement>("[data-pm-more]");
  let category = "";
  const apply = () => {
    const wanted = terms(search?.value ?? "");
    let shown = 0;
    const seen = new Set<string>();
    for (const row of rows) {
      const visible = (!category || row.category === category) && wanted.every((word) => row.words.some((own) => own.startsWith(word) || word === `${own}s`));
      row.node.hidden = !visible;
      // A search looks into every format, also the ones the short list leaves out.
      if (visible && (row.node.dataset.extra === undefined || wanted.length || !list.hasAttribute("data-short"))) {
        shown += 1;
        seen.add(row.node.dataset.name ?? String(shown));
      }
    }
    if (count) count.textContent = seen.size === 1 ? "1 producto" : `${seen.size} productos`;
    if (nothing) nothing.hidden = shown > 0;
  };
  search?.addEventListener("input", () => {
    list.toggleAttribute("data-searching", Boolean(search.value.trim()));
    apply();
  });
  more?.addEventListener("click", () => {
    const short = list.toggleAttribute("data-short");
    more.setAttribute("aria-pressed", String(!short));
    apply();
  });
  for (const button of buttons) button.addEventListener("click", () => {
    category = button.dataset.category ?? "";
    for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
    apply();
  });
  apply();
}
