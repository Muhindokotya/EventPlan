# Sprint Review Meeting Minutes – Sprint 1

**Document Code:** ACT-SR-001
**Project:** EventPlan – Web Application for Event Services and Logistics Configuration
**Sprint:** Sprint 1
**Project Start Date:** 2026-11-16
**Sprint Start Date:** 2026-11-16
**Sprint End Date:** 2026-11-26
**Review Date:** 2026-11-26
**Demonstration Date:** 2026-12-19
**Scrum Master / Developer:** Muhindo Kotya Delphin
**Product Owner / Professor:** Cristian Camilo
**Repository:** https://github.com/Muhindokotya/EventPlan
**GitHub Project:** https://github.com/users/Muhindokotya/projects/3

## 1. Participants

| Name | Role | Attendance |
| :--- | :--- | :--- |
| Cristian Camilo | Product Owner / Professor | Not recorded |
| Muhindo Kotya Delphin | Scrum Master / Developer | Not recorded |

**Additional Stakeholders:** None recorded.

## 2. Sprint Goal Evaluation

**Original Sprint Goal:**

Establish the technical foundation of EventPlan by designing and implementing the PostgreSQL relational database, preparing the Express.js backend architecture, installing authentication dependencies, and defining the initial authentication and logistical calculation mechanisms.

**General Outcome:**

The initial database and backend foundation were established.

The PostgreSQL 19 database environment was configured, and the relational schema was created and verified. Backend dependencies, including bcryptjs and jsonwebtoken, were installed. The backend architecture was prepared for authentication, role-based access control, and logistical calculations.

Further integration and testing activities were required to complete the authentication and API functionality.

**Sprint Performance Summary:**

| Metric | Result |
| :--- | :--- |
| Planned Story Points | Not recorded |
| Completed Story Points | Not recorded |
| Incomplete Story Points | Not recorded |
| Planned Backlog Items | 4 |
| Completed Backlog Items | 2 fully completed |
| Partially Completed Items | 1 |
| Pending Items | 1 |

**Sprint Goal Achievement:**

The sprint partially achieved its technical objectives. The database and backend foundation provided the basis for the next development activities, including authentication integration, service catalog management, and event logistics configuration.

## 3. Sprint Backlog Review

| ID | Backlog Item | Status | Planned SP | Completed SP |
| :--- | :--- | :--- | :--- | :--- |
| US-001 | Configure PostgreSQL 19 and implement the relational database schema, indexes, and initial data. | Done | Not recorded | Not recorded |
| US-002 | Install authentication dependencies and prepare the Express.js backend architecture, database connection, JWT/RBAC, and logistics services. | Done | Not recorded | Not recorded |
| US-003 | Integrate and test authentication controllers and routes in the backend. | In Progress | Not recorded | Not recorded |
| US-004 | Secure local database credentials and review demonstration account password hashes. | Pending | Not recorded | 0 |
| **Total** | **4 backlog items** | | **Not recorded** | **Not recorded** |

## 4. Product Increment Demonstration

| ID | Increment / Functionality | Description | Evidence |
| :--- | :--- | :--- | :--- |
| INC-001 | PostgreSQL 19 Database | Relational database with 10 verified tables, indexes, and initial data for categories and service tiers. | PostgreSQL table and query verification |
| INC-002 | Backend Dependencies | Installation of bcryptjs and jsonwebtoken for authentication and security. | npm installation results |
| INC-003 | Backend Architecture | Preparation of database connection, authentication structure, middleware, and logistics calculation logic. | Backend source code |
| INC-004 | Event Logistics Calculation | Initial calculation logic for event requirements based on guest count and event environment. | Backend logistics service |

**Demonstration Environment:**

- Application: EventPlan
- Backend: Node.js and Express.js
- Database: PostgreSQL 19
- Development Environment: Windows local machine
- Repository: https://github.com/Muhindokotya/EventPlan
- Demonstration Date: 2026-12-19

**Demonstration Notes:**

The demonstration included verification of the PostgreSQL 19 connection, database tables, initial category and tier data, and backend dependency installation.

The backend foundation was prepared for subsequent API integration and functional testing.

**Technical Evidence:**

- PostgreSQL database verification.
- SQL queries confirming the database structure and initial data.
- Backend package configuration showing authentication dependencies.
- Backend source code for database connectivity and initial application services.

## 5. Acceptance Criteria Validation

| Backlog Item | Acceptance Criteria | Result | Observations |
| :--- | :--- | :--- | :--- |
| US-001 | PostgreSQL database is configured and the relational tables are created and verified. | Accepted | Database structure verified locally. |
| US-002 | Authentication dependencies and backend foundation are prepared. | Accepted | bcryptjs and jsonwebtoken installed. |
| US-003 | Authentication endpoints are integrated and successfully tested. | Pending | Additional integration and API testing required. |
| US-004 | Local credentials are secured and demonstration account hashes are reviewed. | Pending | Security review required. |

**Product Owner Feedback:**

No formal written feedback or acceptance statement was recorded in the available project information.

## 6. Product Owner and Stakeholder Feedback

**Positive Feedback:**

The technical foundation of EventPlan was established through database preparation and backend architecture development.

**Observations and Recommendations:**

- Complete authentication integration and API testing.
- Keep database credentials and JWT secrets exclusively in the backend environment configuration.
- Ensure that sensitive environment files are excluded from version control.
- Maintain consistency between database entities and backend application logic.
- Test the logistics calculation rules before integrating them into the frontend.

**New Requirements and Feature Requests:**

- Implement service catalog management.
- Provide administrative moderation capabilities.
- Implement event configuration endpoints.
- Support transactional database operations for configuration creation.

**Priority Assessment:**

The next development priorities are authentication integration, service catalog management, and the event logistics configuration functionality.

## 7. Pending Items and Unfinished Work

| ID | Pending Item | Reason | Proposed Action |
| :--- | :--- | :--- | :--- |
| PEND-001 | Complete authentication controller and route integration. | Additional backend integration and testing required. | Continue backend implementation. |
| PEND-002 | Review local database credentials and demonstration account hashes. | Security and configuration review required. | Complete security checks. |
| PEND-003 | Implement service catalog API routes. | Required for service discovery and management. | Continue catalog development. |
| PEND-004 | Implement transactional event configuration endpoint. | Required for reliable configuration creation. | Develop and test database transactions. |

## 8. Product Backlog Updates

| ID | Backlog Change | Type | Priority | GitHub Issue |
| :--- | :--- | :--- | :--- | :--- |
| PB-001 | Authentication integration and testing | Pending Work | High | #2 |
| PB-002 | Database design and implementation | Technical | High | #16 |
| PB-003 | Backend API development | Development | High | #2 |
| PB-004 | Frontend development and user interfaces | Development | High | #3 |
| PB-005 | Frontend and backend integration | Integration | High | #4 |
| PB-006 | Functional testing and bug fixing | Testing | High | #5 |
| PB-007 | Security and deployment preparation | Technical | High | #6 |
| PB-008 | Documentation and final project review | Documentation | High | #7 |

## 9. Agreements and Decisions

| ID | Agreement / Decision | Responsible | Expected Date |
| :--- | :--- | :--- | :--- |
| DEC-001 | Maintain the verified PostgreSQL relational schema while completing backend integration. | Muhindo Kotya Delphin | 2026-12-19 |
| DEC-002 | Complete authentication integration and review environment credentials before expanding security-sensitive functionality. | Muhindo Kotya Delphin | Before final presentation |
| DEC-003 | Use explicit BEGIN, COMMIT, and ROLLBACK transactions for database operations that require transactional consistency. | Muhindo Kotya Delphin | During backend development |

**General Agreements:**

- Maintain the database structure consistently with the application requirements.
- Keep sensitive credentials inside the backend environment configuration.
- Track implementation progress using GitHub Issues.
- Verify API functionality before completing frontend integration.

## 10. Release and Delivery Assessment

**Release Status:**

The initial database and backend foundation were prepared. Further API integration, frontend development, testing, and deployment activities remained part of the overall project work.

**Version:** v0.1.0-alpha

**Release Notes:**

- Configured PostgreSQL 19 for EventPlan.
- Created and verified the initial relational database structure.
- Installed backend authentication dependencies.
- Prepared the Express.js backend architecture.
- Established initial authentication and logistical calculation structures.

**Deployment Information:**

| Field | Description |
| :--- | :--- |
| Deployment Environment | Local Development – Windows |
| Deployment URL | Not recorded for this sprint |
| Release Date | Not applicable |
| Related Pull Requests | Not recorded |
| Known Issues | Authentication integration and additional API testing required. |

**Release Decisions:**

The database and backend foundation were considered initial development increments. A complete application release required additional implementation, integration, and testing.

## 11. Sprint Review Summary

**Delivered Value:**

The sprint established the database and backend foundation required for EventPlan, preparing the project for further implementation of authentication, service management, and event logistics configuration.

**Main Achievements:**

1. Configured PostgreSQL 19 and created the initial relational database structure.
2. Verified the database tables and initial data.
3. Installed bcryptjs and jsonwebtoken.
4. Prepared the Express.js backend architecture.
5. Established initial authentication and logistics calculation structures.

**Outstanding Items:**

1. Complete authentication integration and endpoint testing.
2. Review environment credentials and demonstration account security.
3. Implement service catalog and administrative functionality.
4. Implement transactional event configuration operations.

**Priority for the Next Sprint:**

Continue backend API development, complete authentication integration, and implement the service catalog and event configuration functionality.

**Product Owner Final Assessment:**

No formal written final assessment was recorded in the available project information.

## 12. Approval and Attendance Confirmation

| Participant | Role | Approval / Confirmation | Date |
| :--- | :--- | :--- | :--- |
| Cristian Camilo | Product Owner / Professor | Not recorded | Not recorded |
| Muhindo Kotya Delphin | Scrum Master / Developer | Prepared by | 2026-12-29 |

## Document Control

| Field | Description |
| :--- | :--- |
| Document Title | Sprint Review Meeting Minutes – Sprint 1 |
| Document Code | ACT-SR-001 |
| Version | 1.1 |
| Project | EventPlan |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Muhindo Kotya Delphin |
| Product Owner / Professor | Cristian Camilo |
| Project Start Date | 2026-11-16 |
| Last Updated | 2026-12-29 |

**End of Document.**