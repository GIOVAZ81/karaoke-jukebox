import React from 'react';
import QRCode from 'qrcode.react';
import './LandingPage.css';

function LandingPage({ onSelectRole }) {
  const clientUrl = `${window.location.origin}/?role=client`;
  
  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1 className="title">🎤 Karaoke Jukebox</h1>
        <p className="subtitle">Canta insieme agli amici!</p>
        
        <div className="role-selection">
          <div className="role-card server-card" onClick={() => onSelectRole('server')}>
            <div className="icon">📺</div>
            <h2>Modalità Server</h2>
            <p>Metti sulla TV - Gestisci le canzoni</p>
            <ul>
              <li>✓ Visualizza la coda di canzoni</li>
              <li>✓ Mostra il karaoke</li>
              <li>✓ Gestisci la riproduzione</li>
            </ul>
          </div>
          
          <div className="role-card client-card" onClick={() => onSelectRole('client')}>
            <div className="icon">📱</div>
            <h2>Modalità Client</h2>
            <p>Accedi da smartphone - Richiedi canzoni</p>
            <ul>
              <li>✓ Cerca canzoni</li>
              <li>✓ Aggiungi alla coda</li>
              <li>✓ Vota le canzoni</li>
            </ul>
          </div>
        </div>
        
        <div className="qr-section">
          <h3>Accedi come Client</h3>
          <div className="qr-code">
            <QRCode 
              value={clientUrl}
              size={200}
              level="H"
              includeMargin={true}
              fgColor="#ff006e"
              bgColor="rgba(0, 0, 0, 0.1)"
            />
          </div>
          <p className="qr-url">{clientUrl.replace(/^https?:\/\//, '')}</p>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
