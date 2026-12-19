import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import CaseStudiesIndex from "@/pages/CaseStudiesIndex";
import CaseStudyDetail from "@/pages/CaseStudyDetail";

vi.mock("@/components/Navbar", () => ({ default: () => null }));
afterEach(cleanup);
const indexPath = "/casos-de-exito";
const studyPath = indexPath + "/grupo-24-siete";
const chileNativoPath = indexPath + "/chile-nativo-travel";

function renderCase(path: string) {
  return render(<MemoryRouter initialEntries={[path]} future={{v7_relativeSplatPath: true, v7_startTransition: true}}>
    <Routes>
      <Route path={indexPath} element={<CaseStudiesIndex />} />
      <Route path={indexPath + "/:slug"} element={<CaseStudyDetail />} />
    </Routes>
  </MemoryRouter>);
}

describe("Casos de éxito", () => {
  it("enlaza el caso publicado y preserva atribución sin reenviar otros parámetros", () => {
    renderCase(indexPath + "?utm_source=partner&utm_campaign=costos&debug=true");
    expect(screen.getByRole("link", { name: /cómo grupo 24 siete ordenó/i }).getAttribute("href"))
      .toBe(studyPath + "?utm_source=partner&utm_campaign=costos");
  });

  it("renderiza el caso completo y los CTA conservan sus campañas", () => {
    renderCase(studyPath + "?utm_campaign=compras&utm_medium=email&ignore=1");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Grupo 24 Siete");
    expect(screen.getByRole("heading", { name: "De buscar papeles a revisar con evidencia" })).toBeTruthy();
    expect(screen.getByText("Zurisadai García")).toBeTruthy();
    const calls = screen.getAllByRole("link", { name: "Ver Ruka en mi operación" });
    expect(calls).toHaveLength(2);
    for (const link of calls) expect(link.getAttribute("href")).toBe("/register?utm_medium=email&utm_campaign=compras");
  });

  it("muestra ambos casos y enlaza Chile Nativo con atribución", () => {
    renderCase(indexPath + "?utm_source=partner&utm_medium=email&utm_campaign=patagonia&debug=true");
    expect(screen.getByRole("link", { name: /cómo grupo 24 siete ordenó/i })).toBeTruthy();
    const chileNativo = screen.getAllByRole("link", { name: /cómo chile nativo travel/i });
    expect(chileNativo).toHaveLength(1);
    expect(chileNativo[0].getAttribute("href"))
      .toBe(chileNativoPath + "?utm_source=partner&utm_medium=email&utm_campaign=patagonia");
  });

  it("conserva la atribución directa de Chile Nativo en ambos CTA, sin parámetros ajenos", () => {
    renderCase(chileNativoPath + "?utm_source=partner&utm_medium=email&utm_campaign=patagonia&debug=true");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Chile Nativo Travel");
    expect(screen.getByRole("heading", { name: "Compras visibles mientras la temporada sigue en marcha" })).toBeTruthy();
    const calls = screen.getAllByRole("link", { name: "Ver Ruka en mi operación" });
    expect(calls).toHaveLength(2);
    for (const link of calls) expect(link.getAttribute("href"))
      .toBe("/register?utm_source=partner&utm_medium=email&utm_campaign=patagonia");
  });

  it("usa el 404 de la landing si un caso no existe", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      renderCase(indexPath + "/no-existe");
      expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Esta página no existe.");
    } finally {
      log.mockRestore();
    }
  });
});
