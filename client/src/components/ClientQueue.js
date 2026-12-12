import React from 'react';
import './ClientQueue.css';

function ClientQueue({ userSongs, allQueue, currentSong, userProfile }) {
  const userSongsIds = new Set(userSongs.map(s => s.id));

  return (
    <div className="client-queue">
      <div className="queue-section">
        <h2>🎵 Mie Canzoni in Coda</h2>
        
        {userSongs.length === 0 ? (
          <div className="empty-message">
            <p>Non hai ancora aggiunto canzoni</p>
            <p className="hint">Vai alla tab "Cerca Canzoni" per aggiungerle!</p>
          </div>
        ) : (
          <div className="user-songs-list">
            {userSongs.map((song, idx) => (
              <div key={song.id} className="user-song-item">
                <div className="song-number">{idx + 1}</div>
                <div className="song-content">
                  <div className="song-title">{song.title}</div>
                  <div className="song-artist">{song.artist}</div>
                </div>
                <div className="song-status">
                  {currentSong?.id === song.id && <span className="playing-badge">▶️ In riproduzione</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="queue-section full-queue">
        <h2>📋 Coda Globale ({allQueue.length})</h2>
        
        <div className="full-queue-list">
          {allQueue.length === 0 ? (
            <div className="empty-message">
              <p>La coda è vuota</p>
            </div>
          ) : (
            allQueue.map((song, idx) => (
              <div 
                key={song.id} 
                className={`queue-item-global ${song.id === currentSong?.id ? 'playing' : ''} ${userSongsIds.has(song.id) ? 'my-song' : ''}`}
              >
                <div className="queue-item-number">{idx + 1}</div>
                <div className="queue-item-info">
                  <div className="queue-item-title">{song.title}</div>
                  <div className="queue-item-details">
                    <span className="artist">{song.artist}</span>
                    <span className="added-by">
                      {song.addedByProfile
                        ? `${song.addedByProfile.avatar} ${song.addedByProfile.nickname}`
                        : `Aggiunta da: ${song.addedBy.substring(0, 8)}`}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ClientQueue;
