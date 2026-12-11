# WasteMatch

Give surplus a second life.

## 1. Problem

Useful materials — cardboard, wood offcuts, paint, tiles, furniture, stationery,
construction leftovers — are routinely thrown away simply because the person
holding them doesn't know who else could use them. Meanwhile someone nearby
often needs exactly that material for a small project.

## 2. Solution

WasteMatch is a focused surplus-material marketplace. Anyone can donate an
item or lend it for an hourly, daily, or weekly rate, and anyone can post what
they are looking for. Borrow requests include a duration, an estimated total,
and a return-by time; the lender confirms the item is back before it becomes
available again. A backend **Smart Match** algorithm scores available listings
against posted requirements — by material type, quantity, condition, and
location — so the most relevant matches surface automatically.

WasteMatch is not a general classifieds clone: everything is built around
**surplus reuse, requirements, and matching**.

## 3. Features

- Email/password authentication with JWT, protected routes, ownership checks
- Post, edit, delete surplus material listings with photos
- Explore page with search + category/location/condition/offer filters
- Post a requirement ("Find What I Need") and get scored Smart Match results
- Donate or borrow workflows with quantity, duration, due dates, and return confirmation
- Notifications for new requests, acceptances, declines, completions, matches
- Save items for later
- Dashboard with stats, listings, incoming/outgoing requests, saved items
- Profile page with reuse history
- Rule-based "Possible Uses" suggestions per material category
- Fully responsive UI

## 4. Architecture

```
React (TypeScript, Vite, Tailwind)
        │  REST (JSON) + JWT bearer auth
        ▼
Spring Boot (Java 17)
  Controller → Service → Repository
        │
        ▼
PostgreSQL
```

## 5. Technology Stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS, react-router-dom, axios
**Backend:** Java 17, Spring Boot 3, Spring Web, Spring Data JPA (Hibernate),
Spring Security, Bean Validation, JWT (jjwt), Maven
**Database:** PostgreSQL

## 6. Database

Entities: `User`, `Material`, `Requirement`, `Match`, `Request`,
`Notification`, `ReuseRecord`, `SavedMaterial`. Relationships are enforced
with foreign keys; `spring.jpa.hibernate.ddl-auto=update` creates/updates the
schema automatically on startup against the configured PostgreSQL database.

## 7. Smart Matching Algorithm

Implemented in `MatchScoreCalculator` + `MatchingService` (Java, no external
AI calls). Weighted scoring:

| Component               | Weight |
|--------------------------|--------|
| Material compatibility   | 40%    |
| Quantity compatibility   | 25%    |
| Condition compatibility  | 20%    |
| Location compatibility   | 15%    |

- **Material**: exact category match = full score; a small set of
  related categories (e.g. Wood ↔ Furniture) scores partially; unrelated = 0
  and caps the overall score at 49%.
- **Quantity**: available ≥ requested = full score; otherwise a proportional
  partial score.
- **Condition**: available condition at or above the requirement's minimum =
  full score; below it, score decreases with the gap.
- **Location**: same locality = full score; same zone (nearby localities) =
  partial; distant = low score. Exact addresses are never used or exposed —
  only general localities (e.g. Pallavaram, Porur, Tambaram).

Matches are recalculated and persisted whenever a requirement is created, and
can be recalculated on demand via `POST /api/matches/recalculate`.

## 8. API Documentation

```
POST   /api/auth/register
POST   /api/auth/login

GET    /api/materials                 (filters: category, location, condition, free, search)
POST   /api/materials                 (auth required)
GET    /api/materials/{id}
PUT    /api/materials/{id}            (owner only)
DELETE /api/materials/{id}            (owner only)
GET    /api/materials/mine            (auth required)
POST   /api/materials/{id}/save       (auth required)
DELETE /api/materials/{id}/save       (auth required)
GET    /api/materials/saved           (auth required)

POST   /api/uploads/image             (auth required — local image storage)

GET    /api/requirements
GET    /api/requirements/mine         (auth required)
GET    /api/requirements/{id}
POST   /api/requirements              (auth required)

GET    /api/matches/recommended?requirementId=
POST   /api/matches/recalculate?requirementId=

POST   /api/requests                  (auth required)
PUT    /api/requests/{id}/accept      (owner only)
PUT    /api/requests/{id}/decline     (owner only)
PUT    /api/requests/{id}/complete    (owner only)
GET    /api/requests/mine             (auth required)
GET    /api/requests/incoming         (auth required)

GET    /api/notifications             (auth required)
GET    /api/notifications/unread-count(auth required)
PUT    /api/notifications/{id}/read   (auth required)

GET    /api/profile                   (auth required)
GET    /api/profile/dashboard-stats   (auth required)
```

All endpoints return JSON. Errors follow a consistent shape:
`{ timestamp, status, error, message, path }`.

## 9. Project Structure

```
wastematch/
├── backend/   Spring Boot app (config, controller, dto, entity, repository, service, security, exception, util)
├── frontend/  React + TypeScript app (components, pages, services, hooks, types, utils)
├── README.md
├── .gitignore
└── .env.example
```

## 10. Setup

### Prerequisites
- Java 17+
- Maven 3.9+
- Node.js 18+
- PostgreSQL 14+

### 11. PostgreSQL Configuration

```sql
CREATE DATABASE wastematch;
CREATE USER wastematch_user WITH PASSWORD 'wastematch_pass';
GRANT ALL PRIVILEGES ON DATABASE wastematch TO wastematch_user;
```

### 12. Environment Variables

Copy `.env.example` to `.env` in each part (or export the variables directly)
and adjust as needed. Never commit real secrets.

### 13. Running the Backend

For a quick local run without installing PostgreSQL, use the persistent H2
development profile. It stores data in `backend/wastematch-local.mv.db` and is
not intended for production:

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

To use PostgreSQL, configure the database variables above and run the default
profile:

```bash
cd backend
mvn spring-boot:run

# run with fictional demo data seeded (recommended for first run)
mvn spring-boot:run -Dspring-boot.run.profiles=demo
```

The API starts on `http://localhost:8080`.

The local profile supports registration, listing creation, image uploads, and
request workflows without a separate database service. Its user data persists
between restarts; uploaded images remain in `backend/uploads/`.

### 14. Running the Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The app starts on `http://localhost:5173`.

### 15. Deploying with Docker Compose

Docker Compose runs the frontend, API, and PostgreSQL together. The database
and uploaded images use named volumes so they survive container restarts.

1. Install Docker Desktop (or Docker Engine with the Compose plugin).
2. From the repository root, copy `.env.deploy.example` to `.env`.
3. Replace `DB_PASSWORD` and `JWT_SECRET` with unique random values. The JWT
   secret must be at least 32 bytes; never use the example values in production.
4. Start the app:

   ```bash
   docker compose up --build -d
   ```

5. Open `http://localhost:3000`. To use another port or public hostname, set
   `APP_PORT` and `PUBLIC_ORIGIN` in `.env` to match.

The browser reaches the API and uploaded images through the frontend's
same-origin reverse proxy. For an internet-facing deployment, put the app
behind HTTPS, set `PUBLIC_ORIGIN` to its HTTPS origin without a trailing slash,
protect the `.env` file, and arrange backups for the `postgres-data` and
`uploaded-images` volumes. Do not expose the database port publicly.

To stop the containers without deleting data, run `docker compose down`.
Do not use `docker compose down -v` unless you intend to permanently delete
the database and uploaded images.

### 16. Demo Credentials

When run with the `demo` profile, these fictional accounts are seeded
(password for all: `password123`):

| Email                        | Role                  | Location   |
|-------------------------------|------------------------|------------|
| priya@example.com             | Individual             | Pallavaram |
| karthik@example.com           | Business               | Porur      |
| greencircle@example.com       | NGO / Community Group  | Tambaram   |

### 17. Demo Workflow

1. Register or log in.
2. Post a surplus item (`/post`) — it's saved to PostgreSQL immediately.
3. Post a requirement (`/requirements`) — Smart Match calculates scored
   results against all available listings in real time.
4. Request an item from its details page.
5. The owner sees the request on their Dashboard and can Accept/Decline.
6. On completion, quantity is deducted (partial fulfilment supported); a
   `ReuseRecord` is created and stats update everywhere.

## 18. Future Scope

- Real-time notifications (WebSocket) instead of polling
- In-app messaging between requester and owner
- Map-based browsing within a locality
- Admin moderation tools for listings
