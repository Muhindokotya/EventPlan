# EventPlan

### Web Application for Exploring Event Services and Generating Custom Logistical Configurations

## 1. Project Overview

**EventPlan** is a web application designed to help users explore event-related services and generate customized logistical configurations based on their event requirements.

The platform aims to simplify event preparation by bringing together service discovery, event configuration, and logistical planning in one place.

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
- Role-based access for different types of users.
- Secure authentication using JSON Web Tokens (JWT).

### 4.2 Event Configuration

- Creation of event configurations.
- Definition of event requirements, including event type, budget, number of guests, and environment.
- Management and consultation of saved configurations.

### 4.3 Event Services

- Exploration of available event services.
- Organization of services by categories.
- Management of service providers and their offerings.

### 4.4 Logistical Planning

- Estimation of required tables and chairs.
- Recommendation of staff according to the number of guests.
- Consideration of indoor and outdoor event environments.
- Generation of event preparation schedules.
- Creation of organizational plans and logistical reports.

## 5. Technology Stack

The project uses the following technologies:

| Area | Technology |
|---|---|
| Frontend | React |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | PostgreSQL |
| API Communication | REST API |
| Authentication | JSON Web Token (JWT) |
| Version Control | Git and GitHub |

## 6. Project Architecture

EventPlan follows a frontend/backend architecture.

```text
EventPlan/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── .env
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   ├── database/
│   ├── .env
│   └── package.json
│
└── README.md
```

### Frontend

The frontend is developed with React. It provides the user interface for interacting with the platform, exploring services, managing configurations, and viewing organizational plans.

### Backend

The backend is developed with Node.js and Express.js. It handles API requests, authentication, business logic, and communication with the PostgreSQL database.

### Database

PostgreSQL is used to store application data, including users, event configurations, services, providers, reports, and organizational plans.

## 7. Getting Started

### Prerequisites

Before running the project, make sure you have installed:

- Node.js and npm.
- PostgreSQL.
- Git.
- Visual Studio Code or another code editor.

### 7.1 Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd EventPlan
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### 7.2 Backend Setup

Open a terminal and run:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory and configure the database connection and authentication variables required by the application.

Make sure PostgreSQL is running and that the database configuration matches your local environment.

Start the backend:

```bash
npm start
```

The backend API runs at:

```text
http://localhost:5000
```

### 7.3 Frontend Setup

Open another terminal and run:

```bash
cd frontend
npm install
```

Create or configure the frontend `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend development server is available at:

```text
http://localhost:5173
```

## 8. API Overview

The backend exposes REST API endpoints for the main application features.

Some of the implemented routes include:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | User authentication |
| GET | `/api/auth/me` | Retrieve authenticated user information |
| GET | `/api/services` | Retrieve available services |
| POST | `/api/configurations` | Create an event configuration |
| GET | `/api/configurations/:id/plan` | Retrieve an organizational plan |

Additional endpoints support configuration management, service providers, and logistical planning.

## 9. Database

EventPlan uses PostgreSQL as its relational database management system.

The database stores information related to:

- User accounts and roles.
- Event configuration requests.
- Recommendation reports.
- Report items.
- Organizational plans.
- Event services.
- Service providers.

The database structure is designed to organize relationships between the different entities of the application.

## 10. Project Status

**Development Status: In Progress**

The project already includes backend infrastructure, PostgreSQL integration, authentication, service management, event configuration endpoints, and organizational planning functionality.

Further development focuses on improving the frontend experience, completing feature integration, strengthening data persistence, and testing the complete application workflow.

## 11. Future Improvements

Planned improvements include:

- Completing and refining the user interface.
- Improving the service discovery experience.
- Extending provider management features.
- Improving logistical recommendation algorithms.
- Strengthening organizational plan management and persistence.
- Adding comprehensive application testing.
- Preparing the application for production deployment.

## 12. Project Information

- **Project Name:** EventPlan
- **Full Project Title:** Web Application for Exploring Event Services and Generating Custom Logistical Configurations.
- **Project Type:** Full-Stack Web Application
- **Frontend:** React
- **Backend:** Node.js and Express.js
- **Database:** PostgreSQL
- **Development Status:** In Progress

---

*EventPlan — Simplifying event service discovery and logistical planning.*

## 13. Catalogue expansion and database update

The catalogue includes categories for venues, catering, audio, decoration, photography and media, equipment rental, transportation, event management, entertainment, beauty and styling, stationery and gifts, and lighting and power.

For an existing database, run these SQL files in order, using the same PostgreSQL database configured in the backend:

1. `backend/database/migrations/001_expand_catalog_and_taxonomy.sql`
2. `backend/database/catalog_expansion.sql`

The second file inserts clearly labelled demonstration listings only when the sample provider account `provider@eventplan.local` exists. Their reference price is zero to mean **quote required**, not that the service is free. Providers should replace demo listings with their real offers, capacities and prices before public use.

For a new database, create the database from `backend/database/schema.sql`, run the normal initial seed/setup for users and provider profiles, then run the catalogue expansion SQL file.

## 14. Service and taxonomy API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/services` | Public approved catalogue with keyword, category, tier, capacity, price and suitability filters |
| GET | `/api/services/mine` | Services owned by the authenticated provider |
| GET | `/api/services/pending` | Admin moderation queue |
| GET | `/api/services/all` | All listings for administrators |
| POST | `/api/services` | Submit a service for moderation |
| PUT | `/api/services/:id` | Update an owned service and return it to moderation |
| PATCH | `/api/services/:id/moderate` | Approve or reject a service |
| GET/POST/PATCH | `/api/categories` | List and manage service categories |
| GET/POST/PATCH | `/api/tiers` | List and manage service tiers |

A service can be suitable for indoor events, outdoor events, or both. Public listings show only active and approved offers; provider listings remain available in the provider workspace.
