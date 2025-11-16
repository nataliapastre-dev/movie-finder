import { useState } from "react";
import axios from "axios";
import "./App.css";
import SearchBar from "./components/SearchBar";
import MovieCard from "./components/MovieCard";

const API_KEY = "37990e474c274b83ac39540bedbd783d";

function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [type, setType] = useState("movie");
  const [selectedGenre, setSelectedGenre] = useState("");

  const searchMovies = async () => {
    if (!query.trim() && !selectedGenre) return;

    setLoading(true);
    setError("");
    setMovies([]);

    try {
      const res = await axios.get(
        `https://api.themoviedb.org/3/search/${type}`,
        {
          params: {
            api_key: API_KEY,
            query: query,
            language: "pt-BR"
          }
        }
      );

      let results = res.data.results;

      // FILTRO DE GÊNERO
      if (selectedGenre) {
        results = results.filter((m) =>
          m.genre_ids.includes(Number(selectedGenre))
        );
      }

      if (results.length === 0) {
        setError("Nenhum resultado encontrado 😕");
        setMovies([]);
        return;
      }

      setMovies(results);
    } catch (err) {
      setError("Erro ao buscar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-container">
      <h1>🎬 Movie Finder</h1>
      <p className="subtitle">Encontre filmes e séries com trailers e plataformas</p>

      {/* OPÇÃO FILMES OU SÉRIES */}
      <div className="options">
        <label>
          <input
            type="radio"
            value="movie"
            checked={type === "movie"}
            onChange={() => setType("movie")}
          />
          Filmes
        </label>

        <label>
          <input
            type="radio"
            value="tv"
            checked={type === "tv"}
            onChange={() => setType("tv")}
          />
          Séries
        </label>
      </div>

      {/* FILTROS CENTRALIZADOS */}
      <div className="filters-container">
        <select
          className="genre-select"
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
        >
          <option value="">Todos os gêneros</option>
          <option value="28">Ação</option>
          <option value="12">Aventura</option>
          <option value="16">Animação</option>
          <option value="35">Comédia</option>
          <option value="80">Crime</option>
          <option value="18">Drama</option>
          <option value="10751">Família</option>
          <option value="14">Fantasia</option>
          <option value="27">Terror</option>
          <option value="9648">Mistério</option>
          <option value="878">Ficção Científica</option>
          <option value="10749">Romance</option>
        </select>

        <SearchBar query={query} setQuery={setQuery} onSearch={searchMovies} />
      </div>

      {loading && <p className="status">Carregando...</p>}
      {error && <p className="error">{error}</p>}

      <div className="movie-grid">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            type={type}
            apiKey={API_KEY}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
