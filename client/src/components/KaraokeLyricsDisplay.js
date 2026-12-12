import React, { useEffect } from 'react';
import './KaraokeLyricsDisplay.css';

function KaraokeLyricsDisplay({ lyrics, currentIndex, song, isPaused, onLyricChange }) {
  useEffect(() => {
    if (!lyrics || lyrics.length === 0 || isPaused) return;

    // Auto-advance lyrics ogni 2 secondi (placeholder in attesa di timing reale)
    const interval = setInterval(() => {
      onLyricChange(prev => (prev + 1) % (lyrics?.length || 1));
    }, 2000);

    return () => clearInterval(interval);
  }, [lyrics, currentIndex, isPaused, onLyricChange]);

  if (!lyrics || lyrics.length === 0) {
    return (
      <div className="karaoke-display empty">
        <div className="empty-state">
          <span className="icon">🎵</span>
          <h2>Nessuna canzone in riproduzione</h2>
          <p>Aggiungi una canzone dalla coda per iniziare!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="karaoke-display">
      {song && (
        <div className="song-header">
          <div className="song-title">{song.title}</div>
          <div className="song-artist">{song.artist}</div>
        </div>
      )}
      
      <div className="lyrics-container">
        <div className="lyrics-wrapper">
          {lyrics.map((line, idx) => (
            <div
              key={line.id || idx}
              className={`lyric-line ${
                idx === currentIndex ? 'active' : idx < currentIndex ? 'past' : 'future'
              }`}
              style={{
                transform: idx === currentIndex ? 'scale(1)' : 'scale(0.9)',
                opacity: Math.abs(idx - currentIndex) > 3 ? 0.3 : 1,
              }}
            >
              {line.text}
            </div>
          ))}
        </div>
      </div>

      <div className="progress-indicator">
        <div className="progress">
          <div 
            className="progress-bar" 
            style={{ width: `${(currentIndex / lyrics.length) * 100}%` }}
          />
        </div>
        <span className="progress-text">
          {currentIndex + 1} / {lyrics.length}
        </span>
      </div>
    </div>
  );
}

export default KaraokeLyricsDisplay;
