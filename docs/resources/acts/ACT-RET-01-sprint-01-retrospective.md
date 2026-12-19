Sprint Retrospective Meeting Minutes – Sprint 1
Document Code: ACT-RET-001
Project: Web application for exploring event services and generating custom logistical configurations (EventPlan)
Sprint: Sprint 1
Retrospective Date: 2026-12-19
Sprint Start Date: [YYYY-MM-DD]
Sprint End Date: [YYYY-MM-DD]
Scrum Master: Delphin
Repository: https://github.com/Muhindokotya/event-logistics-configurator-
GitHub Project: [GitHub Projects URL]

1. Participants
| Name | Role | Attendance |
| :--- | :--- | :--- |
| Delphin | Scrum Master / Developer | Present |
| [Professor Name] | Product Owner | Present |

Meeting Notes:
The retrospective reviewed the PostgreSQL 19 3NF database finalization, the resolution of local access and shell issues, and the backend scaffolding for authentication and logistical calculations.

2. Overall Sprint Evaluation
Sprint Goal:
Finalize and verify the PostgreSQL 3NF database for EventPlan (eventplan), set up the Express.js backend foundation, and prepare authentication and core logistical calculation logic.

General Assessment:
The team successfully finalized and verified the eventplan database in PostgreSQL 19, confirming all 10 tables in the public schema along with seeded tiers and categories. On the backend side, bcryptjs and jsonwebtoken were installed with zero vulnerabilities, and the modules for PostgreSQL pooling, JWT/RBAC security, authentication, and logistical formulas were prepared for final integration.

Sprint Completion Rate:
- Planned Story Points: [XX]
- Completed Story Points: [XX]
- Incomplete Story Points: [XX]
- Completion Rate: [XX]%

Completion Rate Calculation:
Completion Rate = (Completed Story Points / Planned Story Points) * 100

Sprint Goal Achievement:
Achieved with integration pending. The database layer is complete and verified; integrating and testing the authentication files inside backend/src/ remains before moving to catalog moderation and transactional configuration endpoints.

Important Accomplishments:
- Resolved PostgreSQL 19 local authentication and restored pg_hba.conf security without reinstalling.
- Executed schema.sql, indexes.sql, and seed.sql on eventplan and verified all 10 tables, tiers, and categories.
- Installed bcryptjs and jsonwebtoken in backend/ with zero vulnerabilities and prepared db.js, auth.js, auth.controller.js, auth.routes.js, and configurator.service.js.

Pending Work:
- Integrate auth.controller.js, auth.routes.js, and server.js updates into backend/src/ and test register, login, and me endpoints.
- Replace placeholder password hashes in demo seed data with real bcrypt hashes.
- Implement catalog routes, admin moderation, and the transactional POST /api/configurations endpoint.

3. What Went Well?
| ID | Positive Aspect | Impact | Explanation |
| :--- | :--- | :--- | :--- |
| POS-001 | Documentation-first 3NF database verification | High | Validating schema, indexes, and seed data before full API wiring prevented rework. |
| POS-002 | Clean PostgreSQL recovery | High | Resetting access via pg_hba.conf avoided port conflicts and service issues. |
| POS-003 | Modular backend structure | Medium | Separating db, middleware, controllers, and services keeps RBAC and transactions clear. |

4. What Challenges Did We Face?
| ID | Challenge / Difficulty | Root Cause | Impact |
| :--- | :--- | :--- | :--- |
| IMP-001 | Lost PostgreSQL password and service error | Forgotten postgres password; Restart-Service ran outside an elevated PowerShell window. | High |
| IMP-002 | SQL file paths not found initially | psql was run from C:\WINDOWS\system32 instead of backend/. | Medium |
| IMP-003 | Terminal and paste mismatches | PowerShell commands ran in Git Bash, and multi-line pastes occasionally merged. | Low |

5. What Can We Improve?
| ID | Improvement Opportunity | Expected Benefit | Priority |
| :--- | :--- | :--- | :--- |
| MEJ-001 | Keep secrets strictly in .env and rotate exposed local passwords | Prevents credential leaks in screenshots, logs, or commits. | High |
| MEJ-002 | Standardize shell usage and paste commands cleanly | Reduces syntax errors and speeds up setup. | Medium |
| MEJ-003 | Verify each endpoint with curl immediately after integration | Catches auth or database issues early. | Medium |

6. Improvement Action Items
| ID | Action Item | Related Improvement | Responsible | Due Date |
| :--- | :--- | :--- | :--- | :--- |
| ACT-001 | Rotate the local PostgreSQL password, update backend/.env, and confirm .env is ignored. | MEJ-001 | Delphin | [YYYY-MM-DD] |
| ACT-002 | Wire auth.controller.js, auth.routes.js, and db.js in backend/src/ and test auth routes. | MEJ-003 | Delphin | [YYYY-MM-DD] |
| ACT-003 | Replace placeholder seed hashes with valid bcrypt hashes. | MEJ-003 | Delphin | [YYYY-MM-DD] |

Success Criteria:
backend/.env is ignored by Git with rotated credentials, and register, login, and me return expected status codes against eventplan.

7. Team Agreements and Commitments
Technical Agreements:
- Enforce 3NF integrity and use BEGIN / COMMIT / ROLLBACK for multi-table configuration writes.
- Keep logistics formulas (ceil(G/8), ceil(G*1.05), ceil(G/20)) and eligibility rules inside services.
- Never commit .env or expose passwords in screenshots.

Collaboration Agreements:
- Share clear milestone summaries before supervisor reviews.
- Group backend work into focused Git commits.

Process Improvements:
- Confirm working directory and shell type before running commands.
- Test each new route right after adding it.

Follow-up:
- Improvement actions will be tracked through GitHub Projects.
- Each action will have an assigned responsible person.
- Progress will be reviewed during the next sprint.
- Unresolved actions will be reassessed in the next retrospective.

8. Retrospective Summary
Key Takeaways:
1. Verifying the 3NF database first gave the backend a reliable foundation.
2. Directory and shell mismatches caused most delays and are easy to prevent.
3. Strict .env hygiene and password rotation must stay in place from Sprint 1.

Main Improvement Priority:
Complete and test the authentication module while securing local credentials in .env.

Expected Outcome for the Next Sprint:
With the database verified and authentication active, Sprint 2 can focus on catalog management, admin moderation, and transactional POST /api/configurations.

Document Control
Field | Description
Document Title | Sprint Retrospective Meeting Minutes
Document Code | ACT-RET-001
Version | 1.0
Project | Web application for exploring event services and generating custom logistical configurations (EventPlan)
Organization | PrimeTek Africa - Codecamp Academy
Program | Advanced Full-Stack Software Development
Prepared By | Delphin
Last Updated | 2026-12-19

End of Document.