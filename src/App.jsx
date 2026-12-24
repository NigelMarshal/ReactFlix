import { useState, useEffect } from "react";
import { useDebounce } from "react-use";
import Search from "./components/Search";
import MovieCard from "./components/MovieCard";
import { getTrendingMovies, updateSearchCount } from "./appwrite";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

// How long a visitor stays on the result of a search before it counts for "Trending"
const COUNT_AFTER_MS = 2000;

const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  },
};

const App = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [trendingMovies, setTrendingMovies] = useState([]);

  useDebounce(
    () => {
      setDebouncedSearchTerm(searchTerm);
    },
    300,
    [searchTerm]
  );

  const fetchMovies = async (query, signal) => {
    setLoading(true);
    setErrorMessage("");
    try {
      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

      const response = await fetch(endpoint, { ...API_OPTIONS, signal });

      if (!response.ok) {
        throw new Error(`TMDB answered with status ${response.status}`);
      }

      const data = await response.json();
      if (signal.aborted) return;

      if (data.Response === "False") {
        setErrorMessage(
          data.Error || "An error occurred while fetching movies."
        );
        setMovies([]);
        return;
      }

      const results = data.results || [];
      setMovies(results);
      if (query && results.length > 0) {
        const timer = setTimeout(
          () => updateSearchCount(query, results[0]),
          COUNT_AFTER_MS
        );
        signal.addEventListener("abort", () => clearTimeout(timer));
      }
    } catch (error) {
      if (signal.aborted) return;
      console.error("Error fetching movies:", error);
      setErrorMessage("Failed to fetch movies. Please try again later.");
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  };

  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();
      setTrendingMovies(movies);
    } catch (error) {
      console.error("Error fetching trending movies:", error);
    }
  };

  useEffect(() => {
    // A newer search cancels this one: its late answer is dropped, its count too.
    const controller = new AbortController();
    fetchMovies(debouncedSearchTerm, controller.signal);
    return () => controller.abort();
  }, [debouncedSearchTerm]);

  useEffect(() => {
    loadTrendingMovies();
  }, []);

  return (
    <main>
      <div className="pattern"></div>
      <div className="wrapper">
        <header>
          <img src="/hero.png" alt="" />
          <h1>
            Find Your <span className="text-gradient">Next</span> Movie
          </h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>
        {trendingMovies.length > 0 && (
          <section className="trending">
            <h2>Trending Movies</h2>
            <ul>
              {trendingMovies.map((movie, index) => (
                <li key={movie.$id}>
                  <p>{index + 1}</p>
                  <img
                    src={movie.poster_url || "/no-movie.png"}
                    alt={movie.title || movie.searchTerm}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="all-movies">
          <h2>All Movies</h2>
          {loading ? (
            <p role="status" className="text-white">
              Loading...
            </p>
          ) : errorMessage ? (
            <p role="alert" className="text-red-500">
              {errorMessage}
            </p>
          ) : movies.length === 0 ? (
            <p role="status" className="text-white">
              No movies found.
            </p>
          ) : (
            <ul>
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </ul>
          )}
        </section>
        <footer>
          <a href="https://www.themoviedb.org/">
            <img src="/tmdb.svg" alt="The Movie Database (TMDB)" />
          </a>
          <p>
            This application uses TMDB and the TMDB APIs but is not endorsed,
            certified, or otherwise approved by TMDB.
          </p>
        </footer>
      </div>
    </main>
  );
};
export default App;
