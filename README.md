# 🎤 Karaoke Jukebox

Un jukebox karaoke collaborativo dove puoi:
- 📺 Mettere una **schermata di karaoke sulla TV** (server)
- 📱 **Accedere da smartphone** per cercare e aggiungere canzoni (client)
- 🎵 **Sincronizzazione riga per riga** dei testi
- 🔍 **Ricerca canzoni** da Spotify con fallback su YouTube

## 🚀 Setup Iniziale

### 1. Clona il repository e installa dipendenze

```bash
cd karaoke-jukebox
npm run install-all
```

### 2. Configurazione API (Credenziali)

Copia il file `.env.example` in `.env` e compila le credenziali:

```bash
cp .env.example .env
```

Modifica `.env`:

```env
# Spotify Configuration
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
SPOTIFY_REDIRECT_URI=http://localhost:3001/auth/callback

# Genius Configuration (per lyrics)
GENIUS_ACCESS_TOKEN=your_genius_access_token

# YouTube Configuration (fallback)
YOUTUBE_API_KEY=your_youtube_api_key

# Server Configuration
PORT=3001
NODE_ENV=development
SERVER_URL=http://localhost:3001
```

#### Come ottenere le credenziali:

**Spotify:**
1. Vai su https://developer.spotify.com/dashboard
2. Crea un'app
3. Copia Client ID e Client Secret

**Genius (Lyrics):**
1. Vai su https://genius.com/api-clients
2. Crea un API Client
3. Genera Access Token

**YouTube (Optional - per fallback):**
1. Vai su https://console.cloud.google.com
2. Abilita YouTube Data API v3
3. Crea API Key

### 3. Avvia il server

```bash
npm start
```

Il server sarà disponibile su `http://localhost:3001`

## 📱 Come Usare

### Modalità Server (TV)

1. Accedi a `http://localhost:3001` sul tuo computer/Smart TV
2. Seleziona **"Modalità Server"**
3. Vedrai:
   - **Schermata principale**: Testo karaoke in grande
   - **Sidebar destra**: Song info + Coda canzoni
4. Usa il bottone **"⏭ Prossimo"** per passare alla canzone successiva

### Modalità Client (Smartphone)

1. **Scansiona il QR code** mostrato sulla schermata landing
2. Oppure digita: `http://your-ip:3001`
3. Seleziona **"Modalità Client"**
4. **Tab "🔍 Cerca Canzoni"**: 
   - Scrivi il nome di una canzone
   - Clicca su **"+ Aggiungi"** per metterla in coda
5. **Tab "📋 Mia Coda"**: 
   - Vedi le tue canzoni aggiunte
   - Vedi la coda globale
   - Traccia quale canzone è in riproduzione

## 🏗️ Architettura

```
karaoke-jukebox/
├── server.js                 # Backend Express + WebSocket
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── LandingPage.js         # Scelta Server/Client
│       │   ├── ServerScreen.js        # Schermata TV
│       │   ├── KaraokeLyricsDisplay.js # Display testi karaoke
│       │   ├── QueueDisplay.js        # Gestione coda
│       │   ├── ClientApp.js           # Interfaccia client
│       │   ├── SearchSongs.js         # Ricerca canzoni
│       │   └── ClientQueue.js         # Coda client
│       └── services/
│           └── WebSocketManager.js    # Comunicazione real-time
├── .env.example
└── package.json
```

## 🔄 Flusso Dati

```
Client (smartphone)
  ↓ [POST /api/search]
Server
  ↓ Spotify/YouTube API
Backend
  ↓ [POST /api/queue/add]
Queue Store
  ↓ [WebSocket: QUEUE_UPDATE]
Server Screen + Client Screens
```

## 🎯 Funzionalità Implementate

✅ Ricerca canzoni da Spotify
✅ Gestione coda (add, remove, reorder)
✅ Sincronizzazione real-time via WebSocket
✅ Display karaoke con riga-per-riga
✅ Interface responsive (mobile + desktop)
✅ QR code per accesso veloce
✅ Tracciamento utente (chi ha aggiunto la canzone)

## 🚧 Funzionalità Future

- [ ] Voice removal (Spleeter) per strumentali veri
- [ ] Sincronizzazione timing accurato dei testi
- [ ] Sistema di voting/like per canzoni
- [ ] Registrazione utenti e profili
- [ ] Sistema di punti/ranking
- [ ] Integrazione YouTube Music
- [ ] Registrazione video performances
- [ ] Effetti visivi karaoke avanzati
- [ ] Sistema d'autenticazione per modalità server

## 🛠️ Troubleshooting

### "WebSocket connection failed"
- Verifica che il server stia correndo su `http://localhost:3001`
- Controlla il port nella variabile `PORT` nel `.env`
- Verifica il firewall

### "Nessuna canzone trovata"
- Controlla che `SPOTIFY_CLIENT_ID` e `SPOTIFY_CLIENT_SECRET` siano corretti
- Verifica la connessione internet

### Lyrics non vengono caricate
- Verifica che `GENIUS_ACCESS_TOKEN` sia valido
- Alcune canzoni potrebbero non avere lyrics su Genius

## 📝 Note Importante

- Il data della coda è in memoria (si resetta al restart del server)
- Per produzione usare un database (MongoDB, PostgreSQL)
- Configurare HTTPS/WSS per deployment
- Implementare autenticazione per la modalità server
- Aggiungere rate limiting alle API

## 🎵 Librerie Principali

- **Express.js**: Framework web backend
- **React**: Frontend framework
- **WebSocket**: Comunicazione real-time
- **Spotify Web API**: Ricerca e dettagli canzoni
- **Genius Lyrics**: Recupero testi
- **QRCode**: Generazione QR code

## 📄 Licenza

MIT

## 👨‍💻 Contributi

Pull requests sono benvenuti!

---

**Creato per il divertimento karaoke! 🎤🎉**
