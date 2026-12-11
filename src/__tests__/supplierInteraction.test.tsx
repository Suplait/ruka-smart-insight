import { afterEach, describe, it, expect, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import SupplierProfilePage, { SuppliersIndex } from "@/pages/Suppliers";
import profiles from "../../config/supplier-profiles.json";
import manifest from "@/content/supplierManifest.json";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe("supplier discovery and recovery", () => {
  it("finds legal names/RUTs and recovers from an empty combined filter", async () => {
    const colun = profiles.find(row => row.slug === "colun")!;
    const fetch = vi.fn(async (url: string) => {
      const request = new URL(url, "https://www.ruka.ai");
      expect(request.pathname).toBe("/api/suppliers/search");
      expect(request.searchParams.get("q")).toBe("810941006");
      const entries = request.searchParams.get("category") ? [] : [colun];
      return { ok: true, json: async () => ({ entries, page: 1, total: entries.length }) };
    });
    vi.stubGlobal("fetch", fetch);
    const user = userEvent.setup(); render(<MemoryRouter><SuppliersIndex /></MemoryRouter>);
    const query = screen.getByLabelText("¿Qué proveedor buscas?");
    await user.type(query, "810941006");
    expect(await screen.findByRole("heading", { name: "Colun" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Agrosuper" })).toBeNull();
    await user.selectOptions(screen.getByLabelText("Rubro"), "Energía y servicios");
    expect(await screen.findByText("No encontramos esa empresa.")).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect((query as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("heading", { name: manifest.initial[0].name })).toBeTruthy();
  });
  it("aborts superseded searches and distinguishes a retryable error from no results", async () => {
    let completeFirst: (value: unknown) => void = () => {};
    const fetch = vi.fn()
      .mockImplementationOnce(() => new Promise(resolve => { completeFirst = resolve; }))
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ entries: [], total: 0, page: 1 }) });
    vi.stubGlobal("fetch", fetch);
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/proveedores?q=colun"]}><SuppliersIndex /></MemoryRouter>);
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    await user.type(screen.getByRole("searchbox"), "z");
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(await screen.findByRole("alert")).toBeTruthy();
    completeFirst({ ok: true, json: async () => ({ entries: [profiles[0]], total: 1, page: 1 }) });
    expect(screen.queryByText("No encontramos esa empresa.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("No encontramos esa empresa.")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("recovers from network error without trusting a wrong profile", async () => {
    const colun = profiles.find(row => row.slug === "colun")!;
    const fetch = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ ...colun, slug: "wrong-profile" }) }).mockResolvedValueOnce({ ok: true, json: async () => colun });
    vi.stubGlobal("fetch", fetch);
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/proveedores/colun"]}><Routes><Route path="/proveedores/:slug" element={<SupplierProfilePage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { name: "No pudimos cargar la ficha." })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("heading", { name: "Colun" })).toBeTruthy();
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    expect(screen.getAllByText("81.094.100-6")).toHaveLength(2);
  });
  it("keeps preview profiles isolated when navigation aborts an older request", async () => {
    const first = profiles[0];
    const second = profiles[1];
    let completeFirst: (value: unknown) => void = () => {};
    const fetch = vi.fn()
      .mockImplementationOnce(() => new Promise(resolve => { completeFirst = resolve; }))
      .mockResolvedValueOnce({ ok: true, json: async () => second });
    vi.stubGlobal("fetch", fetch);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={[`/proveedores-poc/${first.slug}`]}>
        <Link to={`/proveedores-poc/${second.slug}`}>Siguiente ficha</Link>
        <Routes><Route path="/proveedores-poc/:slug" element={<SupplierProfilePage />} /></Routes>
      </MemoryRouter>,
    );
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    await user.click(screen.getByRole("link", { name: "Siguiente ficha" }));
    expect(await screen.findByRole("heading", { name: second.name })).toBeTruthy();
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(fetch.mock.calls[1][0]).toBe(`/api/supplier-poc?format=json&slug=${second.slug}`);
    completeFirst({ ok: true, json: async () => first });
    expect(screen.queryByRole("heading", { name: first.name })).toBeNull();
  });
  it("shows not-found for a retired profile instead of a fabricated company", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404 }));
    render(<MemoryRouter initialEntries={["/proveedores/retired"]}><Routes><Route path="/proveedores/:slug" element={<SupplierProfilePage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { name: "Esta página no existe." })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Copiar RUT" })).toBeNull();
  });
});
