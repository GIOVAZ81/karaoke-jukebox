FROM node:18-alpine

WORKDIR /app

# Installa dipendenze di sistema per audio processing (opzionale - per Spleeter)
# RUN apk add --no-cache python3 py3-pip

# Copia package.json
COPY package*.json ./

# Installa dipendenze backend
RUN npm install --ignore-scripts

# Copia server
COPY server.js ./

# Copia client
COPY server.js ./

COPY client ./client

# Build client
WORKDIR /app/client
RUN npm install
RUN npm run build

# Ritorna alla root
WORKDIR /app

# Esponi port
EXPOSE 3001

# Comando di avvio
CMD ["npm", "start"]
