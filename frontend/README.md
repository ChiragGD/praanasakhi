# PraanaSakhi frontend

Next.js 15 + React 19 frontend for the PraanaSakhi health companion MVP.

## Features in this build
- Registration and login using the FastAPI authentication endpoints.
- JWT bearer token held in browser `sessionStorage` for this development MVP.
- Authenticated account overview.
- Patient profile create and update.
- Allergy create, list and delete.
- Medical history create, list and delete.
- Responsive desktop and mobile layout.

## Run with Docker Compose
Run from the project root (the directory containing `docker-compose.yml`):

```powershell
docker compose up -d --build frontend
```

Open <http://localhost:3000>.

The Next.js rewrite forwards `/api/*` requests to `BACKEND_INTERNAL_URL`, defaulting to `http://backend:8000` for the Docker Compose service name. If your backend service in `docker-compose.yml` has a different service name, set `BACKEND_INTERNAL_URL` accordingly.

## Run locally
```powershell
npm install
npm run dev
```

For local development outside Docker, set `BACKEND_INTERNAL_URL=http://localhost:8000` in the frontend environment before starting Next.js.

## Important
This is a development MVP, not a production-ready medical application. Use synthetic data only. The access token is stored in `sessionStorage`; production should use secure HttpOnly cookies, CSRF protections, HTTPS, robust authorization, audit logging, and a security review. The application does not diagnose conditions or prescribe treatment.
