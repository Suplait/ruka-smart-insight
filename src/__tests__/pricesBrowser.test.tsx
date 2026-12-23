import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { comparePrice, readAmount, type CheckOption } from "@/prices/check";
import { startChecker } from "@/prices/checker";
import { startChrome } from "@/prices/chrome";
import { startDownload } from "@/prices/download";
import { PRICES_BODY, renderPricesFrame } from "@/prices/frame";
import { startLists } from "@/prices/lists";
import { download } from "../../scripts/prices/layout.mjs";

/** src/prices gives the header, menu and links of the site their behaviour without React: V3Chrome.tsx is the reference. */
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("the comparison with what a business pays", () => {
  const sack: CheckOption = { name: "Papa Asterix", unit: "saco de 25 kilos", the: "el saco de 25 kilos", price: 16359, size: 25, kind: "kilo" };

  it("reads amounts the way people write them in Chile", () => {
    expect(["$16.359", "16359", "16 359", "1.200,50", "0,5", "12.5", "$ 1.250.000"].map(readAmount)).toEqual([16359, 16359, 16359, 1200.5, 0.5, 12.5, 1250000]);
    expect(["", "abc", "0", "$", ",", "1,2,3"].map(readAmount)).toEqual([null, null, null, null, null, null]);
  });

  it("adds the IVA to a net price before comparing", () => {
    const result = comparePrice({ price: 22000, per: "format", net: true, option: sack });
    expect(Math.round(result.mine)).toBe(1047);
    expect(result.ratio).toBeCloseTo(0.6, 2);
    expect(result.reading).toBe("sobre");
    expect(comparePrice({ price: 654, per: "one", net: false, option: sack }).reading).toBe("parecido");
    expect(comparePrice({ price: 12000, per: "format", net: false, option: sack }).reading).toBe("bajo");
  });

  it("doubts a price that looks like another unit", () => {
    expect(comparePrice({ price: 900, per: "format", net: true, option: sack }).doubtful).toBe(true);
    expect(comparePrice({ price: 22000, per: "one", net: true, option: sack }).doubtful).toBe(true);
  });
});

describe("the answer while somebody types", () => {
  const node = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = `<div id="check"><form><select name="option"><option value="0">Papa</option></select>
      <input name="price"><p data-pm-quick aria-live="polite"></p><a data-pm-quick-go hidden></a>
      <select name="per"><option value="format"></option><option value="one"></option></select>
      <input type="radio" name="tax" value="net" checked><input type="radio" name="tax" value="gross"><span data-many></span><input name="month"></form>
      <div data-pm-empty></div><div data-pm-answer hidden></div></div>`;
    startChecker(node("#check"), { place: "Lo Valledor", at: "en Lo Valledor", date: "22 de diciembre", options: [{ name: "papa", unit: "saco de 25 kilos", the: "el saco de 25 kilos", price: 11900, size: 25, kind: "kilo" }], shelf: { option: 0, feria: 1190, supermercado: null, week: "18 de diciembre" } }, "papa");
  });
  afterEach(() => vi.useRealTimers());
  const type = (text: string) => { node<HTMLInputElement>('[name="price"]').value = text; node('[name="price"]').dispatchEvent(new Event("input", { bubbles: true })); };

  it("waits for the whole price and then says it beside the field", () => {
    for (const text of ["1", "12", "120", "1200", "12000"]) type(text);
    expect(node("[data-pm-quick]").textContent).toBe("");
    vi.advanceTimersByTime(500);
    expect(node("[data-pm-quick]").textContent).toBe("Pagas un 20% más.");
    expect(node("[data-pm-quick-go]").hidden).toBe(false);
    expect(node("[data-pm-answer]").textContent).toContain("Feria: semana al 18 de diciembre.");
    type("");
    vi.advanceTimersByTime(500);
    expect(node("[data-pm-quick]").textContent).toBe("");
    expect(node("[data-pm-empty]").hidden).toBe(false);
  });

  it("does not repeat the same measure when the price already is by the kilo", () => {
    startChecker(node("#check"), { place: "Lo Valledor", at: "en Lo Valledor", date: "22 de diciembre", options: [{ name: "palta", unit: "kilo, en caja de 17 kilos", the: "el kilo", price: 3300, size: 1, kind: "kilo" }], shelf: null }, "palta");
    type("60000");
    vi.advanceTimersByTime(500);
    expect(node("[data-pm-answer]").textContent).toMatch(/Aquí se compara por kilo\. Si ese es el total de una caja/);
    type("100");
    vi.advanceTimersByTime(500);
    expect(node("[data-pm-answer]").textContent).toMatch(/Aquí se compara por kilo\.$/);
  });

  it("shows an example in the terms of the choice beside it", () => {
    const price = node<HTMLInputElement>('[name="price"]');
    expect(price.placeholder).toBe("10.000");
    node('[value="gross"]').click();
    expect(price.placeholder).toBe("11.900");
  });
});

describe("the frame without React", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", Observer);
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => undefined }));
    sessionStorage.clear();
    localStorage.clear();
    window.history.replaceState(null, "", "/precios-mayoristas/papa");
    document.body.innerHTML = renderPricesFrame().html.replace(PRICES_BODY, '<a class="v3-btn" data-v3-cta data-cta="precio_hoy_oferta" href="https://onboarding.ruka.ai/selfonboarding?stage=explore&objective=prices">Empezar gratis</a>');
    startChrome("precio-hoy");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });
  const node = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

  it("opens one panel at a time and closes it with Escape", () => {
    const triggers = [...document.querySelectorAll<HTMLButtonElement>("[data-v3-trigger]")];
    expect(triggers.length).toBeGreaterThan(1);
    for (const trigger of triggers) {
      trigger.click();
      expect(triggers.filter((each) => each.getAttribute("aria-expanded") === "true")).toEqual([trigger]);
      expect(document.getElementById(trigger.getAttribute("aria-controls")!)?.getAttribute("data-state")).toBe("open");
    }
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(node(".v3-header").hasAttribute("data-panel")).toBe(false);
    expect(document.activeElement).toBe(triggers[triggers.length - 1]);
  });

  it("opens the phone menu", () => {
    const button = node(".v3-header__menu-btn");
    button.click();
    expect(node(".v3-header").dataset.menu).toBe("open");
    expect(node(".v3-menu").dataset.state).toBe("open");
    expect(button.getAttribute("aria-label")).toBe("Cerrar el menú");
    button.click();
    expect(node(".v3-menu").dataset.state).toBe("closed");
  });

  it("finds every part of the frame it takes care of", () => {
    for (const selector of [".v3-header-sentinel", ".v3-nav", ".v3-header__actions", ".v3-header__mobile", ".v3-sticky", ".v3-footer", '.v3-footer__link--button[aria-haspopup="dialog"]']) expect(node(selector), selector).toBeTruthy();
  });

  it("carries the campaign of this section to the portal", () => {
    const address = new URL(node<HTMLAnchorElement>('[data-cta="precio_hoy_oferta"]').href);
    expect(address.searchParams.get("objective")).toBe("prices");
    expect(address.searchParams.get("utm_campaign")).toBe("precio-hoy");
  });
});

describe("the CSV in exchange for an address", () => {
  const node = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
  const file = () => new Response("fecha\r\n", { headers: { "Content-Disposition": 'attachment; filename="precios-papa.csv"' } });
  const problem = (status: number, body: object) => () => Promise.resolve(Response.json(body, { status }));
  const answers = (answer: () => Promise<Response>) => {
    const fetch = vi.fn((_address: string, _init: RequestInit) => answer());
    vi.stubGlobal("fetch", fetch);
    return fetch;
  };
  const wait = () => new Promise((resolve) => setTimeout(resolve, 5));
  const send = async (address: string) => {
    node<HTMLInputElement>("#pm-csv-email").value = address;
    node("form").dispatchEvent(new Event("submit", { cancelable: true }));
    await wait();
  };
  const events = () => (window.dataLayer ?? []).filter(({ event }: { event?: string }) => event?.startsWith("v3_price_csv")).map(({ event, file: name, first }: Record<string, unknown>) => [event, name, first]);
  const saved: string[] = [];
  /** A page as it arrives from the server: a second call is a visit to another page of the section. */
  const open = () => {
    document.body.innerHTML = download({ path: "/precios-mayoristas/papa" }, "papa", "Descargar la historia en CSV").toString();
    startDownload(node<HTMLDetailsElement>("[data-pm-csv]"));
  };
  beforeEach(() => {
    localStorage.clear();
    window.dataLayer = [];
    saved.length = 0;
    window.history.replaceState(null, "", "/precios-mayoristas/papa?utm_source=google&utm_medium=cpc");
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:precios" }));
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { saved.push(this.download); });
    open();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("opens the form in its place, sends what the server needs and starts the download", async () => {
    const fetch = answers(async () => file());
    node("summary").click();
    expect(node<HTMLDetailsElement>("details").open).toBe(true);
    expect(document.activeElement).toBe(node("#pm-csv-email"));
    await send(" ana@local.example ");
    const [address, init] = fetch.mock.calls[0];
    expect(address).toMatch(/\/api\/prices\/download$/);
    expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({ email: "ana@local.example", file: "papa", page: "/precios-mayoristas/papa", website: "", utm_source: "google", utm_medium: "cpc" });
    expect(saved).toEqual(["precios-papa.csv"]);
    expect(node("form").hidden).toBe(true);
    expect(node("[role=status]").textContent).toMatch(/^Listo, tu archivo se está descargando\..*no te pediremos el correo/);
    expect(document.activeElement).toBe(node("summary"));
    expect(events()).toEqual([["v3_price_csv_open", "papa", undefined], ["v3_price_csv", "papa", true]]);
    expect(JSON.stringify(window.dataLayer)).not.toContain("ana@");
  });

  it("asks for nothing inside an app that keeps no files, and says where to download", () => {
    const fetch = answers(async () => file());
    vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X) AppleWebKit/605.1.15 Mobile/23C55 Instagram 410.0.0.29.70");
    node("summary").click();
    expect(node("form").hidden).toBe(true);
    expect(node("[role=status]").textContent).toMatch(/no guarda archivos.*abrir en el navegador/);
    expect(fetch).not.toHaveBeenCalled();
    expect(events()).toEqual([]);
  });

  it("does not ask again in this browser, until somebody uses another address", async () => {
    answers(async () => file());
    node("summary").click();
    await send("ana@local.example");
    open();
    const fetch = answers(async () => file());
    node("summary").click();
    expect(node("form").hidden).toBe(true);
    await wait();
    expect((fetch.mock.calls[0][1].body as URLSearchParams).get("email")).toBe("ana@local.example");
    expect(saved).toHaveLength(2);
    expect(events().slice(-1)).toEqual([["v3_price_csv", "papa", false]]);
    node("[role=status] button").click();
    expect(node("form").hidden).toBe(false);
    expect(node<HTMLInputElement>("#pm-csv-email").value).toBe("");
    expect(localStorage.length).toBe(0);
  });

  it("explains each problem, keeps what was written and never says it is ready", async () => {
    node("summary").click();
    const quiet = answers(async () => file());
    await send("ana");
    expect(quiet).not.toHaveBeenCalled();
    expect(node("#pm-csv-problem").textContent).toMatch(/no parece válido/);
    const cases: [() => Promise<Response>, RegExp, boolean][] = [
      [problem(400, { message: "Ese dominio no recibe correos." }), /no recibe correos/, true],
      [problem(429, { message: "Recibimos muchas descargas" }), /muchas descargas/, false],
      [problem(503, { message: "No pudimos completar la descarga." }), /No pudimos completar/, false],
      [async () => new Response("", { status: 404 }), /No pudimos completar/, false],
      [() => Promise.reject(new TypeError("Failed to fetch")), /No pudimos completar/, false],
    ];
    for (const [answer, message, field] of cases) {
      answers(answer);
      await send("ana@local.example");
      expect(node("#pm-csv-problem").textContent).toMatch(message);
      expect(node("#pm-csv-email").hasAttribute("aria-invalid")).toBe(field);
      expect(node<HTMLInputElement>("#pm-csv-email").value).toBe("ana@local.example");
      expect(node("form").hidden).toBe(false);
      expect(node("[type=submit]").textContent).toBe("Descargar");
    }
    expect(saved).toEqual([]);
    expect(node("[role=status]").textContent).toBe("");
    expect(localStorage.length).toBe(0);
    node("#pm-csv-email").dispatchEvent(new Event("input"));
    expect(node("#pm-csv-problem").textContent).toBe("");
  });

  it("shows the form again when a remembered address stops working", async () => {
    localStorage.setItem("ruka_precios_correo", "ana@local.example");
    answers(problem(400, { message: "Ese dominio no recibe correos." }));
    node("summary").click();
    await wait();
    expect(node("form").hidden).toBe(false);
    expect(node("#pm-csv-problem").textContent).toMatch(/no recibe correos/);
  });

  it("fixes a misspelled domain with one press", async () => {
    node("summary").click();
    answers(problem(400, { message: "¿Quisiste escribir prueba-ruka@gmail.com?", suggestion: "prueba-ruka@gmail.com" }));
    await send("prueba-ruka@gmial.com");
    const fetch = answers(async () => file());
    node("#pm-csv-problem button").click();
    await wait();
    expect((fetch.mock.calls[0][1].body as URLSearchParams).get("email")).toBe("prueba-ruka@gmail.com");
    expect(saved).toEqual(["precios-papa.csv"]);
  });

  it("says when the file went by mail, and does not send twice while it waits", async () => {
    let finish = (_: Response) => {};
    const fetch = answers(() => new Promise((resolve) => { finish = resolve; }));
    node("summary").click();
    await send("ana@local.example");
    expect(node("[type=submit]").textContent).toBe("Preparando…");
    await send("ana@local.example");
    expect(fetch).toHaveBeenCalledTimes(1);
    finish(Response.json({ message: "Te mandamos el archivo a tu correo." }, { status: 202 }));
    await wait();
    expect(node("[role=status]").textContent).toMatch(/^Te mandamos el archivo a tu correo\./);
    expect(saved).toEqual([]);
  });
});

describe("the list of prices", () => {
  it("searches without accents and also in the formats the short list leaves out", () => {
    document.body.innerHTML = `<div data-pm-tools hidden><input type="search"><button data-category="" aria-pressed="true"></button><button data-category="fruta"></button><button data-pm-more aria-pressed="false"></button></div><p data-pm-count></p>
      <ul data-pm-list data-short><li data-search="Limón limones primera, amarillo malla de 18 kilos" data-name="limon" data-category="fruta"></li><li data-search="Espinaca" data-name="espinaca" data-category="verdura"></li><li data-search="Papa Asterix" data-name="papa" data-category="verdura"></li><li data-search="Papa Cardinal" data-name="papa" data-category="verdura" data-extra></li></ul><p data-pm-nothing hidden></p>`;
    startLists();
    const input = document.querySelector("input")!;
    const visible = () => [...document.querySelectorAll<HTMLElement>("li")].filter((row) => !row.hidden).map((row) => row.dataset.name);
    const type = (text: string) => { input.value = text; input.dispatchEvent(new Event("input")); };
    expect(document.querySelector("[data-pm-count]")!.textContent).toBe("3 productos");
    for (const text of ["limon", "Limón amarillo", "malla de limones", "mallas"]) {
      type(text);
      expect(visible(), text).toEqual(["limon"]);
    }
    // From the start of a word: «pina» is not «espinaca».
    type("piña");
    expect(visible()).toEqual([]);
    type("cardinal papa");
    expect(visible()).toEqual(["papa"]);
    expect(document.querySelector("[data-pm-count]")!.textContent).toBe("1 producto");
    type("mango");
    expect(document.querySelector<HTMLElement>("[data-pm-nothing]")!.hidden).toBe(false);
    type("");
    document.querySelectorAll<HTMLButtonElement>("[data-category]")[1].click();
    expect(visible()).toEqual(["limon"]);
  });
});
