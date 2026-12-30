import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import SiiExchangeLookupTool from "@/pages/SiiExchangeLookupTool";
import { LookupForm } from "@/components/tools/sii-exchange/LookupForm";
import { validRut } from "../../services/sii-exchange/rut.mjs";

const rut = "77.525.124-7";
const fixture = { rut, name: "Empresa de prueba", email: "xml@dte.haulmer.com", dteActive: true };

afterEach(() => {
  cleanup();
  localStorage.clear();
  history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("correo de intercambio SII", () => {
  it("normaliza RUT, acepta K y rechaza el dígito incorrecto", () => {
    expect(validRut(" 77.525.124 - 7 ")).toBe(rut);
    expect(validRut("10000013k")).toBe("10.000.013-K");
    expect(validRut("775251246")).toBeNull();
  });

  it("blocks invalid input and shows, copies and remembers a verified result", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      ...fixture, checkedAt: "2026-12-15T12:00:00Z",
    })));
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("fetch", fetch);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<LookupForm />);
    const field = screen.getByRole("textbox", { name: "RUT del contribuyente" });
    fireEvent.change(field, { target: { value: "775251246" } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: " 775251247 " } });
    expect((field as HTMLInputElement).value).toBe(rut);
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    expect(await screen.findByText(fixture.name)).toBeTruthy();
    expect(screen.getByText("Dominio de Haulmer")).toBeTruthy();
    expect(screen.getByRole("link", { name: fixture.email }).getAttribute("href")).toBe("mailto:xml@dte.haulmer.com");
    fireEvent.click(screen.getByRole("button", { name: "Copiar correo" }));
    expect(await screen.findByText("¡Correo copiado!")).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith(fixture.email);
    expect(localStorage.getItem("ruka.sii-exchange.recent")).toBe(JSON.stringify([rut]));
  });

  it("keeps the RUT after a temporary error and offers a retry", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response("{}", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...fixture, checkedAt: "2026-12-15T12:00:00Z" })));
    vi.stubGlobal("fetch", fetch);
    render(<LookupForm />);
    const field = screen.getByRole("textbox", { name: "RUT del contribuyente" }) as HTMLInputElement;
    fireEvent.change(field, { target: { value: rut } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    expect(await screen.findByText(/El directorio no respondió/)).toBeTruthy();
    expect(field.value).toBe(rut);
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText(fixture.name)).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("lets users disclose and clear local history", () => {
    localStorage.setItem("ruka.sii-exchange.recent", JSON.stringify([rut]));
    render(<LookupForm />);
    const summary = screen.getByText("RUT consultados");
    const details = summary.closest("details");
    expect(details?.open).toBe(false);
    fireEvent.click(summary);
    fireEvent.click(screen.getByRole("button", { name: "Borrar historial" }));
    expect(localStorage.getItem("ruka.sii-exchange.recent")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "RUT del contribuyente" }));
  });

  it("uses the V3 chrome and links directly to the purchases example", () => {
    render(<MemoryRouter><SiiExchangeLookupTool /></MemoryRouter>);
    const main = screen.getByRole("main");
    expect(screen.getByRole("navigation", { name: "Navegación principal" }).closest(".v3-root")).toBe(main.closest(".v3-root"));
    expect(screen.getByRole("contentinfo").closest(".v3-root")).toBe(main.closest(".v3-root"));
    expect(main.querySelector("[data-sii-exchange]")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Migas de pan" })).toBeTruthy();
    const cta = within(main).getByRole("link", { name: "Probar Ruka" });
    expect(cta.getAttribute("href")).toBe("https://onboarding.ruka.ai/selfonboarding?objective=purchases&stage=explore");
  });

  it("opens the requested help topic, switches sections and restores focus", async () => {
    render(<MemoryRouter><SiiExchangeLookupTool /></MemoryRouter>);
    const shortcut = screen.getByRole("link", { name: "Actualizar la casilla" });
    expect(screen.queryByRole("article")).toBeNull();
    fireEvent.click(shortcut);
    const dialog = await screen.findByRole("dialog", { name: "Actualizar la casilla" });
    expect(dialog.querySelector("ol")).toBeTruthy();
    expect(dialog.closest(".v3-root")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Preguntas frecuentes" }));
    expect(screen.getByRole("dialog", { name: "Preguntas frecuentes" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar ayuda" }));
    await vi.waitFor(() => expect(document.activeElement).toBe(shortcut));
  });

  it("waits for Turnstile and sends the token with the lookup", async () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "widget-test");
    let solved: (token: string) => void = () => {};
    const reset = vi.fn();
    const renderWidget = vi.fn((_element: HTMLElement, options: { callback: (token: string) => void }) => {
      solved = options.callback;
      return "widget";
    });
    vi.stubGlobal("turnstile", {
      render: renderWidget,
      remove: vi.fn(),
      reset,
    });
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      ...fixture, checkedAt: "2026-12-15T12:00:00Z",
    })));
    vi.stubGlobal("fetch", fetch);
    render(<LookupForm />);
    expect(renderWidget).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({ theme: "dark" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: rut } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    expect(fetch).not.toHaveBeenCalled();
    act(() => solved("valid-widget-token"));
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText(fixture.name)).toBeTruthy();
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ rut, turnstileToken: "valid-widget-token" });
    expect(reset).toHaveBeenCalledWith("widget");
  });

  it("shows the failure stage and a safe support reference", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(
      { error: "sii_legal_name_failed", requestId: "trace-123" }, { status: 503 },
    )));
    render(<LookupForm />);
    fireEvent.change(screen.getByRole("textbox", { name: "RUT del contribuyente" }), { target: { value: rut } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    expect(await screen.findByText(/No pudimos confirmar la razón social.*Referencia: trace-123/)).toBeTruthy();
  });

  it("shows a neutral service outage message for biller_company_unavailable without blaming the queried RUT", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(
      { error: "biller_company_unavailable", requestId: "9f72fd18-94cc-42e5-b485-f7264bf417c8" }, { status: 503 },
    )));
    render(<LookupForm />);
    fireEvent.change(screen.getByRole("textbox", { name: "RUT del contribuyente" }), { target: { value: "78.548.894-6" } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    const alert = await screen.findByText(/El servicio de consulta del SII no está disponible en este momento.*Referencia: 9f72fd18-94cc-42e5-b485-f7264bf417c8/);
    expect(alert.textContent).not.toMatch(/empresa.*habilitada/i);
  });

  it("offers K with the numeric keyboard", () => {
    render(<LookupForm />);
    const field = screen.getByRole("textbox", { name: "RUT del contribuyente" });
    expect(field.getAttribute("inputmode")).toBe("numeric");
    fireEvent.change(field, { target: { value: "10000013" } });
    fireEvent.click(screen.getByRole("button", { name: "Añadir K al RUT" }));
    expect((field as HTMLInputElement).value).toBe("10.000.013-K");
    expect(field.getAttribute("aria-invalid")).toBe("false");
  });

  it("prefills a shared RUT and explains a record without a mailbox", async () => {
    history.replaceState(null, "", `/?rut=${rut}`);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      ...fixture, email: null, dteActive: false, checkedAt: "2026-12-15T12:00:00Z",
    }))));
    render(<LookupForm />);
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe(rut);
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    expect(await screen.findByText(/no informó un correo/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Copiar correo" })).toBeNull();
  });
});
