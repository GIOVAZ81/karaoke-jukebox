import React, { useState } from 'react';
import './ServerSearch.css';

// Profilo di default del server (sovrascrivibile via prop)
const DEFAULT_SERVER_PROFILE = { nickname: 'Server', avatar: '📺' };

function ServerSearch({ userId, serverProfile, onSongAdded, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addedSongs, setAddedSongs] = useState(new Set());
  const profile = serverProfile || DEFAULT_SERVER_PROFILE;

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setError('Scrivi il nome di una canzone');
      return;
    }
    setLoading(true);
    setError('');
    setResults([]);

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResults(data.results || []);
      }
    } catch (err) {
      setError('Errore nella ricerca. Riprova!');
      console.error('Errore ricerca:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (song) => {
    if (addedSongs.has(song.id)) return;
    try {
      const response = await fetch('/api/queue/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          song,
          userId,
          userProfile: profile
        })
      });
      if (response.ok) {
        const next = new Set(addedSongs);
        next.add(song.id);
        setAddedSongs(next);
        onSongAdded && onSongAdded(song);
      }
    } catch (err) {
      setError('Errore nell\'aggiunta alla coda');
      console.error('Errore:', err);
    }
  };

  return (
    <div className="server-search-overlay" onClick={onClose}>
      <div className="server-search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="server-search-header">
          <h2>🔍 Cerca e Aggiungi Canzoni</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSearch} className="server-search-form">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca un brano, un artista..."
            className="server-search-input"
            autoFocus
          />
          <button type="submit" className="btn-primary">
            {loading ? '...' : 'Cerca'}
          </button>
        </form>

        {error && <div className="server-search-error">{error}</div>}

        <div className="server-search-results">
          {loading && (
            <div className="server-search-loading">
              <div className="loading"></div>
              <p>Cercando...</p>
            </div>
          )}

          {!loading && results.length === 0 && query && !error && (
            <div className="server-search-empty">
              Nessun risultato per "{query}"
            </div>
          )}

          {results.map((song) => (
            <div key={song.id} className="server-result-row">
              {song.imageUrl ? (
                <img src={song.imageUrl} alt={song.title} className="sr-image" />
              ) : (
                <div className="sr-image sr-placeholder">🎵</div>
              )}
              <div className="sr-info">
                <span className="sr-title">{song.title}</span>
                <span className="sr-artist">{song.artist}</span>
              </div>
              <button
                className={`sr-add ${addedSongs.has(song.id) ? 'added' : ''}`}
                onClick={() => handleAdd(song)}
                disabled={addedSongs.has(song.id)}
              >
                {addedSongs.has(song.id) ? '✓' : '+ Aggiungi'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ServerSearch;
