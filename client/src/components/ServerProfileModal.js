import React, { useState } from 'react';
import { AVATARS } from './UserSetup';
import './ServerProfileModal.css';

function ServerProfileModal({ initialProfile, onSave, onClose }) {
  const [nickname, setNickname] = useState(initialProfile?.nickname || 'Server');
  const [avatar, setAvatar] = useState(initialProfile?.avatar || '📺');
  const [error, setError] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (!nickname.trim() || nickname.trim().length < 2) {
      setError('Il nome deve avere almeno 2 caratteri');
      return;
    }
    onSave({ nickname: nickname.trim(), avatar });
  };

  return (
    <div className="spm-overlay" onClick={onClose}>
      <div className="spm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spm-header">
          <h2>👤 Profilo del Server</h2>
          <button className="spm-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSave} className="spm-form">
          <label>Nome mostrato</label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => { setNickname(e.target.value); setError(''); }}
            maxLength={20}
            className="spm-input"
            autoFocus
          />

          <label>Avatar</label>
          <div className="spm-avatar-grid">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                className={`spm-avatar ${avatar === a ? 'selected' : ''}`}
                onClick={() => setAvatar(a)}
              >
                {a}
              </button>
            ))}
          </div>

          {error && <div className="spm-error">{error}</div>}

          <div className="spm-preview">
            <span className="spm-preview-avatar">{avatar}</span>
            <span className="spm-preview-name">{nickname || 'Server'}</span>
          </div>

          <button type="submit" className="btn-primary spm-save">✓ Salva</button>
        </form>
      </div>
    </div>
  );
}

export default ServerProfileModal;
