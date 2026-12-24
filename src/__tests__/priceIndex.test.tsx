import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PriceIndex, { priceIndexDescription, priceIndexPath } from "@/pages/PriceIndex";
import index from "@/content/priceIndex.json";
import { priceIndexVideos, priceIndexVideosPath } from "@/content/priceIndexVideos";

const view = (search = "") => {
  window.history.replaceState({}, "", `${priceIndexPath}${search}`);
  return render(<MemoryRouter initialEntries={[priceIndexPath]}><PriceIndex /></MemoryRouter>);
};
const change = (name: string) => index.ranking.find((item) => item.name === name)!.change;

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(() => { cleanup(); localStorage.clear(); window.history.replaceState({}, "", "/"); });

describe("price index for restaurants", () => {
  it("prints every product with its change, its period and its source", () => {
    view();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const table = screen.getByRole("table", { name: /precio mayorista de 15 productos/ });
    for (const item of index.ranking) {
      const row = within(table).getByRole("rowheader", { name: item.name }).closest("tr")!;
      expect(row.textContent).toContain(`${item.change < 0 ? "−" : "+"}${Math.abs(item.change)}%`);
    }
    expect(screen.getByText(/del 23 de noviembre al 18 de diciembre de 2026, comparados con las mismas fechas de 2025/)).toBeTruthy();
    for (const url of [index.source.wholesale, index.source.consumer]) expect(document.querySelector(`a[href="${url}"]`)).not.toBeNull();
    expect(document.body.textContent).toContain("Imagen creada con IA");
    expect(priceIndexDescription.length).toBeLessThanOrEqual(170);
  });

  it("offers the public table that the page prints", () => {
    const link = view().container.querySelector<HTMLAnchorElement>("a[download]")!;
    const csv = readFileSync(`public${link.getAttribute("href")}`, "utf8").trim().split("\n").slice(1).map((line) => line.split(","));
    expect(csv.map(([name, value]) => [name, Number(value)])).toEqual(index.ranking.map((item) => [item.name, item.change]));
  });

  it("opens the prices task and keeps the campaign of the video that brought the visit", () => {
    const hrefs = () => [...document.querySelectorAll<HTMLAnchorElement>('main a[data-v3-cta][href*="objective=prices"]')].map((link) => new URL(link.href).searchParams);
    view();
    expect(hrefs().length).toBeGreaterThanOrEqual(2);
    for (const params of hrefs()) expect(params.get("utm_campaign")).toBe("indice-precios");
    cleanup();
    view("?utm_source=tiktok&utm_medium=social&utm_campaign=pebre");
    for (const params of hrefs()) expect(Object.fromEntries(params)).toMatchObject({ utm_source: "tiktok", utm_medium: "social", utm_campaign: "pebre" });
  });

  it("serves each video with its poster and its text, and measures the first play", () => {
    const { container } = view();
    const videos = [...container.querySelectorAll("video")];
    expect(videos).toHaveLength(priceIndexVideos.length);
    for (const { slug, title, transcript } of priceIndexVideos) {
      for (const type of ["mp4", "webp"]) expect(existsSync(`public${priceIndexVideosPath}/${slug}.${type}`)).toBe(true);
      expect(screen.getByRole("heading", { name: title })).toBeTruthy();
      expect(screen.getByText(transcript)).toBeTruthy();
    }
    expect(videos.every((video) => video.preload === "none" && video.controls)).toBe(true);
    window.dataLayer = [];
    fireEvent.play(videos[0]);
    expect(window.dataLayer).toContainEqual(expect.objectContaining({ event: "v3_video_play", video: priceIndexVideos[0].slug }));
  });

  // The videos cannot be edited: if the index of this edition changes, their figures must be reviewed.
  it("says in the videos the same figures as the index", () => {
    const said = (slug: string) => priceIndexVideos.find((video) => video.slug === slug)!.transcript;
    const [sack] = index.pesos, [tomato] = index.channels, extra = sack.after - sack.before;
    const clp = (value: number) => `$${value.toLocaleString("es-CL")}`;
    expect(said("saco")).toContain(`cuesta ${clp(sack.after)}`);
    expect(Math.floor((sack.after / sack.before) * 2) / 2).toBe(2.5);
    expect(said("cuenta")).toContain(`de ${clp(sack.before)} a ${clp(sack.after)}`);
    expect(Math.floor(extra / 1_000)).toBe(10);
    expect(extra * 26).toBeGreaterThan(260_000);
    expect(said("cliente")).toContain(`en el supermercado, ${tomato.supermarket}%. A ti, en el mayorista, ${tomato.wholesale}%`);
    expect(said("adivina")).toContain(
      `El zapallo subió ${change("Zapallo")}%. El pimentón, ${change("Pimiento")}%. La cebolla, ${change("Cebolla")}%. ¿Y la papa? Subió ${change("Papa")}%. Bajó el limón: ${Math.abs(change("Limón"))}%`,
    );
  });
});
