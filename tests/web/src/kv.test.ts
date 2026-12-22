import { beforeEach, describe, expect, it, vi } from "vitest";
import { runStoreFetch } from "@/lib/run-store";

// lib/kv.ts is `@vercel/kv`'s set/get surface over RunStoreDO's storage:
// JSON in, JSON out, "OK" from set, null for a missing key. The fake Durable
// Object runs the real routes (runStoreFetch) over an in-memory storage.
const store = new Map<string, unknown>();
const storage = {
  get: vi.fn(async (key: string) => store.get(key)),
  put: vi.fn(async (key: string, value: unknown) => {
    store.set(key, value);
  }),
} as unknown as DurableObjectStorage;
const names: string[] = [];
const RUNS = {
  idFromName: (name: string) => (names.push(name), name),
  get: () => ({
    fetch: (input: RequestInfo | URL, init?: RequestInit) =>
      runStoreFetch(storage, new Request(input as string, init)),
  }),
};
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: { RUNS } }),
}));

describe("kv (lib/kv.ts)", () => {
  beforeEach(() => {
    store.clear();
    names.length = 0;
    vi.mocked(storage.put).mockClear();
  });

  it("set stores the value as JSON in the run store and answers OK, like the Redis client", async () => {
    const { kv } = await import("@/lib/kv");
    const result = await kv.set("1m", { fetchedAt: 1700000000000, id: 42 });
    expect(result).toBe("OK");
    expect(storage.put).toHaveBeenCalledWith("kv:1m", JSON.stringify({ fetchedAt: 1700000000000, id: 42 }));
    expect(names).toEqual(["runs"]);
  });

  it("get parses what set stored", async () => {
    const { kv } = await import("@/lib/kv");
    await kv.set("1h", { fetchedAt: 1, id: 7 });
    expect(await kv.get<{ fetchedAt: number; id: number }>("1h")).toEqual({ fetchedAt: 1, id: 7 });
  });

  it("get answers null for a key no schedule has written", async () => {
    const { kv } = await import("@/lib/kv");
    expect(await kv.get("1mo")).toBeNull();
  });
});

describe("runStoreFetch (lib/run-store.ts)", () => {
  it("refuses paths and methods it does not serve", async () => {
    expect((await runStoreFetch(storage, new Request("https://runs.internal/other"))).status).toBe(404);
    expect((await runStoreFetch(storage, new Request("https://runs.internal/kv/"))).status).toBe(400);
    expect((await runStoreFetch(storage, new Request("https://runs.internal/kv/1m", { method: "DELETE" }))).status).toBe(405);
  });
});
