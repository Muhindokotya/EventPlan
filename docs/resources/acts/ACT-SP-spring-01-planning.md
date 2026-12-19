Sprint Review Meeting Minutes – Sprint 1
Document Code: ACT-SR-001
Project: Web application for exploring event services and generating custom logistical configurations (EventPlan)
Sprint: Sprint 1
Review Date: 2026-12-19
Sprint Start Date: [YYYY-MM-DD]
Sprint End Date: [YYYY-MM-DD]
Scrum Master: Delphin
Product Owner: [Professor Name]
Repository: https://github.com/Muhindokotya/event-logistics-configurator-
GitHub Project: [GitHub Projects URL]

1. Participants
| Name | Role | Attendance |
| :--- | :--- | :--- |
| [Professor Name] | Product Owner | [In Person / Remote] |
| Delphin | Scrum Master / Developer | [In Person / Remote] |

Additional Stakeholders:
None.

2. Sprint Goal Evaluation
Original Sprint Goal:
Finalize and verify the PostgreSQL 3NF database for EventPlan (eventplan), set up the Express.js backend foundation, and prepare authentication and core logistical calculation logic.

General Outcome:
Partially achieved (database complete and verified; authentication integration pending). The local PostgreSQL 19 environment is operational with all 10 tables verified, backend security dependencies (bcryptjs, jsonwebtoken) are installed with zero vulnerabilities, and the architecture for authentication and logistical calculations is prepared.

Sprint Performance Summary:
- Planned Story Points: [XX]
- Completed Story Points: [XX]
- Incomplete Story Points: [XX]
- Number of Planned Backlog Items: [XX]
- Number of Completed Backlog Items: [XX]

Sprint Goal Achievement:
The verified 3NF database schema (eventplan) and core backend scaffolding establish the foundation required for EventPlan MVP 1.0, allowing Sprint 2 to focus on endpoint integration, catalog moderation, and transactional configuration generation.

3. Sprint Backlog Review
| ID | Backlog Item | Status | Planned SP | Completed SP |
| :--- | :--- | :--- | :--- | :--- |
| US-001 | Set up PostgreSQL 19 environment and execute 3NF schema, indexes, and seed scripts | Done | [X] | [X] |
| US-002 | Install auth dependencies and scaffold Express.js backend (db pool, JWT/RBAC, logistics service) | Done | [X] | [X] |
| US-003 | Integrate and test auth.controller.js and auth.routes.js in backend/src/ | In Progress | [X] | 0 |
| US-004 | Rotate local DB credentials in .env and replace placeholder seed hashes | Not Started | [X] | 0 |
| Total | | | [XX] | [XX] |

4. Product Increment Demonstration
| ID | Increment / Functionality | Description | Evidence |
| :--- | :--- | :--- | :--- |
| INC-001 | PostgreSQL 19 Database (eventplan) | 10-table 3NF schema, indexes, and seeded tiers (BUDGET, STANDARD, PREMIUM) and categories (Audio, Catering, Decoration, Venue). | psql \dt & SELECT outputs |
| INC-002 | Backend Auth Dependencies | Installed bcryptjs and jsonwebtoken in backend/ with 0 vulnerabilities. | npm install output |
| INC-003 | Auth & Logistics Scaffolding | Defined auth controller/routes (register, login, me), RBAC middleware, and logistical formulas (ceil(G/8), ceil(G*1.05), ceil(G/20)). | Code drafts ready for integration |

Demonstration Environment:
- Application URL: N/A (Local Backend API)
- API Documentation: N/A (Pending endpoint integration)
- Repository: https://github.com/Muhindokotya/event-logistics-configurator-
- Deployment Environment: Development (Windows local machine)
- Demonstration Date: 2026-12-19

Demonstration Notes:
Demonstrated successful connection to PostgreSQL 19 using psql, verified the creation of all 10 public tables, confirmed initial seed rows in tiers and categories, and confirmed dependency installation in backend/.

Technical Evidence:
- psql verification screenshot confirming 10 tables in eventplan.
- SQL query results confirming tiers (BUDGET, STANDARD, PREMIUM) and categories (Audio, Catering, Decoration, Venue).
- Git Bash output confirming bcryptjs and jsonwebtoken installation with 0 vulnerabilities.

5. Acceptance Criteria Validation
| Backlog Item | Acceptance Criteria | Result | Observations |
| :--- | :--- | :--- | :--- |
| US-001 | All 10 3NF tables created and seeded in eventplan | Accepted | Verified via \dt and SELECT queries in psql. |
| US-002 | bcryptjs and jsonwebtoken installed with no vulnerabilities | Accepted | Verified via npm install output (0 vulnerabilities). |
| US-003 | POST /api/auth/register, login, and GET /api/auth/me wired and tested | Pending | Code prepared; integration into backend/src/ and curl tests remain. |
| US-004 | .env rotated/secured and demo accounts updated with real bcrypt hashes | Pending | Scheduled for Sprint 2 start. |

Product Owner Feedback:
[Record Product Owner observations and formal acceptance of the database schema and backend direction.]

6. Product Owner and Stakeholder Feedback
Positive Feedback:
- Strong documentation-first approach and verified 3NF schema alignment with EventPlan business rules.
- Clean recovery of local PostgreSQL 19 access without reinstalling or breaking Windows services.

Observations and Recommendations:
- Complete authentication file integration and curl verification before expanding to catalog and configuration endpoints.
- Ensure local passwords and JWT secrets stay exclusively in backend/.env and are excluded from version control and screenshots.

New Requirements and Feature Requests:
- Proceed with catalog management and ADMIN moderation routes (services.routes.js).
- Implement transactional POST /api/configurations with BEGIN/COMMIT/ROLLBACK.

Priority Assessment:
Top priority is securing .env credentials and completing authentication testing, followed immediately by catalog moderation and the transactional configurator endpoint.

7. Pending Items and Unfinished Work
| ID | Pending Item | Reason | Proposed Action |
| :--- | :--- | :--- | :--- |
| PEND-001 | Integrate auth.controller.js, auth.routes.js, and server.js updates | Scheduled after DB verification and package installation | Move to Sprint 2 backlog |
| PEND-002 | Rotate local DB password and update seed.sql hashes with bcrypt | Deferred to Sprint 2 security/hygiene task | Reassess priority in Sprint 2 |
| PEND-003 | Build services.routes.js and POST /api/configurations | Planned next-phase MVP features | Prioritize in Sprint 2 |

8. Product Backlog Updates
| ID | Backlog Change | Type | Priority | GitHub Issue |
| :--- | :--- | :--- | :--- | :--- |
| PB-001 | Integrate and test JWT/RBAC authentication routes | Pending Work | High | [Issue URL] |
| PB-002 | Rotate .env credentials and add valid bcrypt hashes for demo users | Modification | High | [Issue URL] |
| PB-003 | Implement service catalog, admin moderation, and POST /api/configurations | New Requirement | High | [Issue URL] |

9. Agreements and Decisions
| ID | Agreement / Decision | Responsible | Expected Date |
| :--- | :--- | :--- | :--- |
| DEC-001 | Keep eventplan 3NF schema locked while wiring backend endpoints | Delphin | 2026-12-19 |
| DEC-002 | Complete auth integration and credential rotation before adding new features | Delphin | [YYYY-MM-DD] |
| DEC-003 | Use explicit BEGIN/COMMIT/ROLLBACK transactions for POST /api/configurations | Delphin | [YYYY-MM-DD] |

General Agreements:
- Pending Sprint 1 integration items move cleanly into Sprint 2.
- All credentials remain strictly inside .env (ignored by Git).

10. Release and Delivery Assessment
Release Status:
Not Ready (Database ready; API endpoints pending integration and testing)

Version: v0.1.0-alpha

Release Notes:
- Verified PostgreSQL 19 3NF database (eventplan) with 10 tables and initial seed data.
- Installed backend security dependencies (bcryptjs, jsonwebtoken) with 0 vulnerabilities.
- Prepared scaffolding for authentication and logistical calculations.

Deployment Information:
- Deployment Environment: Local Development (Windows)
- Deployment URL: N/A
- Release Date: [YYYY-MM-DD]
- Related Pull Requests: [PR links]
- Known Issues: Demo accounts in seed.sql still use placeholder hashes; auth routes not yet wired and tested.

Release Decisions:
Database increment accepted as ready for backend integration. No staging/production deployment until Sprint 2 API endpoints are completed and tested.

11. Sprint Review Summary
Delivered Value:
A verified, operational 10-table PostgreSQL 19 database (eventplan) and secure dependency setup for the EventPlan backend.

Main Achievements:
1. Restored PostgreSQL 19 local access and executed schema.sql, indexes.sql, and seed.sql cleanly.
2. Confirmed all 10 3NF tables and seeded tiers/categories.
3. Installed bcryptjs and jsonwebtoken with 0 vulnerabilities and prepared core backend modules.

Outstanding Items:
1. Wire and test auth.controller.js, auth.routes.js, and server.js updates.
2. Rotate local credentials in backend/.env and replace placeholder seed hashes.

Priority for the Next Sprint:
Complete authentication integration, implement catalog management with admin moderation, and deliver the transactional POST /api/configurations endpoint.

Product Owner Final Assessment:
[Record the Product Owner's overall assessment of the delivered increment and the direction of the project.]

12. Approval and Attendance Confirmation
| Participant | Role | Approval / Confirmation | Date |
| :--- | :--- | :--- | :--- |
| [Professor Name] | Product Owner | [Confirmed / Pending] | 2026-12-19 |
| Delphin | Scrum Master / Developer | Confirmed | 2026-12-19 |

Document Control
| Field | Description |
| :--- | :--- |
| Document Title | Sprint Review Meeting Minutes |
| Document Code | ACT-SR-001 |
| Version | 1.0 |
| Project | Web application for exploring event services and generating custom logistical configurations (EventPlan) |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Delphin |
| Last Updated | 2026-12-19 |

End of Document.