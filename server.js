require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const expressWs = require('express-ws');
const SpotifyWebApi = require('spotify-web-api-node');
const axios = require('axios');
// const { Genius } = require('genius-lyrics'); // TODO: Fix this import

const app = express();
expressWs(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// Configurazione Spotify
const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
  redirectUri: process.env.SPOTIFY_REDIRECT_URI
});

// Configurazione Genius per testi (da implementare)
// const genius = new Genius({ accessToken: process.env.GENIUS_ACCESS_TOKEN });

// Store dei dati (in memoria - in produzione usare DB)
const queueManager = {
  queue: [], // Array di canzoni in coda
  currentIndex: -1,
  currentlyPlaying: null,
  sessions: new Map(), // Connessioni WebSocket
  playerState: { isPaused: false, volume: 0.7 } // Stato del player condiviso
};

// ============ UTILITY FUNCTIONS ============

async function getSpotifyToken() {
  try {
    const data = await spotifyApi.clientCredentialsFlow();
    spotifyApi.setAccessToken(data.body.access_token);
    return data.body.access_token;
  } catch (error) {
    console.error('Errore recupero token Spotify:', error);
  }
}

async function searchSpotifySong(query) {
  try {
    await getSpotifyToken();
    const results = await spotifyApi.searchTracks(query, { limit: 10 });
    
    return results.body.tracks.items.map(track => ({
      id: `spotify_${track.id}`,
      title: track.name,
      artist: track.artists.map(a => a.name).join(', '),
      album: track.album.name,
      duration: track.duration_ms,
      imageUrl: track.album.images[0]?.url || '',
      source: 'spotify',
      spotifyId: track.id,
      previewUrl: track.preview_url
    }));
  } catch (error) {
    console.error('Errore ricerca Spotify:', error);
    return [];
  }
}

async function getLyricsGenius(songTitle, artistName) {
  try {
    // TODO: Implementare con una libreria alternativa
    // Per ora ritorniamo un placeholder
    const placeholderLyrics = [
      { id: 0, text: 'Canzone in riproduzione', timestamp: 0 },
      { id: 1, text: `${songTitle} - ${artistName}`, timestamp: 2000 },
      { id: 2, text: 'I testi verranno aggiunti presto...', timestamp: 4000 }
    ];
    
    return {
      title: songTitle,
      artist: artistName,
      url: null,
      lyrics: placeholderLyrics
    };
  } catch (error) {
    console.error('Errore recupero lyrics:', error);
    return null;
  }
}

async function getTrackDetails(songId) {
  try {
    if (songId.startsWith('spotify_')) {
      await getSpotifyToken();
      const spotifyId = songId.replace('spotify_', '');
      const track = await spotifyApi.getTrack(spotifyId);
      
      return {
        id: songId,
        title: track.body.name,
        artist: track.body.artists.map(a => a.name).join(', '),
        duration: track.body.duration_ms,
        imageUrl: track.body.album.images[0]?.url || '',
        uri: track.body.uri
      };
    }
  } catch (error) {
    console.error('Errore recupero dettagli traccia:', error);
  }
  
  return null;
}

// ============ QUEUE MANAGEMENT ============

function addToQueue(song, userId, userProfile) {
  const queueItem = {
    id: uuidv4(),
    ...song,
    addedBy: userId,
    addedByProfile: userProfile || null,
    addedAt: new Date(),
    status: 'queued' // queued, playing, played
  };
  
  queueManager.queue.push(queueItem);
  broadcastQueueUpdate();
  
  return queueItem;
}

function removeFromQueue(itemId) {
  const index = queueManager.queue.findIndex(item => item.id === itemId);
  if (index > -1) {
    queueManager.queue.splice(index, 1);
    broadcastQueueUpdate();
    return true;
  }
  return false;
}

function getQueue() {
  return queueManager.queue;
}

function getCurrentSong() {
  if (queueManager.currentIndex >= 0 && queueManager.currentIndex < queueManager.queue.length) {
    return queueManager.queue[queueManager.currentIndex];
  }
  return null;
}

function playNext() {
  if (queueManager.queue.length > 0) {
    if (queueManager.currentIndex >= 0) {
      queueManager.queue[queueManager.currentIndex].status = 'played';
    }
    queueManager.currentIndex++;
    
    if (queueManager.currentIndex < queueManager.queue.length) {
      const song = queueManager.queue[queueManager.currentIndex];
      song.status = 'playing';
      queueManager.currentlyPlaying = song;
      queueManager.playerState.isPaused = false;
      broadcastQueueUpdate();
      return song;
    }
  }
  
  queueManager.currentlyPlaying = null;
  queueManager.currentIndex = -1;
  broadcastQueueUpdate();
  return null;
}

// ============ WEBSOCKET BROADCAST ============

function broadcastQueueUpdate() {
  const payload = {
    type: 'QUEUE_UPDATE',
    queue: getQueue(),
    currentSong: getCurrentSong(),
    playerState: queueManager.playerState,
    timestamp: Date.now()
  };
  
  queueManager.sessions.forEach(ws => {
    if (ws.readyState === 1) { // WebSocket.OPEN
      ws.send(JSON.stringify(payload));
    }
  });
}

function broadcastPlayerState() {
  const payload = {
    type: 'PLAYER_STATE',
    playerState: queueManager.playerState,
    timestamp: Date.now()
  };
  
  queueManager.sessions.forEach(ws => {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify(payload));
    }
  });
}

function broadcastSongUpdate(song) {
  const payload = {
    type: 'SONG_UPDATE',
    song,
    timestamp: Date.now()
  };
  
  queueManager.sessions.forEach(ws => {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify(payload));
    }
  });
}

// ============ API ROUTES ============

// Search Songs
app.post('/api/search', async (req, res) => {
  const { query } = req.body;
  
  if (!query || query.length < 2) {
    return res.status(400).json({ error: 'Query too short' });
  }
  
  try {
    const spotifyResults = await searchSpotifySong(query);
    res.json({ results: spotifyResults });
  } catch (error) {
    console.error('Errore ricerca:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Get song details with lyrics
app.get('/api/song/:id/lyrics', async (req, res) => {
  const { id } = req.params;
  
  try {
    const songDetails = await getTrackDetails(id);
    
    if (!songDetails) {
      return res.status(404).json({ error: 'Song not found' });
    }
    
    const lyrics = await getLyricsGenius(songDetails.title, songDetails.artist);
    
    res.json({
      song: songDetails,
      lyrics: lyrics
    });
  } catch (error) {
    console.error('Errore recupero lyrics:', error);
    res.status(500).json({ error: 'Failed to get lyrics' });
  }
});

// Add to queue
app.post('/api/queue/add', (req, res) => {
  const { song, userId, userProfile } = req.body;
  
  if (!song || !userId) {
    return res.status(400).json({ error: 'Missing song or userId' });
  }
  
  const queueItem = addToQueue(song, userId, userProfile);
  res.json({ queueItem, queue: getQueue() });
});

// Remove from queue
app.delete('/api/queue/:id', (req, res) => {
  const { id } = req.params;
  const removed = removeFromQueue(id);
  
  res.json({ removed, queue: getQueue() });
});

// Get current queue
app.get('/api/queue', (req, res) => {
  res.json({ 
    queue: getQueue(),
    currentSong: getCurrentSong(),
    playerState: queueManager.playerState
  });
});

// Play next song
app.post('/api/queue/next', (req, res) => {
  const nextSong = playNext();
  res.json({ 
    currentSong: nextSong,
    queue: getQueue()
  });
});

// Reorder queue
app.post('/api/queue/reorder', (req, res) => {
  const { from, to } = req.body;
  
  if (from >= 0 && from < queueManager.queue.length && 
      to >= 0 && to < queueManager.queue.length) {
    const [item] = queueManager.queue.splice(from, 1);
    queueManager.queue.splice(to, 0, item);
    broadcastQueueUpdate();
  }
  
  res.json({ queue: getQueue() });
});

// ============ PLAYER CONTROL (REST) ============

// Get player state
app.get('/api/player/state', (req, res) => {
  res.json({ playerState: queueManager.playerState });
});

// Player control
app.post('/api/player/control', (req, res) => {
  const { action, value } = req.body;
  handleControl({ action, value });
  res.json({ playerState: queueManager.playerState });
});

// ============ WEBSOCKET CONNECTION ============

app.ws('/ws', (ws, req) => {
  const sessionId = uuidv4();
  
  console.log('Client connesso:', sessionId);
  queueManager.sessions.set(sessionId, ws);
  
  // Invia stato iniziale
  ws.send(JSON.stringify({
    type: 'INIT',
    queue: getQueue(),
    currentSong: getCurrentSong(),
    playerState: queueManager.playerState,
    sessionId
  }));
  
  ws.on('message', (msg) => {
    try {
      const data = JSON.parse(msg);
      
      switch (data.type) {
        case 'PLAY_NEXT':
        case 'CONTROL':
          handleControl(data);
          break;
        case 'PAUSE':
          queueManager.playerState.isPaused = true;
          broadcastPlayerState();
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Errore parsing WebSocket message:', error);
    }
  });
  
  ws.on('close', () => {
    console.log('Client disconnesso:', sessionId);
    queueManager.sessions.delete(sessionId);
  });
});

function handleControl(data) {
  const action = data.action || (data.type === 'PLAY_NEXT' ? 'next' : null);

  switch (action) {
    case 'next':
      playNext();
      break;
    case 'pause':
      queueManager.playerState.isPaused = true;
      broadcastPlayerState();
      break;
    case 'resume':
      queueManager.playerState.isPaused = false;
      broadcastPlayerState();
      break;
    case 'toggle':
      queueManager.playerState.isPaused = !queueManager.playerState.isPaused;
      broadcastPlayerState();
      break;
    case 'volume': {
      const v = Math.max(0, Math.min(1, Number(data.value)));
      if (!Number.isNaN(v)) {
        queueManager.playerState.volume = v;
        broadcastPlayerState();
      }
      break;
    }
    default:
      break;
  }
}

// ============ STATIC FILES ============

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build/index.html'));
});

// ============ SERVER START ============

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🎤 Karaoke Jukebox Server in ascolto su http://localhost:${PORT}`);
  getSpotifyToken().then(() => console.log('✅ Spotify autenticato'));
});
