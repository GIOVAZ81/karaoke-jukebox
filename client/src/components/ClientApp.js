import React, { useState, useEffect } from 'react';
import SearchSongs from './SearchSongs';
import ClientQueue from './ClientQueue';
import UserSetup from './UserSetup';
import PlayerControls from './PlayerControls';
import WebSocketManager from '../services/WebSocketManager';
import './ClientApp.css';

function ClientApp({ userId, onConnect }) {
  const [queue, setQueue] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [userSongs, setUserSongs] = useState([]);
  const [activeTab, setActiveTab] = useState('search');
  const [userProfile, setUserProfile] = useState(null);
  const [playerState, setPlayerState] = useState({ isPaused: false, volume: 0.7 });
  const [wsManager] = useState(() => new WebSocketManager());

  // Carica profilo dal localStorage
  useEffect(() => {
    const savedNickname = localStorage.getItem('userNickname');
    const savedAvatar = localStorage.getItem('userAvatar');
    
    if (savedNickname && savedAvatar) {
      setUserProfile({ nickname: savedNickname, avatar: savedAvatar });
    }
  }, []);

  useEffect(() => {
    if (!userProfile) return;

    const unsubscribe = wsManager.subscribe((data) => {
      if (data.type === 'INIT' || data.type === 'QUEUE_UPDATE') {
        setQueue(data.queue || []);
        setCurrentSong(data.currentSong);
        if (data.playerState) setPlayerState(data.playerState);
        onConnect();
      } else if (data.type === 'PLAYER_STATE') {
        setPlayerState(data.playerState);
      }
    });

    wsManager.connect();

    return () => unsubscribe();
  }, [userProfile, onConnect, wsManager]);

  const handleSongAdded = (song) => {
    setUserSongs(prev => [song, ...prev]);
    setActiveTab('queue');
  };

  const handleSetupComplete = (profile) => {
    setUserProfile(profile);
  };

  const handleChangeProfile = () => {
    localStorage.removeItem('userNickname');
    localStorage.removeItem('userAvatar');
    setUserProfile(null);
    setUserSongs([]);
  };

  if (!userProfile) {
    return <UserSetup onSetupComplete={handleSetupComplete} />;
  }

  return (
    <div className="client-app">
      <header className="client-header">
        <div className="header-left">
          <h1>🎤 Karaoke</h1>
        </div>
        <div className="header-center">
          <button className="profile-btn" onClick={handleChangeProfile} title="Cambia profilo">
            <span className="profile-avatar">{userProfile.avatar}</span>
            <span className="profile-nickname">{userProfile.nickname}</span>
            <span className="profile-edit">✎</span>
          </button>
        </div>
      </header>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'search' ? 'active' : ''}`}
          onClick={() => setActiveTab('search')}
        >
          🔍 Cerca Canzoni
        </button>
        <button
          className={`tab-btn ${activeTab === 'queue' ? 'active' : ''}`}
          onClick={() => setActiveTab('queue')}
        >
          📋 Mia Coda ({userSongs.length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'search' ? (
          <SearchSongs 
            userId={userId} 
            userProfile={userProfile}
            onSongAdded={handleSongAdded} 
          />
        ) : (
          <ClientQueue 
            userSongs={userSongs}
            allQueue={queue}
            currentSong={currentSong}
            userProfile={userProfile}
          />
        )}
      </div>

      <PlayerControls
        wsManager={wsManager}
        playerState={playerState}
        currentSong={currentSong}
      />
    </div>
  );
}

export default ClientApp;
