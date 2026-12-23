import { attributedPortalUrl, socialAppBrowser, trackV3 } from "@/utils/v3Onboarding";

/**
 * The CSV at the end of each page of prices, in exchange for an address. The server checks it, keeps it and answers with
 * the file (api/prices/download.js). This browser remembers it: the next files start at once.
 */
const KEY = "ruka_precios_correo";
const TIMEOUT_MS = 25_000;
const INVALID = "Ese correo no parece válido. Revísalo y prueba de nuevo.";
const FAILED = "No pudimos completar la descarga. Prueba de nuevo en unos minutos.";

/** Without storage the page works the same and asks again. */
const remembered = () => {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};
const remember = (address: string) => {
  try {
    if (address) localStorage.setItem(KEY, address);
    else localStorage.removeItem(KEY);
  } catch {
    // Private browsing.
  }
};

type Answer = { file: Blob; name: string } | { sent: string } | { problem: string; suggestion?: string; field?: boolean };

async function ask(form: HTMLFormElement): Promise<Answer> {
  const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
  // Where the visit came from, with the same rules as the links to the portal.
  for (const [key, value] of new URL(attributedPortalUrl({})).searchParams) if (key.startsWith("utm_")) body.set(key, value);
  try {
    const response = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body, signal: AbortSignal.timeout?.(TIMEOUT_MS) });
    if (response.status === 200) return { file: await response.blob(), name: /filename="([^"]+)"/.exec(response.headers.get("Content-Disposition") ?? "")?.[1] ?? "precios.csv" };
    const { message = FAILED, suggestion } = (await response.json()) as { message?: string; suggestion?: string };
    return response.status === 202 ? { sent: message } : { problem: message, suggestion, field: response.status === 400 };
  } catch {
    return { problem: FAILED };
  }
}

export function startDownload(root: HTMLDetailsElement) {
  const summary = root.querySelector("summary")!;
  const form = root.querySelector("form")!;
  const email = form.querySelector<HTMLInputElement>('[name="email"]')!;
  const button = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const problem = form.querySelector<HTMLElement>('[role="alert"]')!;
  const status = root.querySelector<HTMLElement>('[role="status"]')!;
  const file = form.querySelector<HTMLInputElement>('[name="file"]')!.value;
  const idle = button.textContent;
  let sending = false;
  form.noValidate = true;

  const action = (text: string, act: () => void) => {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = text;
    element.addEventListener("click", act);
    return element;
  };
  const tell = (...content: (Node | string)[]) => {
    const line = document.createElement("p");
    line.className = "v3-small";
    line.append(...content);
    status.replaceChildren(...(content.length ? [line] : []));
  };
  const complain = (text: string, { field = false, suggestion = "" } = {}) => {
    problem.replaceChildren(text);
    if (suggestion) problem.append(" ", action("Usar ese correo", () => {
      email.value = suggestion;
      email.focus();
      void send();
    }));
    if (field) email.setAttribute("aria-invalid", "true");
    else email.removeAttribute("aria-invalid");
  };
  const showForm = () => {
    form.hidden = false;
    tell();
    email.focus();
    trackV3("v3_price_csv_open", { file });
  };

  async function send() {
    if (sending) return;
    complain("");
    email.value = email.value.trim();
    if (!email.checkValidity()) {
      complain(INVALID, { field: true });
      return email.focus();
    }
    const first = !form.hidden;
    sending = true;
    // Not `disabled`: it would take the focus away from who sends with the keyboard.
    button.setAttribute("aria-disabled", "true");
    button.textContent = "Preparando…";
    if (!first) tell("Preparando tu archivo…");
    const answer = await ask(form);
    sending = false;
    button.removeAttribute("aria-disabled");
    button.textContent = idle;
    if ("problem" in answer) {
      form.hidden = false;
      tell();
      complain(answer.problem, answer);
      if (answer.field && !answer.suggestion) email.focus();
      return;
    }
    remember(email.value);
    trackV3("v3_price_csv", { file, first });
    const other = action("Usar otro correo", () => {
      remember("");
      email.value = "";
      showForm();
    });
    if ("sent" in answer) tell(answer.sent, " ", other);
    else {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(answer.file);
      link.download = answer.name;
      link.textContent = "bájalo aquí";
      tell("Listo, tu archivo se está descargando. Si no lo ves, ", link, `. ${first && remembered() ? "La próxima vez no te pediremos el correo en este navegador. " : ""}`, other);
      link.click();
    }
    // The button that had the focus goes away with the form.
    if (first) summary.focus({ preventScroll: true });
    form.hidden = true;
  }

  summary.addEventListener("click", (event) => {
    if (root.open) return;
    // Opened here and not by the browser after the click: an iPhone only shows its keyboard inside the click.
    event.preventDefault();
    root.open = true;
    // The browsers inside Instagram and the like keep no files: asking for the address there would give nothing back.
    if (socialAppBrowser()) {
      form.hidden = true;
      return tell("El navegador de esta app no guarda archivos. Abre su menú, elige abrir en el navegador y descárgalo ahí.");
    }
    const known = remembered();
    if (!known) return showForm();
    form.hidden = true;
    email.value = known;
    void send();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void send();
  });
  email.addEventListener("input", () => {
    if (problem.textContent) complain("");
  });
}
