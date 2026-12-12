import React from 'react';
import QRCode from 'qrcode.react';
import './ServerSidebar.css';

function ServerSidebar({ queue, currentSong, serverProfile }) {
  const clientUrl = `${window.location.origin}/?role=client`;

  return (
    <div className="server-sidebar">
      {/* QR CODE SEMPRE VISIBILE */}
      <div className="qr-panel">
        <div className="qr-panel-header">
          <span className="qr-icon">📱</span>
          <div>
            <h3>Entra nella Coda</h3>
            <p>Inquadra il QR con lo smartphone</p>
          </div>
        </div>
        <div className="qr-code-box">
          <QRCode
            value={clientUrl}
            size={180}
            level="H"
            includeMargin={true}
            fgColor="#0a0e27"
            bgColor="#ffffff"
          />
        </div>
        <p className="qr-url">{clientUrl.replace(/^https?:\/\//, '')}</p>
      </div>

      {/* CODA */}
      <div className="sidebar-queue">
        <h3>
          📋 Coda ({queue.length})
          {serverProfile && (
            <span className="queue-owner">{serverProfile.avatar} {serverProfile.nickname}</span>
          )}
        </h3>
        <div className="sidebar-queue-list">
          {queue.length === 0 ? (
            <div className="sidebar-empty">
              <p>Nessuna canzone</p>
            </div>
          ) : (
            queue.map((song, idx) => (
              <div
                key={song.id}
                className={`sidebar-queue-item ${song.id === currentSong?.id ? 'playing' : ''}`}
              >
                <span className="sq-number">{idx + 1}</span>
                <div className="sq-info">
                  <span className="sq-title">{song.title}</span>
                  <span className="sq-artist">
                    {song.addedByProfile?.avatar} {song.addedByProfile?.nickname || song.artist}
                  </span>
                </div>
                {song.id === currentSong?.id && <span className="sq-badge">▶</span>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ServerSidebar;
