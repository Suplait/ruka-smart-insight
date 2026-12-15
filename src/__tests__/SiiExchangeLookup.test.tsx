import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LookupForm } from "@/components/tools/sii-exchange/LookupForm";
import { createLookup } from "../../services/sii-exchange/lookup.mjs";
import { validRut } from "../../services/sii-exchange/rut.mjs";

const rut = "77.525.124-7";
const fixture = { rut, name: "Empresa de prueba", email: "xml@dte.haulmer.com", dteActive: true };

afterEach(() => {
  cleanup();
  localStorage.clear();
  history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
});

describe("correo de intercambio SII", () => {
  it("normaliza RUT, acepta K y rechaza el dígito incorrecto", () => {
    expect(validRut(" 77.525.124 - 7 ")).toBe(rut);
    expect(validRut("10000013k")).toBe("10.000.013-K");
    expect(validRut("775251246")).toBeNull();
  });

  it("coalesces requests, retries once and reuses the same record for 72 hours", async () => {
    let now = Date.UTC(2026, 11, 15);
    const upstream = vi.fn().mockRejectedValueOnce(Error()).mockResolvedValue(fixture);
    const wait = vi.fn().mockResolvedValue(undefined);
    const lookup = createLookup({ upstream, now: () => now, wait });
    const [first, parallel] = await Promise.all([lookup("a", rut), lookup("b", "775251247")]);
    expect(first).toMatchObject({ status: 200, body: fixture });
    expect(parallel).toEqual(first);
    expect(wait).toHaveBeenCalledWith(500);
    expect(upstream).toHaveBeenCalledTimes(2);

    now += 72 * 3600_000 - 1;
    expect(await lookup("b", rut)).toEqual(first);
    expect(upstream).toHaveBeenCalledTimes(2);
    now++;
    expect((await lookup("b", rut)).body).not.toEqual(first.body);
    expect(upstream).toHaveBeenCalledTimes(3);
  });

  it("rate limits independently by IP and never caches mismatched data", async () => {
    let now = 0;
    const upstream = vi.fn().mockResolvedValue({ ...fixture, rut: "1-9" });
    const lookup = createLookup({ upstream, now: () => now, wait: async () => {} });
    for (let i = 0; i < 30; i++) expect((await lookup("a", "invalid")).status).toBe(400);
    expect((await lookup("a", rut)).status).toBe(429);
    expect((await lookup("b", rut)).status).toBe(503);
    now += 60_000;
    expect((await lookup("a", rut)).status).toBe(503);
    expect(upstream).toHaveBeenCalledTimes(4);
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
