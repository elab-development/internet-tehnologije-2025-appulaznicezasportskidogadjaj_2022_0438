import { useEffect, useState } from "react";
import "./Dogadjaji.css";

export default function Dogadjaji() {
  const [dogadjaji, setDogadjaji] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8000/api/sportskidogadjaji")
      .then(res => res.json())
      .then(res => {
        setDogadjaji(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtriraniDogadjaji = dogadjaji.filter(d =>
    d.naziv.toLowerCase().includes(search.toLowerCase()) ||
    d.lokacija.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container">
      <h1>Sportski događaji</h1>

      {/* SEARCH BAR */}
      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Pretraži događaje po nazivu ili lokaciji..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading && <p className="loading">Učitavanje događaja...</p>}

      {!loading && filtriraniDogadjaji.length === 0 && (
        <p className="empty">Nema događaja.</p>
      )}

      <div className="dogadjaji-grid">
        {!loading && filtriraniDogadjaji.map(d => (
          <div className="card" key={d.id}>
            <h3>{d.naziv}</h3>
            <p>{d.opis}</p>
            <p><strong>📍 Lokacija:</strong> {d.lokacija}</p>
            <p>
              <strong>🗓 Datum:</strong>{" "}
              {new Date(d.datumVreme).toLocaleString()}
            </p>

            <span className={`badge ${d.aktivan ? "aktivan" : "neaktivan"}`}>
              {d.aktivan ? "Aktivan" : "Neaktivan"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
