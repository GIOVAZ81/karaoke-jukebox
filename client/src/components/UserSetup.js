import React, { useState } from 'react';
import './UserSetup.css';

export const AVATARS = [
  '👨‍🎤', '👩‍🎤', '🎸', '🎹', '🎤', '🎧', '🎵', '🎶', 
  '🎼', '🥁', '🎺', '🎷', '🎻', '🪕', '🎙️', '👨‍🎸', 
  '👩‍🎸', '🤘', '🤟', '🙌', '👏', '💃', '🕺', '😎', 
  '🤩', '🎉', '🎊', '🌟', '⭐', '✨'
];

function UserSetup({ onSetupComplete }) {
  const [nickname, setNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!nickname.trim()) {
      setError('Scrivi un nickname!');
      return;
    }

    if (nickname.trim().length < 2) {
      setError('Il nickname deve avere almeno 2 caratteri');
      return;
    }

    // Salva nel localStorage
    localStorage.setItem('userNickname', nickname.trim());
    localStorage.setItem('userAvatar', selectedAvatar);

    onSetupComplete({
      nickname: nickname.trim(),
      avatar: selectedAvatar
    });
  };

  return (
    <div className="user-setup">
      <div className="setup-container">
        <h1>🎤 Benvenuto!</h1>
        <p className="subtitle">Scegli il tuo nickname e il tuo avatar</p>

        <form onSubmit={handleSubmit} className="setup-form">
          {/* Input Nickname */}
          <div className="form-group">
            <label>Nickname</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setError('');
              }}
              placeholder="Es: Marco, SuperCantante..."
              maxLength={20}
              className="nickname-input"
              autoFocus
            />
            <span className="char-count">{nickname.length}/20</span>
          </div>

          {/* Avatar Selection */}
          <div className="form-group">
            <label>Scegli il tuo Avatar</label>
            <div className="avatar-grid">
              {AVATARS.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  className={`avatar-btn ${selectedAvatar === avatar ? 'selected' : ''}`}
                  onClick={() => setSelectedAvatar(avatar)}
                  title={`Seleziona ${avatar}`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="preview">
            <span className="preview-label">Anteprima:</span>
            <div className="preview-card">
              <span className="preview-avatar">{selectedAvatar}</span>
              <span className="preview-nickname">{nickname || 'Nickname'}</span>
            </div>
          </div>

          {/* Error */}
          {error && <div className="error-message">{error}</div>}

          {/* Submit Button */}
          <button type="submit" className="btn-primary submit-btn">
            ✓ Inizia a Cantare!
          </button>
        </form>
      </div>
    </div>
  );
}

export default UserSetup;
