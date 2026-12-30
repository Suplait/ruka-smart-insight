import "./base.css";
import "@/styles/v3/base.css";
import "@/styles/v3/marketing.css";
import "@/styles/v3/system.css";
import "@/styles/v3/chrome.css";
import "./styles.css";
import { trackV3 } from "@/utils/v3Onboarding";
import { startChart, type ChartData } from "./chart";
import { copyText, startChecker, type CheckData } from "./checker";
import { startChrome } from "./chrome";
import { startDownload } from "./download";
import { startLists } from "./lists";

/**
 * Browser side of /precios-mayoristas. The pages arrive complete from the server (scripts/prices/render.mjs): without
 * this file they still show every price, table and answer.
 */
type PageData = Partial<ChartData> & { product?: string; check?: CheckData };

/** Name of this section in the portal when the visit brings no campaign of its own. */
const CAMPAIGN = "precio-hoy";

/** «Hoy» and «ayer» only when they are true on the clock of Santiago. The date itself is always in the page. */
function when() {
  const santiago = (at: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(at);
  const now = Date.now();
  for (const line of document.querySelectorAll<HTMLElement>("[data-date]")) {
    const label = line.querySelector("[data-when]");
    if (!label || line.dataset.fresh === "no") continue;
    if (line.dataset.date === santiago(now)) {
      line.setAttribute("data-today", "");
      label.textContent = "Informado hoy";
    } else if (line.dataset.date === santiago(now - 86_400_000)) label.textContent = "Informado ayer";
  }
}

function copies(product: string) {
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
    const text = document.getElementById(button.dataset.copy ?? "")?.textContent;
    const label = button.querySelector("span");
    if (!text || !label) continue;
    button.hidden = false;
    const idle = label.textContent;
    button.addEventListener("click", async () => {
      label.textContent = (await copyText(text)) ? "Copiada" : "No se pudo copiar";
      trackV3("v3_price_copy", { product, what: "cita" });
      window.setTimeout(() => (label.textContent = idle), 2400);
    });
  }
}

function start() {
  const data = JSON.parse(document.getElementById("pm-data")?.textContent ?? "{}") as PageData;
  const product = data.product ?? "";
  when();
  startChrome(CAMPAIGN);
  const plot = document.querySelector<HTMLElement>("[data-pm-plot]");
  if (plot && data.year) {
    const show = startChart(plot, data as ChartData);
    const range = document.querySelector<HTMLElement>("[data-pm-range]");
    const span = document.querySelector<HTMLElement>("[data-pm-span]");
    if (range) {
      range.hidden = false;
      range.addEventListener("click", (event) => {
        const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>("[data-range]") : null;
        if (!button) return;
        for (const other of range.querySelectorAll("[data-range]")) other.setAttribute("aria-pressed", String(other === button));
        const all = button.dataset.range === "all";
        show(all ? "all" : "year");
        for (const key of document.querySelectorAll("[data-band-key]")) key.toggleAttribute("hidden", all);
        if (span) span.textContent = (all && span.dataset.all) || "en 12 meses";
      });
    }
  }
  const check = document.querySelector<HTMLElement>("[data-pm-check]");
  if (check && data.check) startChecker(check, data.check, product);
  document.querySelector("[data-pm-jump]")?.addEventListener("click", (event) => {
    event.preventDefault();
    // On a phone the keyboard takes half of the screen: the form goes to the top, without its heading.
    (window.matchMedia("(min-width: 1024px)").matches ? document.getElementById("comparar") : check)?.scrollIntoView();
    document.getElementById("pm-price")?.focus({ preventScroll: true });
  });
  copies(product);
  startLists();
  const csv = document.querySelector<HTMLDetailsElement>("[data-pm-csv]");
  if (csv) startDownload(csv);
}

start();
