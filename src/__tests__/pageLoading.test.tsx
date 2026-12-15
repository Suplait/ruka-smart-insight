import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import App from "@/App";

const pages = vi.hoisted(() => ({
  homeLoaded: vi.fn(),
  blogLoaded: vi.fn(),
}));

vi.mock("@/pages/LandingV2", () => {
  pages.homeLoaded();
  return { default: () => <h1>Inicio de Ruka</h1> };
});
vi.mock("@/pages/BlogIndex", () => {
  pages.blogLoaded();
  return { default: () => <h1>Blog de Ruka</h1> };
});
vi.mock("@/components/Navbar", () => ({ default: () => <nav aria-label="Navegación principal" /> }));
vi.mock("@/components/theme-provider", () => ({ ThemeProvider: ({ children }) => children }));
vi.mock("@/components/LeadAttributionObserver", () => ({ LeadAttributionObserver: () => null }));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

it("shows an accessible home skeleton and loads only the matched page", async () => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  expect(pages.homeLoaded).not.toHaveBeenCalled();
  expect(pages.blogLoaded).not.toHaveBeenCalled();
  render(<App />);

  expect(screen.getByRole("main").getAttribute("aria-busy")).toBe("true");
  expect(screen.getByRole("status").textContent).toBe("Cargando inicio…");
  await screen.findByRole("heading", { name: "Inicio de Ruka" });
  expect(screen.queryByRole("status")).toBeNull();
  expect(pages.blogLoaded).not.toHaveBeenCalled();
});

it("preloads a direct route so existing page content can swap without a skeleton", async () => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  window.history.replaceState(null, "", "/blog");
  await App.preloadPage("/blog");
  expect(App.preloadPage("/blog")).toBe(App.preloadPage("/blog"));
  render(<App />);

  expect(screen.getByRole("heading", { name: "Blog de Ruka" })).toBeTruthy();
  expect(screen.queryByRole("status")).toBeNull();
  expect(pages.blogLoaded).toHaveBeenCalledTimes(1);
});
