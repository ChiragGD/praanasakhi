# PraanaSakhi

AI-powered personal healthcare companion. Milestone 1 establishes the Next.js, FastAPI and PostgreSQL foundation.

## Stack
- Next.js + TypeScript + Tailwind CSS
- FastAPI + SQLAlchemy
- PostgreSQL 16
- Docker Compose
- Alembic-ready database structure

## Run in GitHub Codespaces

1. Copy `.env.example` to `.env`.
2. Replace the example database password in `.env` with a strong development password. Make sure `DATABASE_URL` contains the same password (URL-encode special characters).
3. Start the stack:

```bash
docker compose up --build
```

4. Open the forwarded port **3000** in Codespaces.
5. Check the API at `http://localhost:8000/health` from the Codespaces terminal or forwarded port.

The frontend calls `/api/health`. Next.js rewrites this server-side to the backend service at `http://backend:8000`, so the browser does not need to know Docker's internal hostname.

## Useful commands

```bash
docker compose ps
docker compose logs -f frontend
docker compose logs -f backend
docker compose logs -f db
docker compose down
docker compose down -v  # DELETES local database volume; use only when you intend to reset data
```

## Current endpoints
- `GET /health` — liveness check
- `GET /api/v1/health` — backend and database readiness check
- `GET /docs` — interactive FastAPI documentation

## Important
This is a development scaffold, not a production healthcare system. Do not enter real patient information. Before handling real health data, implement production-grade authentication, authorisation, encryption, audit logging, consent, secure file storage, backups, retention/deletion controls and clinical safety review.
