# 📚 Guida allo Sviluppo

## Prossimi Passi Consigliati

### 1. Voice Removal (Strumentali Veri)

Attualmente il sistema NON rimuove la voce. Per implementare karaoke vero:

**Opzione A: Spleeter (locale)**
```bash
pip install spleeter
```

Aggiungi a `server.js`:
```javascript
const { spawn } = require('child_process');

async function removeVoice(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const spleeter = spawn('spleeter', [
      'separate',
      '-p', 'spleeter:2stems',  // 2 stems: vocals + accompaniment
      '-o', outputPath,
      inputPath
    ]);

    spleeter.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error('Spleeter failed'));
    });
  });
}
```

**Opzione B: API Remixing (Acapella.ai, iZotope)**
- Costo: variabile
- Qualità: molto alta
- Setup: semplice (REST API)

### 2. Sincronizzazione Timing Accurato

Attualmente il testo avanza ogni 2 secondi (placeholder).

Implementare con **LRC files** (formato karaoke standard):

```
[00:10.50]Prima riga del testo
[00:15.20]Seconda riga del testo
[00:20.80]Terza riga del testo
```

```javascript
// Leggere file LRC
function parseLRC(content) {
  const lines = [];
  const regex = /\[(\d{2}):(\d{2})\.(\d{2})\](.*)/g;
  
  let match;
  while ((match = regex.exec(content)) !== null) {
    const time = parseInt(match[1]) * 60 + parseInt(match[2]) + parseInt(match[3]) / 100;
    lines.push({
      time,
      text: match[4]
    });
  }
  return lines;
}

// Avanzare in base a playback time
function getCurrentLyricIndex(currentTime, lyrics) {
  return lyrics.findIndex((line, idx) => {
    const nextTime = lyrics[idx + 1]?.time || Infinity;
    return currentTime >= line.time && currentTime < nextTime;
  });
}
```

### 3. Streaming Audio Reale

Attualmente non c'è playback audio implementato.

**Opzione A: Spotify Web Playback SDK**
```javascript
// client/src/services/SpotifyPlayer.js
import SpotifyWebApi from 'spotify-web-api-js';

const spotify = new SpotifyWebApi();

async function playTrack(deviceId, trackUri) {
  await spotify.transfer(deviceId, true);
  await spotify.play({
    uris: [trackUri]
  });
}
```

**Opzione B: HLS Streaming da YouTube**
```javascript
const ytdl = require('ytdl-core');

app.get('/stream/:videoId', async (req, res) => {
  const { videoId } = req.params;
  const info = await ytdl.getInfo(videoId);
  const audioFormat = ytdl.chooseFormat(info.formats, { quality: 'highestaudio' });
  
  res.header('Content-Type', 'audio/mp4');
  ytdl.downloadFromInfo(info, { format: audioFormat }).pipe(res);
});
```

### 4. Database (Persistenza)

Attualmente tutto è in memoria.

**Setup MongoDB:**
```bash
npm install mongoose
```

```javascript
// models/Queue.js
const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
  trackId: String,
  title: String,
  artist: String,
  addedBy: String,
  addedAt: { type: Date, default: Date.now },
  status: String // queued, playing, played
});

module.exports = mongoose.model('QueueItem', queueSchema);
```

### 5. Autenticazione Server

Proteggere la modalità server con password/PIN:

```javascript
// server.js
const jwt = require('jsonwebtoken');

app.post('/auth/login', (req, res) => {
  const { pin } = req.body;
  
  if (pin === process.env.SERVER_PIN) {
    const token = jwt.sign({ role: 'server' }, process.env.JWT_SECRET);
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid PIN' });
  }
});

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

### 6. Effetti Visivi Avanzati

Aggiungi animazioni e effetti alla visualizzazione karaoke:

```css
/* client/src/components/KaraokeLyricsDisplay.css */

@keyframes glitch {
  0% { text-shadow: 2px 0 #ff006e; }
  50% { text-shadow: -2px 0 #8338ec; }
  100% { text-shadow: 0 0 transparent; }
}

.lyric-line.active {
  animation: glitch 0.1s infinite alternate;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.lyric-line.active {
  animation: pulse 0.5s ease-in-out;
}
```

### 7. Sistema di Scoring

Tracciare prestazioni vocali:

```javascript
// client/src/components/ScoringEngine.js
class ScoringEngine {
  constructor() {
    this.micInput = null;
    this.score = 0;
  }

  async initMicrophone() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Usare Web Audio API per analizzare pitch/volume
  }

  analyzePitch() {
    // Usare libreria como autocorrelation.js
    // Confrontare con pitch della canzone originale
  }

  calculateScore(detectedPitch, originalPitch) {
    const diff = Math.abs(detectedPitch - originalPitch);
    return Math.max(0, 100 - diff * 10);
  }
}
```

### 8. Integrazione Social

Permettere condivisione risultati:

```javascript
// server.js
app.post('/api/session/save', async (req, res) => {
  const { userId, songs, scores } = req.body;
  
  const session = new Session({
    userId,
    songs,
    scores,
    duration: Date.now() - startTime,
    createdAt: new Date()
  });
  
  await session.save();
  
  const shareUrl = `${process.env.SERVER_URL}/sessions/${session._id}`;
  res.json({ shareUrl, shareImage: generateShareImage(session) });
});
```

## Testing

```bash
npm install --save-dev jest @testing-library/react

# client/src/components/__tests__/KaraokeLyricsDisplay.test.js
test('shows next lyric when time advances', () => {
  const lyrics = [
    { id: 0, text: 'First line', timestamp: 0 },
    { id: 1, text: 'Second line', timestamp: 2000 }
  ];
  
  render(<KaraokeLyricsDisplay lyrics={lyrics} currentIndex={0} />);
  expect(screen.getByText('First line')).toHaveClass('active');
});
```

## Performance

- **Lazy load images** di album
- **Virtualizzare lista coda** (se > 100 items)
- **Comprimere audio** con format lossy (MP3 128kbps)
- **Caching** di ricerche frequenti
- **Minify** React build in produzione

## Sicurezza

- [ ] Rate limiting su `/api/search`
- [ ] Validare input utente
- [ ] HTTPS su produzione
- [ ] CORS configurato correttamente
- [ ] Sanitizzare testi (XSS prevention)
- [ ] Input validation server-side

## Deploy

### Vercel (Frontend)
```bash
npm run build
vercel deploy client/build
```

### Heroku (Backend + Frontend)
```bash
heroku create karaoke-jukebox
heroku config:set SPOTIFY_CLIENT_ID=...
git push heroku main
```

### Docker
```bash
docker build -t karaoke-jukebox .
docker run -p 3001:3001 --env-file .env karaoke-jukebox
```

---

Documenta il tuo progresso e buon development! 🚀
