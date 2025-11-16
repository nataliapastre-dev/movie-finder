import { useEffect, useState } from "react";
import axios from "axios";

function MovieCard({ movie, type, apiKey }) {
  const [trailerKey, setTrailerKey] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [ageRating, setAgeRating] = useState("N/A");
  const [cast, setCast] = useState("");
  const [platforms, setPlatforms] = useState([]);

  const imageUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "https://via.placeholder.com/300x450?text=Sem+Imagem";

  const title = movie.title || movie.name;
  const year =
    movie.release_date?.slice(0, 4) || movie.first_air_date?.slice(0, 4) || "";

  const overview =
    movie.overview && movie.overview.length > 120
      ? movie.overview.slice(0, 120) + "..."
      : movie.overview || "Sem sinopse disponível.";

  /* ---------------------- CLASSIFICAÇÃO INDICATIVA ---------------------- */
  const getAgeBadgeClass = (age) => {
    switch (age) {
      case "L":
      case "Livre":
        return "age-L";
      case "10":
        return "age-10";
      case "12":
        return "age-12";
      case "14":
        return "age-14";
      case "16":
        return "age-16";
      case "18":
        return "age-18";
      default:
        return "age-NA";
    }
  };

  useEffect(() => {
    const fetchRating = async () => {
      try {
        const res = await axios.get(
          `https://api.themoviedb.org/3/${type}/${movie.id}/release_dates`,
          { params: { api_key: apiKey } }
        );

        const br = res.data.results.find((r) => r.iso_3166_1 === "BR");
        const cert = br?.release_dates?.[0]?.certification;

        setAgeRating(cert || "N/A");
      } catch {
        setAgeRating("N/A");
      }
    };

    fetchRating();
  }, [movie.id, type, apiKey]);

  /* ---------------------- ELENCO PRINCIPAL ---------------------- */
  useEffect(() => {
    const fetchCast = async () => {
      try {
        const res = await axios.get(
          `https://api.themoviedb.org/3/${type}/${movie.id}/credits`,
          { params: { api_key: apiKey, language: "pt-BR" } }
        );

        const actors = res.data.cast
          ?.slice(0, 3)
          .map((actor) => actor.name)
          .join(", ");

        setCast(actors || "Elenco não disponível");
      } catch {
        setCast("Elenco não disponível");
      }
    };

    fetchCast();
  }, [movie.id, type, apiKey]);

  /* ---------------------- TRAILER ---------------------- */
  useEffect(() => {
    const fetchTrailer = async () => {
      try {
        const res = await axios.get(
          `https://api.themoviedb.org/3/${type}/${movie.id}/videos`,
          { params: { api_key: apiKey, language: "pt-BR" } }
        );

        const trailer = res.data.results.find(
          (v) =>
            v.site === "YouTube" &&
            (v.type === "Trailer" || v.type === "Teaser")
        );

        setTrailerKey(trailer?.key || null);
      } catch {
        setTrailerKey(null);
      }
    };

    fetchTrailer();
  }, [movie.id, type, apiKey]);

  /* ---------------------- STREAMING PROVIDERS ---------------------- */
  useEffect(() => {
    const fetchPlatforms = async () => {
      try {
        const res = await axios.get(
          `https://api.themoviedb.org/3/${type}/${movie.id}/watch/providers`,
          { params: { api_key: apiKey } }
        );

        const br = res.data.results?.BR;

        if (br?.flatrate) {
          setPlatforms(br.flatrate);
        } else {
          setPlatforms([]);
        }
      } catch {
        setPlatforms([]);
      }
    };

    fetchPlatforms();
  }, [movie.id, type, apiKey]);

  return (
    <div className="movie-card">
      <img src={imageUrl} alt={title} />

      <div className="movie-info">
        <h3>{title}</h3>
        {year && <p className="year">{year}</p>}

        {/* CLASSIFICAÇÃO INDICATIVA */}
        <div className={`age-badge ${getAgeBadgeClass(ageRating)}`}>
          {ageRating}
        </div>

        {/* SINOPSE */}
        <p className="overview">{overview}</p>

        {/* ELENCO */}
        <p className="cast">
          <strong>Elenco:</strong> {cast}
        </p>

        {/* PLATAFORMAS */}
        <div className="platforms">
          {platforms.length > 0 ? (
            <div className="platform-list">
              {platforms.map((p) => (
                <span key={p.provider_id} className="platform-item">
                  <img
                    src={`https://image.tmdb.org/t/p/w45${p.logo_path}`}
                    alt={p.provider_name}
                  />
                  <p>{p.provider_name}</p>
                </span>
              ))}
            </div>
          ) : (
            <p className="no-platform">
              ❌ Não disponível em streaming no Brasil
            </p>
          )}
        </div>

        {/* TRAILER */}
        {trailerKey ? (
          <>
            <button
              className="trailer-btn"
              onClick={() => setShowTrailer(!showTrailer)}
            >
              {showTrailer ? "Fechar Trailer" : "Ver Trailer 🎬"}
            </button>

            {showTrailer && (
              <div className="trailer-container">
                <iframe
                  width="100%"
                  height="200"
                  src={`https://www.youtube.com/embed/${trailerKey}`}
                  title={title}
                  allowFullScreen
                ></iframe>
              </div>
            )}
          </>
        ) : (
          <p className="no-trailer">🎞️ Trailer não disponível</p>
        )}
      </div>
    </div>
  );
}

export default MovieCard;
