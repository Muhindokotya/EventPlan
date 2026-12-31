# EventPlan DevOps: Docker and GHCR

## Architecture

EventPlan is a React 19 + Vite frontend and a Node.js 22 / Express 5 backend. PostgreSQL is an external dependency. The repository contains independent Docker build contexts in `frontend/` and `backend/`.

The frontend image is a multi-stage build: Vite compiles the static app and Nginx serves it with SPA route fallback. Its API endpoint is injected at container startup through `VITE_API_URL`; no production URL is baked into the image. The backend listens on Render's dynamic `PORT` (default 5000) and connects to PostgreSQL using the `DB_*` environment variables.

## Published images

- `ghcr.io/muhindokotya/eventplan-backend`
- `ghcr.io/muhindokotya/eventplan-frontend`

Each successful main build publishes `latest` and a full commit-SHA tag. A pushed version tag such as `v1.2.0` publishes that version and the source SHA; a version release does not move `latest`.

## GitHub Actions

Workflow: `.github/workflows/publish-images.yml`.

- Pull requests targeting `main`: independently build both Docker images; no GHCR login or push occurs.
- Pushes to `main`: build and publish both images.
- Pushes of tags matching `v*`: build and publish both versioned images.

The workflow uses the repository-provided `GITHUB_TOKEN`; no personal access token is required. Repository Actions settings must allow GitHub Actions to create and write packages. The workflow declares `contents: read` and `packages: write`.

The existing backend `npm test` script is only a placeholder that exits with an error, so this pipeline does not run it as if it were a real test suite. The backend Docker build validates dependency installation; frontend Docker build runs the existing Oxlint and Vite production build.

## Local Docker builds

From the repository root:

```bash
docker build -t eventplan-backend:local ./backend
docker build -t eventplan-frontend:local ./frontend
```

The existing `compose.yaml` remains the local development setup. It uses the host PostgreSQL service and the Vite development server.

## Production Compose

Set the required environment variables in the deployment environment (or a private, untracked `.env` file alongside `docker-compose.prod.yml`):

- `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`: reachable PostgreSQL instance.
- `JWT_SECRET`: strong secret used by authentication.
- `VITE_API_URL`: public backend URL ending in `/api`, for example `https://your-api.example.com/api`.
- Optional: `DB_PORT` (default 5432), `IMAGE_TAG` (default latest), `BACKEND_PORT` (default 5000), `FRONTEND_PORT` (default 8080).

Run:

```bash
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```

This production file deliberately does not create a database container or expose PostgreSQL. The database must be hosted on a server reachable from the backend. PostgreSQL installed only on a developer's laptop is not a suitable public production database. Keep credentials in the host's secret/environment settings and never commit `.env`.

For private GHCR packages, authenticate on the deployment host with a GitHub token that has `read:packages`, then run the Compose pull command. Public packages can be pulled without authentication.

## Deploying to Render

Create two separate Render Web Services using the Docker runtime and the corresponding GHCR image:

1. Backend image: `ghcr.io/muhindokotya/eventplan-backend:latest`. Configure `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET`. Render supplies `PORT`; the server uses it. Configure the PostgreSQL host to a cloud database reachable from Render.
2. Frontend image: `ghcr.io/muhindokotya/eventplan-frontend:latest`. Set `VITE_API_URL` to the backend's public URL plus `/api`.

The backend currently enables Express CORS with the default `cors()` policy. Before a production launch with sensitive user data, restrict CORS to the deployed frontend origin. Do not put database credentials or JWT secrets in frontend variables. Render may require registry credentials for private GHCR images; public packages avoid that requirement. Confirm the current Render image-deployment and registry-access requirements in its dashboard/documentation.

## Release process

Create and push a semantic version tag after the corresponding source has been reviewed and merged:

```bash
git tag v1.0.0
git push origin v1.0.0
```

This publishes both images tagged `v1.0.0` and with the source commit SHA. Do not use a version tag as a substitute for reviewing and merging the pull request.
