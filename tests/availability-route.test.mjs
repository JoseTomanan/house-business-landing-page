import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { getAvailabilityWindow } from "../lib/availability.ts";

// Node's TypeScript loader doesn't resolve the Next.js path alias.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/availability") {
      return nextResolve(new URL("../lib/availability.ts", import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});
const { GET } = await import("../app/api/availability/route.ts");
hooks.deregister();

const request = (query) => new Request("http://localhost/api/availability" + query);
const now = new Date("2026-12-25T00:00:00Z");
const { nights, ...window } = getAvailabilityWindow(now);

test("the route forwards only the requested dates and keeps the entire navigation window", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now });
  const fetch = t.mock.method(globalThis, "fetch", (url) => {
    const bounds = new URL(url).searchParams;
    const dates = nights.filter((date) => !bounds.size || (date >= bounds.get("start") && date <= bounds.get("end")));
    return Response.json({ dates: dates.map((date) => ({ date, rooms: { 1: "Available", 2: null } })) });
  });
  for (const [query, expected] of [
    ["", nights], ["?range=initial", nights.slice(0, 38)],
    ["?start=2027-02-01&end=2027-12-24", nights.slice(38)],
    ["?start=2027-12-24&end=2027-12-24", nights.slice(-1)],
  ]) {
    const response = await GET(request(query));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();
    const [url, options] = fetch.mock.calls.at(-1).arguments;
    assert.equal(options.cache, "no-store");
    assert.ok(options.signal instanceof AbortSignal);
    const range = { start: expected[0], end: expected.at(-1) };
    assert.deepEqual(Object.fromEntries(new URL(url).searchParams), query ? range : {});
    assert.deepEqual(body.window, window);
    assert.deepEqual(body.range, query ? range : undefined);
    assert.deepEqual(Object.keys(body.availability), expected);
    assert.deepEqual(body.availability[expected[0]], { 1: "Available" });
  }
});

test("invalid queries return 400 without calling the feed", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now });
  const fetch = t.mock.method(globalThis, "fetch", () => Response.error());
  for (const query of [
    "range=initial&range=initial", "range=unknown", "range=initial&start=2026-12-25&end=2027-01-31",
    "start=2026-12-25", "end=2027-01-01", "start=2026-12-25&end=2027-01-31&end=2027-01-31",
    "start=2026-12-24&end=2027-01-01", "start=2027-02-29&end=2027-03-01",
    "start=2027-01-01&end=2026-12-25", "start=2027-01-01&end=2027-12-25",
  ]) {
    assert.equal((await GET(request("?" + query))).status, 400, query);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("failed reads and an old full-year feed on a staged request return generic 502 errors", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now });
  const fetch = t.mock.method(globalThis, "fetch");
  for (const reply of [
    () => Response.error(),
    () => Response.json({ error: "private details" }),
    () => Response.json({ dates: nights.map((date) => ({ date, rooms: {} })) }),
    () => { throw new Error("timeout"); },
  ]) {
    fetch.mock.mockImplementation(reply);
    const response = await GET(request("?range=initial"));
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "Availability unavailable." });
  }
});
