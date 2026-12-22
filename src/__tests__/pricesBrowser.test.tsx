import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { comparePrice, readAmount, type CheckOption } from "@/prices/check";
import { startChecker } from "@/prices/checker";
import { startChrome } from "@/prices/chrome";
import { PRICES_BODY, renderPricesFrame } from "@/prices/frame";
import { startLists } from "@/prices/lists";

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
