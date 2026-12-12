import React, { useState } from 'react';
import { FiX } from 'react-icons/fi';
import './QueueDisplay.css';

function QueueDisplay({ queue, currentSongId }) {
  const [draggedItem, setDraggedItem] = useState(null);

  const handleRemove = async (itemId) => {
    try {
      await fetch(`/api/queue/${itemId}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Errore rimozione coda:', error);
    }
  };

  const handleDragStart = (e, index) => {
    setDraggedItem(index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetIndex) => {
    e.preventDefault();
    if (draggedItem !== null && draggedItem !== targetIndex) {
      try {
        await fetch('/api/queue/reorder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: draggedItem, to: targetIndex })
        });
      } catch (error) {
        console.error('Errore riordinamento:', error);
      }
    }
    setDraggedItem(null);
  };

  return (
    <div className="queue-display">
      <h3>📋 Coda ({queue.length})</h3>
      
      <div className="queue-list">
        {queue.length === 0 ? (
          <div className="empty-queue">
            <p>Nessuna canzone in coda</p>
          </div>
        ) : (
          queue.map((song, idx) => (
            <div
              key={song.id}
              className={`queue-item ${song.id === currentSongId ? 'playing' : ''}`}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, idx)}
            >
              <div className="queue-item-number">{idx + 1}</div>
              
              <div className="queue-item-content">
                <div className="queue-item-title">{song.title}</div>
                <div className="queue-item-artist">{song.artist}</div>
              </div>

              <button
                className="btn-remove"
                onClick={() => handleRemove(song.id)}
                title="Rimuovi"
              >
                <FiX />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default QueueDisplay;
