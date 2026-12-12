# ⚡ Quick Start Guide

## 5 Minuti per Iniziare

### Step 1: Scarica le Credenziali (5 min)

#### Spotify
1. Vai su https://developer.spotify.com/dashboard
2. Login/Signup con account Spotify
3. Clicca "Create an App"
4. Accetta i termini e crea l'app
5. Vai a "Settings" e copia:
   - **Client ID**
   - **Client Secret**
6. Modifica Redirect URI in `http://localhost:3001/auth/callback`

#### Genius (Lyrics)
1. Vai su https://genius.com/api-clients
2. Login/Signup
3. Crea un API Client
4. Copia l'**Access Token** (una lunga stringa)

### Step 2: Configurazione Locale (2 min)

```bash
cd karaoke-jukebox

# Copia .env.example in .env
cp .env.example .env

# Modifica .env e incolla le credenziali
# Usa notepad o il tuo editor preferito:
# - SPOTIFY_CLIENT_ID=...
# - SPOTIFY_CLIENT_SECRET=...
# - GENIUS_ACCESS_TOKEN=...
```

### Step 3: Installa e Avvia (5 min)

```bash
# Installa tutte le dipendenze
npm run install-all

# Avvia il server
npm start
```

Aspetta che vedi:
```
✅ Spotify autenticato
🎤 Karaoke Jukebox Server in ascolto su http://localhost:3001
```

### Step 4: Apri il Browser

**Su Questo Computer (TV):**
1. Apri http://localhost:3001
2. Clicca **"📺 Modalità Server"**
3. Vedrai la schermata karaoke (vuota finché non aggiungi canzoni)

**Su Smartphone:**
1. Apri http://your-computer-ip:3001
   - Sostituisci `your-computer-ip` con l'IP della tua macchina
   - Per trovarlo: `ipconfig` (Windows) o `ifconfig` (Mac/Linux)
2. Clicca **"📱 Modalità Client"**
3. Cerca una canzone (es: "Bohemian Rhapsody")
4. Clicca **"+ Aggiungi"**

### Step 5: Goditi il Karaoke! 🎵

- La canzone appare sulla schermata server
- Clicca **"⏭ Prossimo"** per skipar e andare alla prossima
- I testi scorrono automaticamente

---

## Troubleshooting Rapido

| Problema | Soluzione |
|----------|-----------|
| "Cannot find module" | Esegui `npm run install-all` |
| "ECONNREFUSED" | Il server non è in running. Esegui `npm start` |
| "No search results" | Controlla `SPOTIFY_CLIENT_ID` e `SPOTIFY_CLIENT_SECRET` nel .env |
| "Lyrics non caricate" | Verifica `GENIUS_ACCESS_TOKEN` |
| "Smartphone non si connette" | Usa lo stesso WiFi del computer e l'IP corretto |
| "WebSocket error" | Riavvia il server: `npm start` |

---

## Pro Tips 💡

### 1. Trovare IP Locale Rapidamente

**Windows:**
```powershell
ipconfig
```
Cerca "IPv4 Address" (es: 192.168.1.100)

**Mac/Linux:**
```bash
ifconfig | grep inet
```

### 2. Accesso da Esterno (con ngrok - facoltativo)

```bash
# Scarica da https://ngrok.com/download
ngrok http 3001

# Questo genera URL tipo: https://abc123.ngrok.io
# Accessibile da OVUNQUE sul web!
```

### 3. Test su Vari Dispositivi

```
📺 TV:          http://192.168.1.100:3001
📱 Smartphone:  http://192.168.1.100:3001
💻 Laptop:      http://192.168.1.100:3001
```

---

## Prossimi Step

Una volta che funziona:

1. **Leggi DEVELOPMENT.md** per implementare:
   - Voice removal (strumentali veri)
   - Audio playback reale
   - Database persistente
   - Sistema di scoring

2. **Deploy su server pubblico**:
   - Heroku
   - DigitalOcean
   - AWS
   - Railway

3. **Personalizzazioni**:
   - Tema/colori personalizzati
   - Effetti visivi
   - Sistema di votazione
   - Leaderboard

---

## Domande Frequenti

**Q: Posso usare YouTube invece di Spotify?**
A: Sì! Leggi DEVELOPMENT.md - Sezione "Streaming Audio Reale"

**Q: I testi non sono sincronizzati perfettamente**
A: È normale (placeholder di 2 secondi). Leggi DEVELOPMENT.md - Sezione "Sincronizzazione Timing"

**Q: Posso aggiungere effetti karaoke?**
A: Certo! Personalizza `KaraokeLyricsDisplay.css`

**Q: Come resetto la coda?**
A: Riavvia il server (`npm start`)

**Q: È gratuito?**
A: Sì! Spotify/Genius/YouTube hanno piani gratuiti che supportano questo uso.

---

**Buon karaoke! 🎤🎉**

Domande? Leggi README.md e DEVELOPMENT.md
