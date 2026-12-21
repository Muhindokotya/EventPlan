# EventPlan

API Express et base PostgreSQL pour la gestion des configurations d'evenements et la generation de rapports logistiques.

## Demarrage rapide (Backend)

1. Aller dans `backend` et copier `.env.example` vers `.env` (renseigner `DATABASE_URL` ou `DB_*`).
2. Lancer `node src/server.js`.

- Port API : `5000`
- Auth JWT : `POST /api/auth/login`, `GET /api/auth/me`
- Routes actuelles : `configuration.routes.js` est monte sur `/api` (`POST /api` cree `configuration_requests`, `recommendation_reports`, `report_items` et `organizational_plans`).

## Base de donnees

- PostgreSQL (`UTF8`), tables principales : `users`, `configuration_requests`, `recommendation_reports`, `report_items`, `organizational_plans`, `services`.
- Script de seed : `backend/database/seed.sql`.
