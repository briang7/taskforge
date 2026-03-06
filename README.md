# TaskForge

A full-featured project management PWA with Kanban boards, sprint planning, time tracking, offline-first sync, and real-time collaboration.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Preact, Preact Signals, UnoCSS, Vite |
| Backend | Django 5, Django REST Framework, Django Channels |
| Database | PostgreSQL 16 |
| Cache/Broker | Redis 7 |
| Workers | Celery |
| Offline | Dexie.js (IndexedDB), Workbox |
| Charts | uPlot |

## Setup

```bash
docker-compose up -d
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5174 |
| API | http://localhost:8000 |
| WebSocket | ws://localhost:8001 |

## Demo Accounts

Password for all: `Demo123!`

- alice@taskforge.dev
- bob@taskforge.dev
- carol@taskforge.dev
- dave@taskforge.dev
