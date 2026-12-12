import React, { useState, useEffect } from 'react';
import KaraokeLyricsDisplay from './KaraokeLyricsDisplay';
import ServerSidebar from './ServerSidebar';
import ServerSearch from './ServerSearch';
import ServerProfileModal from './ServerProfileModal';
import WebSocketManager from '../services/WebSocketManager';
import './ServerScreen.css';

const DEFAULT_SERVER_PROFILE = { nickname: 'Server', avatar: '📺' };

function ServerScreen({ userId, onExit }) {
  const [queue, setQueue] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [currentLyrics, setCurrentLyrics] = useState(null);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(0);
  const [playerState, setPlayerState] = useState({ isPaused: false, volume: 0.7 });
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [serverProfile, setServerProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('serverProfile'));
      return saved || DEFAULT_SERVER_PROFILE;
    } catch {
      return DEFAULT_SERVER_PROFILE;
    }
  });
  const [wsManager] = useState(() => new WebSocketManager());

  useEffect(() => {
    const unsubscribe = wsManager.subscribe((data) => {
      if (data.type === 'INIT' || data.type === 'QUEUE_UPDATE') {
        setQueue(data.queue || []);
        setCurrentSong(data.currentSong);
        if (data.playerState) setPlayerState(data.playerState);
      } else if (data.type === 'SONG_UPDATE') {
        setCurrentSong(data.song);
      } else if (data.type === 'PLAYER_STATE') {
        setPlayerState(data.playerState);
      }
    });

    wsManager.connect();

    return () => unsubscribe();
  }, [wsManager]);

  useEffect(() => {
    if (currentSong) {
      setCurrentLyrics(null);
      setCurrentLyricIndex(0);
      fetchLyrics(currentSong.id);
    } else {
      setCurrentLyrics(null);
      setCurrentLyricIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSong?.id]);

  const fetchLyrics = async (songId) => {
    try {
      const response = await fetch(`/api/song/${songId}/lyrics`);
      const data = await response.json();
      setCurrentLyrics(data.lyrics?.lyrics || []);
      setCurrentLyricIndex(0);
    } catch (error) {
      console.error('Errore recupero lyrics:', error);
    }
  };

  const control = (action, value) => wsManager.send('CONTROL', { action, value });

  const handleNextSong = () => control('next');

  const togglePause = () => control('toggle');

  const handleSaveProfile = (profile) => {
    setServerProfile(profile);
    localStorage.setItem('serverProfile', JSON.stringify(profile));
    setShowProfile(false);
  };

  return (
    <div className="server-screen">
      <div className="main-display">
        <KaraokeLyricsDisplay
          lyrics={currentLyrics}
          currentIndex={currentLyricIndex}
          song={currentSong}
          isPaused={playerState.isPaused}
          onLyricChange={setCurrentLyricIndex}
        />
      </div>

      <div className="sidebar">
        {/* Controlli server */}
        <div className="server-controls">
          <button className="btn-primary control-btn" onClick={() => setShowSearch(true)}>
            ➕ Aggiungi
          </button>
          <button className="btn-secondary control-btn" onClick={togglePause} disabled={!currentSong}>
            {playerState.isPaused ? '▶ Riprendi' : '⏸ Pausa'}
          </button>
          <button className="btn-secondary control-btn" onClick={handleNextSong} disabled={queue.length === 0}>
            ⏭ Prossimo
          </button>
          <button className="btn-ghost control-btn" onClick={() => setShowProfile(true)}>
            {serverProfile.avatar} Profilo
          </button>
        </div>

        {/* Sidebar con QR sempre visibile + coda */}
        <ServerSidebar queue={queue} currentSong={currentSong} serverProfile={serverProfile} />

        {onExit && (
          <button className="exit-btn" onClick={onExit}>↩ Esci dalla modalità server</button>
        )}
      </div>

      {showSearch && (
        <ServerSearch
          userId={userId}
          serverProfile={serverProfile}
          onSongAdded={() => {}}
          onClose={() => setShowSearch(false)}
        />
      )}

      {showProfile && (
        <ServerProfileModal
          initialProfile={serverProfile}
          onSave={handleSaveProfile}
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
}

export default ServerScreen;
