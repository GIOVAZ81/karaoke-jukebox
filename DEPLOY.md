# 🚀 Deploy Guide

Guida completa per deployare il tuo Karaoke Jukebox in produzione.

## Opzioni di Deploy

### 1. Railway (⭐ CONSIGLIATO - Gratuito)

**Vantaggi:**
- Gratuito (fino a certi limiti)
- Deploy semplicissimo
- Support WebSocket
- Dashboard intuitivo

**Setup:**

1. **Crea account:** https://railway.app

2. **Connect GitHub:**
   - Clicca "New Project"
   - Seleziona "Deploy from GitHub"
   - Autentica e seleziona il tuo repo

3. **Configura variabili d'ambiente:**
   - Vai a "Variables"
   - Aggiungi tutte le variabili da `.env`:
     ```
     SPOTIFY_CLIENT_ID=...
     SPOTIFY_CLIENT_SECRET=...
     GENIUS_ACCESS_TOKEN=...
     PORT=3001
     NODE_ENV=production
     SERVER_URL=https://your-railway-url.railway.app
     ```

4. **Deploy:**
   ```bash
   # Fai un push a GitHub
   git push origin main
   # Railway deployerà automaticamente
   ```

5. **Accedi:** `https://your-railway-url.railway.app`

---

### 2. Heroku

**Setup:**

```bash
# Installa Heroku CLI
curl https://cli.heroku.com/install.sh | sh

# Login
heroku login

# Crea app
heroku create your-karaoke-app

# Aggiungi variabili d'ambiente
heroku config:set SPOTIFY_CLIENT_ID=...
heroku config:set SPOTIFY_CLIENT_SECRET=...
heroku config:set GENIUS_ACCESS_TOKEN=...
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Accedi
heroku open
```

**Procfile:**
```
web: npm start
```

---

### 3. Docker + DigitalOcean

**Build Docker image:**

```bash
docker build -t karaoke-jukebox:latest .

# Testa localmente
docker run -p 3001:3001 --env-file .env karaoke-jukebox:latest
```

**Deploy su DigitalOcean App Platform:**

1. Crea account: https://www.digitalocean.com
2. Vai su "Apps"
3. Connect repository GitHub
4. Seleziona il file `docker-compose.yml`
5. Configura variabili d'ambiente
6. Deploy

---

### 4. AWS (ECS + Load Balancer)

```bash
# Installa AWS CLI
pip install awscli

# Configure credentials
aws configure

# Create ECS cluster
aws ecs create-cluster --cluster-name karaoke

# Push image to ECR
aws ecr get-login-password | docker login --username AWS --password-stdin YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com

docker tag karaoke-jukebox:latest YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/karaoke-jukebox:latest

docker push YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/karaoke-jukebox:latest
```

---

## Configurazione Pre-Deploy

### 1. Variabili d'Ambiente Produzione

```env
NODE_ENV=production
PORT=3001
SERVER_URL=https://your-domain.com

# Spotify
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
SPOTIFY_REDIRECT_URI=https://your-domain.com/auth/callback

# Genius
GENIUS_ACCESS_TOKEN=...

# Sicurezza (opzionale)
JWT_SECRET=your-super-secret-key-change-this
SERVER_PIN=1234
```

### 2. HTTPS/SSL

**Let's Encrypt (Gratuito):**

```bash
# Se usi Railway/Heroku: Automatico ✓

# Se usi VPS:
sudo apt-get install certbot python3-certbot-nginx

sudo certbot certonly --standalone -d your-domain.com

# Renew automatico:
sudo certbot renew --quiet --no-eff-email
```

### 3. Database Produzione

Se vuoi persistenza della coda:

**MongoDB Atlas (Gratuito):**

1. Registrati: https://www.mongodb.com/cloud/atlas
2. Crea cluster
3. Aggiungi connection string a `.env`:
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/karaoke
   ```

4. Update `server.js`:
   ```javascript
   const mongoose = require('mongoose');
   
   mongoose.connect(process.env.MONGODB_URI, {
     useNewUrlParser: true,
     useUnifiedTopology: true
   });
   ```

---

## Ottimizzazioni Produzione

### 1. Performance

```javascript
// server.js

// Compression
const compression = require('compression');
app.use(compression());

// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minuti
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Caching
app.set('view cache', true);
app.set('view', { maxAge: '1d' });
```

### 2. Monitoraggio

**Sentry (Error Tracking):**

```bash
npm install @sentry/node
```

```javascript
const Sentry = require("@sentry/node");

Sentry.init({ dsn: process.env.SENTRY_DSN });
app.use(Sentry.Handlers.errorHandler());
```

**Uptime Monitoring:**
- UptimeRobot (gratuito)
- Pingdom
- StatusCake

### 3. Logging

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

---

## Checklist Pre-Deploy

- [ ] `.env` con tutte le variabili corrette
- [ ] `npm run build` completa senza errori
- [ ] Testato localmente: `npm start`
- [ ] GitHub repository pubblico/privato configurato
- [ ] SSL certificate configurato
- [ ] Database (se usato) creato e testato
- [ ] Error monitoring configurato (Sentry)
- [ ] Backup plan per emergenze
- [ ] Domain name registrato
- [ ] Email di contatto configurata

---

## Post-Deploy

### 1. Monitoraggio

Controlla daily:
- Logs su Railway/Heroku dashboard
- Error tracking su Sentry
- Uptime monitoring

### 2. Backup

Se usi database:
```bash
# MongoDB backup
mongodump --uri="mongodb+srv://..." --out=./backup
```

### 3. Aggiornamenti

```bash
# Aggiorna dipendenze
npm update

# Testa
npm test

# Deploy
git push origin main
# Railway/Heroku deployerà automaticamente
```

---

## Troubleshooting Deploy

| Errore | Causa | Soluzione |
|--------|-------|-----------|
| `Build failed` | Dipendenze mancanti | Controlla `package.json` |
| `WebSocket error` | Port occupata | Verifica `PORT` in `.env` |
| `API key invalid` | Credenziali errate | Rigenera da Spotify/Genius |
| `CORS error` | Server URL errato | Aggiorna `SERVER_URL` |
| `502 Bad Gateway` | Crash dell'app | Controlla logs |

---

## URL Utili

- Railway: https://railway.app/dashboard
- Heroku: https://dashboard.heroku.com
- MongoDB Atlas: https://cloud.mongodb.com
- Sentry: https://sentry.io/organizations
- UptimeRobot: https://uptimerobot.com

---

**Deploy con successo! 🚀**

Domande? Controlla README.md o crea un issue su GitHub.
