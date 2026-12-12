import React, { useState } from 'react';
import './SearchSongs.css';

function SearchSongs({ userId, userProfile, onSongAdded }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addedSongs, setAddedSongs] = useState(new Set());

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

  const handleAddToQueue = async (song) => {
    if (addedSongs.has(song.id)) return;

    try {
      const response = await fetch('/api/queue/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          song,
          userId,
          userProfile: userProfile || null
        })
      });

      if (response.ok) {
        const newAddedSongs = new Set(addedSongs);
        newAddedSongs.add(song.id);
        setAddedSongs(newAddedSongs);
        onSongAdded(song);
      }
    } catch (err) {
      setError('Errore nell\'aggiunta alla coda');
      console.error('Errore:', err);
    }
  };

  return (
    <div className="search-songs">
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cerca un brano, un artista..."
          className="search-input"
        />
        <button type="submit" className="btn-primary search-btn">
          {loading ? '🔍 Cercando...' : '🔍 Cerca'}
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}

      <div className="results">
        {loading && (
          <div className="loading-state">
            <div className="loading"></div>
            <p>Cercando canzoni...</p>
          </div>
        )}

        {!loading && results.length === 0 && query && !error && (
          <div className="empty-state">
            <p>Nessun risultato trovato per "{query}"</p>
          </div>
        )}

        {results.map((song) => (
          <div key={song.id} className="result-card">
            {song.imageUrl && (
              <img 
                src={song.imageUrl} 
                alt={song.title}
                className="result-image"
              />
            )}
            
            <div className="result-info">
              <h3 className="result-title">{song.title}</h3>
              <p className="result-artist">{song.artist}</p>
              <p className="result-album">{song.album}</p>
            </div>

            <button
              className={`btn-add ${addedSongs.has(song.id) ? 'added' : ''}`}
              onClick={() => handleAddToQueue(song)}
              disabled={addedSongs.has(song.id)}
            >
              {addedSongs.has(song.id) ? '✓ Aggiunta' : '+ Aggiungi'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SearchSongs;
