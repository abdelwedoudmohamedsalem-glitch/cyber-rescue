# CYBER RESCUE V2 — Next.js + Django + PostgreSQL

Module d'Escape Game destiné à être intégré dans l'application principale Next.js.

## Cahier des charges AMAN couvert
Selon le descriptif transmis : intégrer un mini-jeu d'évasion dans l'application principale ; proposer une mission, plusieurs énigmes et un objectif précis. Les catégories suggérées sont Web Security, Cryptography, Pwn, Reverse Engineering, Digital Forensics et Network Security. Le descriptif ne rend pas obligatoires les six catégories et laisse le choix du scénario et des technologies.
Le prototype comporte cinq missions : Cryptography, Network Security, Digital Forensics, Web Security et Reverse Engineering. Pwn reste facultatif selon le texte fourni.

## Stack
- Next.js App Router + React + TypeScript
- Django + Django REST Framework
- PostgreSQL + Django ORM
- API REST JSON ; session de jeu anonyme avec cookie Django HttpOnly

## Prérequis Kali
Python 3.11+, Node.js 20.9+, PostgreSQL 14+.
Vérifier : `python3 --version`, `node --version`, `npm --version`, `psql --version`.

## Installation PostgreSQL
```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib libpq-dev
sudo systemctl enable --now postgresql
sudo -u postgres psql
```
Dans psql :
```sql
CREATE USER cyberuser WITH PASSWORD 'ChangeMe_Strong_Password';
CREATE DATABASE cyberrescue OWNER cyberuser;
\q
```
Remplace le mot de passe d'exemple par un secret robuste.

## Backend Django
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
```
Modifie `.env` (DB_PASSWORD et DJANGO_SECRET_KEY), puis :
```bash
python manage.py migrate
python manage.py seed_missions
python manage.py runserver 127.0.0.1:8000
```
API de santé : http://127.0.0.1:8000/api/health/

## Frontend Next.js
Dans un autre terminal :
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```
Ouvre http://localhost:3000/cyber-rescue

## API
- GET `/api/health/`
- GET `/api/missions/` (n'expose ni réponses ni indices)
- POST `/api/game/start/`
- GET `/api/game/state/`
- POST `/api/game/answer/` : `{"mission_id":"crypto-01","answer":"ACCES"}`
- POST `/api/game/hint/` : `{"mission_id":"crypto-01"}`

## Intégration dans le dépôt du leader
1. Copier `frontend/components/CyberEscape.tsx` dans les composants Next.js.
2. Ajouter une page qui importe ce composant (ex. `app/cyber-rescue/page.tsx`).
3. Fusionner `backend/game/` et ses routes dans le backend Django commun, si le leader en possède déjà un.
4. Fusionner les modèles Django en vérifiant les collisions de noms.
5. Configurer `NEXT_PUBLIC_API_BASE_URL` vers l'API accessible au navigateur.
6. Configurer CORS/CSRF avec les origines exactes. Ne pas autoriser toutes les origines en production.
7. Si l'application principale a déjà une authentification, rattacher les sessions de jeu aux utilisateurs existants.

## Limites et sécurité
Réponses et indices conservés côté serveur. Journaux et IP de démonstration fictifs. Le chronomètre affiché est indicatif côté navigateur ; un classement compétitif doit calculer le temps côté serveur. Avant déploiement : HTTPS, DEBUG=False, secrets forts, CORS/CSRF stricts, limitation de débit et tests. Les critères détaillés de notation et le format de rendu ne figurent pas dans le descriptif fourni : appliquer les consignes supplémentaires publiées au lancement.
