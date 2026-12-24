import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App";
import { getTrendingMovies, updateSearchCount } from "./appwrite";

vi.mock("./appwrite", () => ({
  getTrendingMovies: vi.fn(),
  updateSearchCount: vi.fn(),
}));

const film = (id, title) => ({
  id,
  title,
  vote_average: 7.25,
  poster_path: `/${id}.jpg`,
  release_date: "2022-03-01",
  original_language: "en",
});
const answer = (results) => ({ ok: true, json: async () => ({ results }) });

// TMDB: the start page gets one film, a search gets what the test put in `searches`.
let searches;
const tmdb = vi.fn(async (url) => {
  const query = new URL(url).searchParams.get("query");
  if (query === null) return answer([film(1, "Popular film")]);
  return searches[query]();
});

const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
const type = (text) =>
  fireEvent.change(screen.getByRole("textbox"), { target: { value: text } });
const films = () =>
  screen.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", tmdb);
  vi.spyOn(console, "error").mockImplementation(() => {});
  getTrendingMovies.mockResolvedValue([]);
  updateSearchCount.mockResolvedValue();
  searches = {};
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

test("shows the popular films, then the films of a search", async () => {
  searches.dune = async () => answer([film(2, "Dune"), film(3, "Dune 2")]);
  render(<App />);
  await wait(0);
  expect(films()).toEqual(["Popular film"]);

  type("dune");
  await wait(300);
  expect(films()).toEqual(["Dune", "Dune 2"]);
});

test("a late answer does not replace the films of a newer search", async () => {
  searches.bat = () =>
    new Promise((done) =>
      setTimeout(() => done(answer([film(2, "Bat film")])), 5000)
    );
  searches.batman = async () => answer([film(3, "Batman")]);
  render(<App />);
  type("bat");
  await wait(300);
  type("batman");
  await wait(300);
  expect(films()).toEqual(["Batman"]);

  await wait(5000);
  expect(films()).toEqual(["Batman"]);
});

test("says so when the network fails, and recovers on the next search", async () => {
  searches.dune = async () => {
    throw new TypeError("Failed to fetch");
  };
  searches.alien = async () => answer([film(2, "Alien")]);
  render(<App />);
  await wait(0);
  type("dune");
  await wait(300);
  expect(screen.getByRole("alert").textContent).toMatch(/failed to fetch/i);
  expect(films()).toEqual([]);

  type("alien");
  await wait(300);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(films()).toEqual(["Alien"]);
});

test("says so when TMDB answers with an error", async () => {
  searches.dune = async () => ({ ok: false, status: 500 });
  render(<App />);
  type("dune");
  await wait(300);
  expect(screen.getByRole("alert").textContent).toMatch(/failed to fetch/i);
});

test("says so when a search has no hits", async () => {
  searches.zzzz = async () => answer([]);
  render(<App />);
  type("zzzz");
  await wait(300);
  expect(screen.getByText(/no movies found/i)).toBeTruthy();
  await wait(5000);
  expect(updateSearchCount).not.toHaveBeenCalled();
});

test("counts only the search the visitor stays on", async () => {
  for (const text of ["bat", "batm", "batman"]) {
    searches[text] = async () => answer([film(text.length, text)]);
  }
  render(<App />);
  for (const text of ["bat", "batm", "batman"]) {
    type(text);
    await wait(1000);
  }
  expect(updateSearchCount).not.toHaveBeenCalled();

  await wait(5000);
  expect(updateSearchCount.mock.calls).toEqual([
    ["batman", expect.objectContaining({ title: "batman" })],
  ]);
});

test("shows the films while Appwrite has not answered", async () => {
  updateSearchCount.mockReturnValue(new Promise(() => {}));
  searches.dune = async () => answer([film(2, "Dune")]);
  render(<App />);
  type("dune");
  await wait(300);
  await wait(5000);
  expect(updateSearchCount).toHaveBeenCalledOnce();
  expect(films()).toEqual(["Dune"]);
});

test("names the search field and the trending posters", async () => {
  getTrendingMovies.mockResolvedValue([
    { $id: "a", searchTerm: "dune", title: "Dune", poster_url: "https://x/d" },
    { $id: "b", searchTerm: "alien", poster_url: null },
  ]);
  render(<App />);
  await wait(0);
  expect(screen.getByLabelText("Search for a movie")).toBeTruthy();
  expect(screen.getByAltText("Dune").getAttribute("src")).toBe("https://x/d");
  // saved without a title or a poster
  expect(screen.getByAltText("alien").getAttribute("src")).toBe(
    "/no-movie.png"
  );
});

test("shows the notice TMDB asks for", () => {
  render(<App />);
  expect(screen.getByRole("contentinfo").textContent).toMatch(
    /uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB/
  );
});
