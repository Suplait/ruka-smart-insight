import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const bootstrap = readFileSync("index.html", "utf8").match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";
const tag = () => document.head.querySelectorAll('script[src*="GTM-NTNN9QBG"]');

beforeEach(() => {
  vi.useFakeTimers();
  window.dataLayer = [{ event: "existing_event" }];
  new Function("window", "document", bootstrap)(window, document);
});

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  tag().forEach((node) => node.remove());
  delete window.dataLayer;
});

it("queues tracking immediately and requests GTM only once after interaction", () => {
  expect(tag()).toHaveLength(0);
  expect(window.dataLayer.map(({ event }) => event)).toEqual(["existing_event", "gtm.js"]);
  window.dispatchEvent(new Event("keydown"));
  window.dispatchEvent(new Event("wheel"));
  vi.advanceTimersByTime(8000);

  expect(tag()).toHaveLength(1);
  expect((tag()[0] as HTMLScriptElement).async).toBe(true);
});

it("loads GTM for passive visits that stay on the page", () => {
  vi.advanceTimersByTime(7999);
  expect(tag()).toHaveLength(0);
  vi.advanceTimersByTime(1);
  expect(tag()).toHaveLength(1);
});
