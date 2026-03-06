# TaskForge

A full-featured project management PWA with Kanban boards, sprint planning, time tracking, offline-first sync, and real-time collaboration.

## Key Features

- **Kanban Boards** — Drag-and-drop cards across columns with WIP limits, swimlanes, and filtering
- **Sprint Planning** — Create sprints, assign tasks, track burndown and velocity charts
- **Time Tracking** — Start/stop timer, manual entries, per-task and per-user reports
- **Offline-First** — Works offline with IndexedDB (Dexie.js), background sync, and field-level conflict resolution
- **Real-Time** — WebSocket-powered live board updates and user presence indicators
- **Push Notifications** — Web Push API for task assignments and updates
- **PWA** — Installable with service worker caching (Workbox) and offline support

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Preact, Preact Signals, UnoCSS, Vite, preact-iso |
| Backend | Django 5, Django REST Framework, Django Channels |
| Database | PostgreSQL 16 (Docker) |
| Cache / Broker | Redis 7 |
| Task Queue | Celery |
| Offline Storage | Dexie.js (IndexedDB) |
| Service Worker | Workbox (vite-plugin-pwa) |
| Charts | Canvas 2D API |
| Push | pywebpush + Web Push API |
| Deployment | Docker, Firebase Hosting, Cloud Run |

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Firebase Hosting                      │
│                  (Preact SPA + PWA)                      │
└────────────┬────────────────────┬───────────────────────┘
             │ REST API           │ WebSocket
             ▼                    ▼
┌────────────────────┐  ┌─────────────────────┐
│   Cloud Run API    │  │  Cloud Run Channels  │
│  (Django + DRF)    │  │  (Daphne + ASGI)     │
└────────┬───────────┘  └──────────┬──────────┘
         │                         │
         ▼                         ▼
┌─────────────┐         ┌──────────────┐
│ PostgreSQL  │         │    Redis     │
│   (Neon)    │         │  (Upstash)   │
└─────────────┘         └──────────────┘
         │
         ▼
┌─────────────────┐
│  Celery Worker  │
│  (Push, Tasks)  │
└─────────────────┘
```

## Project Structure

```
taskforge/
├── frontend/                # Preact SPA
│   ├── src/
│   │   ├── components/      # UI components (board, sprint, time, auth, layout)
│   │   ├── signals/         # Preact Signals state (auth, board, sprint, time, sync)
│   │   ├── services/        # API client, WebSocket, IndexedDB, sync engine
│   │   └── app.tsx          # Router and app shell
│   ├── public/              # PWA manifest, icons
│   └── vite.config.ts       # Vite + UnoCSS + PWA config
├── backend/                 # Django REST API
│   ├── apps/
│   │   ├── accounts/        # User, Team, TeamMembership models + auth
│   │   ├── projects/        # Project, Board, Column models
│   │   ├── tasks/           # Task, Label, Subtask, Comment, Attachment
│   │   ├── sprints/         # Sprint, SprintTask, BurndownSnapshot
│   │   ├── timetracking/    # TimeEntry model + reports
│   │   ├── sync/            # Offline sync push/pull with conflict detection
│   │   └── notifications/   # WebSocket consumers, push notifications
│   ├── taskforge/           # Django project settings, ASGI, Celery
│   ├── tests/               # pytest test suite (21 tests)
│   └── seed.py              # Demo data seeder
├── docker-compose.yml       # Local dev: PostgreSQL, Redis, API, Channels, Frontend
├── Dockerfile               # Production multi-stage build
├── firebase.json            # Firebase Hosting config
└── .github/workflows/       # CI/CD pipeline
```

## Local Development

### Prerequisites

- Docker & Docker Compose
- Node.js 20+
- Python 3.12+

### Quick Start

```bash
# Start all services
docker-compose up -d

# Or run individually:

# Backend
cd backend
python -m venv .venv && .venv/Scripts/activate  # Windows
pip install -r requirements/dev.txt
python manage.py migrate
python seed.py                                   # Load demo data
python manage.py runserver 0.0.0.0:8000

# Frontend
cd frontend
npm install
npm run dev
```

### Services

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5174 |
| API | http://localhost:8000/api/v1/ |
| WebSocket | ws://localhost:8001/ws/board/{id}/ |
| PostgreSQL | localhost:5435 |
| Redis | localhost:6382 |

### Running Tests

```bash
cd backend
pytest -v                    # 21 tests across 6 modules
```

## Demo Accounts

Password for all: `password123`

| User | Email | Role |
|------|-------|------|
| Alice Chen | alice@taskforge.dev | Team Owner |
| Bob Martinez | bob@taskforge.dev | Admin |
| Carol Nguyen | carol@taskforge.dev | Member |
| Dave Patel | dave@taskforge.dev | Member |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/auth/register/ | User registration |
| POST | /api/v1/auth/login/ | JWT login (access + refresh) |
| POST | /api/v1/auth/refresh/ | Refresh access token |
| GET | /api/v1/auth/me/ | Current user profile |
| CRUD | /api/v1/projects/ | Projects |
| CRUD | /api/v1/boards/ | Boards |
| CRUD | /api/v1/columns/ | Columns |
| CRUD | /api/v1/tasks/ | Tasks (with filtering) |
| POST | /api/v1/tasks/{id}/move/ | Move task between columns |
| CRUD | /api/v1/labels/ | Labels |
| CRUD | /api/v1/subtasks/ | Subtasks |
| CRUD | /api/v1/comments/ | Comments |
| CRUD | /api/v1/sprints/ | Sprints |
| POST | /api/v1/sprints/{id}/tasks/ | Add/remove sprint tasks |
| GET | /api/v1/sprints/{id}/burndown/ | Burndown data |
| CRUD | /api/v1/time-entries/ | Time entries |
| GET | /api/v1/time-entries/report/ | Time report |
| POST | /api/v1/sync/push/ | Push offline changes |
| GET | /api/v1/sync/pull/ | Pull latest changes |
| GET | /api/v1/notifications/ | User notifications |
| POST | /api/v1/push/subscribe/ | Web push subscription |

## Deployment

### Firebase Hosting (Frontend)

```bash
cd frontend && npm run build
firebase deploy --only hosting
```

### Cloud Run (Backend)

```bash
docker build -t taskforge-api .
docker push us-central1-docker.pkg.dev/PROJECT/taskforge/api:latest
gcloud run deploy taskforge-api --image=... --region=us-central1
```

### Environment Variables

See `.env.example` for all required configuration.

## License

MIT
