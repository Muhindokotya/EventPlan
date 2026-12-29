# EventPlan

### Web Application for Exploring Event Services and Generating Custom Logistical Configurations

## 1. Project Overview

**EventPlan** is a full-stack web application designed to help users explore event-related services and generate customized logistical configurations based on their event requirements.

The platform brings together service discovery, event configuration, and logistical planning in one place.

Users can define their event requirements, explore available services, and obtain logistical recommendations to support the organization of their events.

## 2. Problem Statement

Organizing an event involves several important decisions, including selecting appropriate services, estimating the required equipment, managing available resources, and coordinating logistical activities.

When these tasks are handled manually, the process can become complicated and time-consuming.

EventPlan aims to address these challenges by providing a centralized digital platform for exploring event services and generating customized logistical configurations.

## 3. Main Objectives

The main objectives of EventPlan are to:

- Simplify the event planning process.
- Help users explore available event services.
- Allow users to create customized event configurations.
- Estimate logistical requirements according to event characteristics.
- Generate structured logistical plans and reports.
- Facilitate coordination between clients and service providers.

## 4. Main Features

### 4.1 User Management

- User registration and authentication.
- Role-based access for clients, providers, and administrators.
- Password hashing using bcrypt.
- Authentication using JSON Web Tokens (JWT).

### 4.2 Event Configuration

- Creation of event configurations.
- Definition of event requirements, including event type, budget, number of guests, and environment.
- Management and consultation of saved configurations.

### 4.3 Event Services

- Exploration of available event services.
- Organization of services by categories and pricing tiers.
- Service creation and management by providers.
- Administrative service moderation.
- Indoor and outdoor suitability filters.

### 4.4 Logistical Planning

- Estimation of required tables and chairs.
- Recommendation of staff according to the number of guests.
- Consideration of indoor and outdoor event environments.
- Generation of event preparation schedules.
- Creation of organizational plans and logistical reports.

## 5. Technology Stack

| Area | Technology |
|---|---|
| Frontend | React 19 |
| Build Tool | Vite |
| Backend | Node.js |
| Backend Framework | Express.js 5 |
| Database | PostgreSQL |
| API Communication | REST API |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| Version Control | Git and GitHub |
| Containerization | Docker and Docker Compose |

## 6. Project Architecture

EventPlan follows a frontend/backend architecture.

```text
EventPlan/
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ pages/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â””â”€â”€ ...
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ Dockerfile
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â”œâ”€â”€ controllers/
â”‚   â”‚   â”œâ”€â”€ middleware/
â”‚   â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â””â”€â”€ server.js
â”‚   â”œâ”€â”€ database/
â”‚   â”‚   â”œâ”€â”€ migrations/
â”‚   â”‚   â”œâ”€â”€ schema.sql
â”‚   â”‚   â”œâ”€â”€ seed.sql
â”‚   â”‚   â”œâ”€â”€ indexes.sql
â”‚   â”‚   â””â”€â”€ catalog_expansion.sql
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ Dockerfile
â”‚
â”œâ”€â”€ docs/
â”œâ”€â”€ compose.yaml
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

### Frontend

The frontend is developed with React. It provides the user interface for interacting with the platform, exploring services, managing configurations, and viewing organizational plans.

### Backend

The backend is developed with Node.js and Express.js. It handles API requests, authentication, business logic, and communication with the PostgreSQL database.

### Database

PostgreSQL stores application data, including users, provider profiles, services, event configurations, recommendation reports, and organizational plans.

## 7. Getting Started

There are two ways to run EventPlan locally:

1. **Manual installation:** Node.js, npm, and PostgreSQL.
2. **Docker installation:** Docker Desktop and PostgreSQL running on the host computer.

Both methods use the same PostgreSQL database structure.

### 7.1 Prerequisites

For manual installation:

- Git.
- Node.js and npm.
- PostgreSQL.
- Visual Studio Code or another code editor.

For Docker installation:

- Docker Desktop with Docker Compose.
- PostgreSQL running on the host computer.

### 7.2 Clone the Repository

Open a terminal and run:

```bash
git clone https://github.com/Muhindokotya/EventPlan.git
cd EventPlan
```

### 7.3 Create the PostgreSQL Database

Make sure the PostgreSQL service is running.

Create a database named `eventplan`:

```bash
psql -U postgres -c "CREATE DATABASE eventplan;"
```

If the database already exists, do not create it again.

### 7.4 Initialize the Database

For a new database, execute the SQL files in the following order.

From the project root:

```bash
psql -U postgres -d eventplan -f backend/database/schema.sql
```

```bash
psql -U postgres -d eventplan -f backend/database/indexes.sql
```

```bash
psql -U postgres -d eventplan -f backend/database/migrations/001_expand_catalog_and_taxonomy.sql
```

The schema creates the main relational structure, including 10 tables, ENUM types, initial categories, and pricing tiers.

The taxonomy migration adds the additional service categories and supports the current catalog structure.

**Important database migration note:**

The current `schema.sql` already contains the `is_indoor_suitable` column in the `services` table. Therefore, do not execute `001_add_indoor_suitability.sql` after creating a database with the current schema. That migration is intended for older database versions that do not yet contain this column.

For an existing database, do not run the complete schema again. Apply only the migrations required by that database version. Back up existing data before applying database changes.

### 7.5 Backend Setup

Open a terminal at the project root:

```bash
cd backend
npm install
```

Create a file named `.env` inside the `backend` directory.

Example configuration:

```env
PORT=5000

DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=eventplan
DB_USER=postgres
DB_PASSWORD=your_postgresql_password

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Replace the example database password and JWT secret with your own local values.

**Security note:** Never commit your real `.env` file or expose database passwords and JWT secrets in a public repository.

Start the backend:

```bash
npm start
```

The API will be available at:

```text
http://localhost:5000
```

The backend checks its PostgreSQL connection before starting the HTTP server. If the database connection fails, verify the PostgreSQL service and the values in `backend/.env`.

### 7.6 Create Demonstration Accounts and Populate the Catalog

The application supports public registration for `CLIENT` and `PROVIDER` accounts.

Register a provider account through the application using this email address:

```text
provider@eventplan.local
```

Choose the `PROVIDER` role and provide the required phone number and business information.

Once the provider account has been created, return to the project root and execute:

```bash
psql -U postgres -d eventplan -f backend/database/seed.sql
```

Then execute:

```bash
psql -U postgres -d eventplan -f backend/database/catalog_expansion.sql
```

These scripts add demonstration services to the provider profile associated with `provider@eventplan.local`.

The scripts avoid inserting duplicate services with the same provider and service name.

Some demonstration listings use a reference price of zero to indicate **quote required**, not a free service.

### 7.7 Administrator Account Setup

Public registration does not allow users to register directly as administrators.

To create an administrator for local testing:

1. Register a normal account through the application.
2. Open PostgreSQL using the `psql` command-line tool.
3. Execute the following SQL, replacing the email with the email address of the account you registered:

```sql
UPDATE users
SET role = 'ADMIN'
WHERE email = 'admin@example.com';
```

4. Sign in again with that account so that the application receives a token with the updated role.

Use this procedure only for local development and demonstration purposes. Protect administrator access in any production deployment.

## 8. Frontend Setup

Open a second terminal at the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

Make sure the backend is running before testing application features that require API access.

## 9. Docker Installation

Docker can be used to build and run the frontend and backend services.

**Important:** The current Docker Compose configuration does not create a PostgreSQL container. It connects the backend container to PostgreSQL running on the host computer through `host.docker.internal`.

Therefore, PostgreSQL must already be installed, running, and configured with the EventPlan database before starting the Docker containers.

### 9.1 Configure the Backend Environment

Create `backend/.env` using the example in section 7.5.

For Docker, the Compose configuration overrides `DB_HOST` with:

```text
host.docker.internal
```

The other database variables, including the database name, username, and password, are read from `backend/.env`.

### 9.2 Build the Containers

From the project root:

```bash
docker compose build
```

### 9.3 Start the Application

```bash
docker compose up -d
```

Check the container status:

```bash
docker compose ps
```

The application will be available at:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |

### 9.4 View Logs

To inspect application logs:

```bash
docker compose logs -f
```

To inspect only backend logs:

```bash
docker compose logs -f backend
```

### 9.5 Stop the Containers

```bash
docker compose down
```

This command stops and removes the application containers. It does not delete the PostgreSQL database hosted on the computer.

## 10. API Overview

The backend exposes REST API endpoints for the main application features.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve authenticated user information |
| GET | `/api/services` | Retrieve approved and active services |
| GET | `/api/services/mine` | Retrieve services owned by the authenticated provider |
| GET | `/api/services/pending` | Retrieve services awaiting administrative moderation |
| GET | `/api/services/all` | Retrieve all services for administrators |
| POST | `/api/services` | Submit a service for moderation |
| PUT | `/api/services/:id` | Update an existing service |
| PATCH | `/api/services/:id/moderate` | Approve or reject a service |
| PATCH | `/api/services/:id/status` | Activate or deactivate a service |
| GET | `/api/providers/profile` | Retrieve the provider profile |
| PUT | `/api/providers/profile` | Update the provider profile |
| GET | `/api/categories` | Retrieve active service categories |
| POST | `/api/categories` | Create a category (admin only) |
| PATCH | `/api/categories/:id` | Update category status (admin only) |
| GET | `/api/tiers` | Retrieve active pricing tiers |
| POST | `/api/tiers` | Create a pricing tier (admin only) |
| PATCH | `/api/tiers/:id` | Update pricing tier status (admin only) |
| POST | `/api/configurations` | Create an event configuration |
| GET | `/api/configurations/:id/plan` | Retrieve an organizational plan |

Additional endpoints support configuration management and logistical planning.

Protected endpoints require a valid JWT in the HTTP Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## 11. Database Structure

EventPlan uses PostgreSQL as its relational database management system.

The current schema contains 10 main tables:

1. `users`
2. `provider_profiles`
3. `categories`
4. `tiers`
5. `services`
6. `external_links`
7. `configuration_requests`
8. `recommendation_reports`
9. `report_items`
10. `organizational_plans`

The schema also defines ENUM types for user roles, pricing models, approval statuses, event environments, and package tiers.

The database structure is designed to organize relationships between the different entities of the application.

## 12. Development and Verification

The frontend provides the following scripts:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

Run frontend commands from the `frontend` directory.

The backend currently provides:

```bash
npm start
```

Run backend commands from the `backend` directory.

The backend package does not yet contain a configured automated test suite. The `npm test` script is currently a placeholder.

For local verification, check that:

- PostgreSQL is running and the `eventplan` database is accessible.
- The backend starts successfully.
- The frontend loads at `http://localhost:5173`.
- The services endpoint returns data at `http://localhost:5000/api/services`.
- User registration and login work.
- Provider and administrator features respect their access permissions.
- Event configuration and logistical planning workflows work as expected.

## 13. Project Status

**Development Status: In Progress**

The project includes frontend and backend infrastructure, PostgreSQL integration, authentication, service management, provider profiles, taxonomy management, event configuration endpoints, and organizational planning functionality.

Further development focuses on improving the user experience, completing feature integration, strengthening data persistence, and expanding application testing.

## 14. Future Improvements

Planned improvements include:

- Completing and refining the user interface.
- Improving the service discovery experience.
- Extending provider management features.
- Improving logistical recommendation algorithms.
- Strengthening organizational plan management and persistence.
- Adding comprehensive automated application testing.
- Preparing the application for production deployment.

## 15. Project Information

- **Project Name:** EventPlan
- **Full Project Title:** Web Application for Exploring Event Services and Generating Custom Logistical Configurations.
- **Project Type:** Full-Stack Web Application
- **Frontend:** React and Vite
- **Backend:** Node.js and Express.js
- **Database:** PostgreSQL
- **Containerization:** Docker and Docker Compose
- **Development Status:** In Progress
- **Developer:** Muhindo Kotya Delphin
- **Professor:** Cristian Camilo

---

*EventPlan â€” Simplifying event service discovery and logistical planning.*
