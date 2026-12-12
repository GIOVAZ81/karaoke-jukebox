import React from 'react';
import './PlayerControls.css';

function PlayerControls({ wsManager, playerState, currentSong }) {
  const isPaused = playerState?.isPaused;
  const volume = playerState?.volume ?? 0.7;

  const control = (action, value) => {
    if (wsManager) wsManager.send('CONTROL', { action, value });
  };

  return (
    <div className="player-controls">
      <div className="pc-now">
        {currentSong ? (
          <>
            <span className="pc-title">{currentSong.title}</span>
            <span className="pc-artist">{currentSong.artist}</span>
          </>
        ) : (
          <span className="pc-idle">Nessuna canzone in riproduzione</span>
        )}
      </div>

      <div className="pc-buttons">
        <button
          className="pc-btn"
          onClick={() => control('toggle')}
          disabled={!currentSong}
          title={isPaused ? 'Riprendi' : 'Pausa'}
        >
          {isPaused ? '▶' : '⏸'}
        </button>
        <button
          className="pc-btn pc-next"
          onClick={() => control('next')}
          title="Prossima canzone"
        >
          ⏭
        </button>
      </div>

      <div className="pc-volume">
        <span className="pc-vol-icon">{volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => control('volume', Number(e.target.value))}
          className="pc-slider"
        />
      </div>
    </div>
  );
}

export default PlayerControls;
