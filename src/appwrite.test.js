import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { getTrendingMovies, updateSearchCount } from "./appwrite";

vi.hoisted(() => {
  vi.stubEnv("VITE_APPWRITE_DATABASE_ID", "db");
  vi.stubEnv("VITE_APPWRITE_COLLECTION_ID", "searches");
});

// The real SDK runs; only the network is replaced.
let rows;
const calls = [];
const appwrite = async (url, { method, body }) => {
  const { pathname } = new URL(url);
  calls.push({ method, path: pathname, body: body && JSON.parse(body) });
  const json = method === "GET" ? { total: rows.length, rows } : {};
  return new Response(JSON.stringify(json), {
    headers: { "content-type": "application/json" },
  });
};
const writes = () => calls.filter(({ method }) => method !== "GET");

beforeEach(() => {
  rows = [];
  calls.length = 0;
  vi.stubGlobal("fetch", appwrite);
});
afterEach(() => vi.unstubAllGlobals());

test("saves a new search text with the title and poster of its first film", async () => {
  await updateSearchCount("Batman ", {
    id: 7,
    title: "The Batman",
    poster_path: "/b.jpg",
  });
  expect(writes()).toHaveLength(1);
  expect(writes()[0].method).toBe("POST");
  expect(writes()[0].body.data).toEqual({
    searchTerm: "batman",
    count: 1,
    movie_id: 7,
    title: "The Batman",
    poster_url: "https://image.tmdb.org/t/p/w500/b.jpg",
  });
});

test("saves no picture address for a film without a poster", async () => {
  await updateSearchCount("x", { id: 7, title: "X", poster_path: null });
  expect(writes()[0].body.data.poster_url).toBeNull();
});

test("lets Appwrite add one to a search text it knows", async () => {
  rows = [{ $id: "row1", searchTerm: "batman", count: 4 }];
  await updateSearchCount("batman", { id: 7, title: "The Batman" });
  expect(writes()).toHaveLength(1);
  expect(writes()[0].method).toBe("PATCH");
  expect(writes()[0].path).toMatch(/\/rows\/row1\/count\/increment$/);
});

test("gives no trending films when Appwrite cannot be reached", async () => {
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("Failed to fetch");
  });
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect(await getTrendingMovies()).toEqual([]);
});
