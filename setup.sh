#!/bin/bash

echo "🎤 Karaoke Jukebox - Setup Script"
echo "=================================="

# Colori
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Installa dipendenze
echo -e "${YELLOW}Installazione dipendenze...${NC}"
npm run install-all

# Copia .env.example in .env se non esiste
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creazione file .env...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ File .env creato${NC}"
    echo -e "${RED}⚠️  Modifica .env con le tue credenziali Spotify/Genius!${NC}"
else
    echo -e "${GREEN}✓ File .env già esiste${NC}"
fi

echo ""
echo -e "${GREEN}✅ Setup completato!${NC}"
echo ""
echo -e "${YELLOW}Prossimi passi:${NC}"
echo "1. Modifica .env con le credenziali"
echo "2. Esegui: npm start"
echo "3. Accedi a http://localhost:3001"
echo ""
