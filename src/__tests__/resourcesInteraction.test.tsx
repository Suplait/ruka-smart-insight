import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Resources from "@/pages/Resources";

afterEach(cleanup);
describe("resource discovery", () => {
  it("shows the SII lookup in the resources catalog and search", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Resources /></MemoryRouter>);
    // The footer links the tool too: look only at the catalog.
    const lookup = () => within(screen.getByRole("main")).getByRole("link", { name: /correo de intercambio SII/i });
    expect(lookup().getAttribute("href")).toBe("/herramientas/consultar-correo-intercambio-sii");
    await user.type(screen.getByRole("searchbox", { name: "Buscar un recurso" }), "intercambio");
    expect(lookup()).toBeTruthy();
  });

  it("finds API and unaccented tasks, provides recovery and keeps category anchors", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Resources /></MemoryRouter>);
    const search = screen.getByRole("searchbox", { name: "Buscar un recurso" });
    await user.type(search, "api");
    expect(screen.getByRole("heading", { name: "Desarrolladores e integradores" })).toBeTruthy();
    await user.clear(search); await user.type(search, "recepcion");
    expect(screen.getByRole("heading", { name: "Recepción, documentos y SII" })).toBeTruthy();
    await user.clear(search); await user.type(search, "zzzzzz");
    expect(screen.getByText("No encontramos esa tarea.")).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Calcular", exact: true }));
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("heading", { name: "Costo por kilo, litro o unidad" })).toBeTruthy();
  });
});
