# CompIntel — Compensation Intelligence Platform

Level-first compensation comparison platform (Track C MVP).

## Quick start

### 1. Backend

```bash
cd backend
npm install
npm run db:setup    # migrate + seed (~40 entries, 15 companies)
npm run dev         # http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev         # http://localhost:5173
```

The frontend proxies `/api/*` → backend, so no CORS configuration is needed in dev.

## Documentation

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — System architecture, data flow, and technical decisions
- **[RESEARCH.md](./RESEARCH.md)** — Platform analysis (Levels.fyi, 6figr, AmbitionBox, Glassdoor)
- **[REQUIREMENTS_CHECKLIST.md](./REQUIREMENTS_CHECKLIST.md)** — Requirements compliance verification
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** — Deployment instructions for various platforms
- **[DEPLOYMENT_LIVE.md](./DEPLOYMENT_LIVE.md)** — Quick guide to get a live URL
- **[SUBMISSION.md](./SUBMISSION.md)** — Submission guide and demo preparation
- **[TESTING_SUMMARY.md](./TESTING_SUMMARY.md)** — Testing results and verification
- **[TODO.md](./TODO.md)** — Development progress and completion status

## Architecture

```
frontend/          React + Vite + React Router
  src/pages/       Explore, Companies, Compare
  src/components/  SalaryTable, CompBreakdownBar, Skeleton
  src/api.ts       Typed API client
  src/styles.css   Modern dark theme with animations

backend/           Express + Prisma + Zod
  src/routes/      salaries, companies, compare, ingest, meta
  src/services/    ingestion with dedupe + normalization
  src/lib/         company normalization, total comp math
  src/schemas/     Zod validation schemas
  prisma/          SQLite schema + seed data
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/meta/filters` | Filter options (levels, locations, companies…) |
| GET | `/meta/stats` | Platform-wide stats |
| GET | `/salaries` | Search, filter, sort, paginate |
| GET | `/salaries/:id` | Single entry |
| GET | `/companies` | Company list with medians |
| GET | `/companies/:slug` | Company profile + level stats |
| POST | `/compare` | Compare 2–6 entries |
| POST | `/ingest` | Ingest single entry (validated) |
| POST | `/ingest/batch` | Batch ingest up to 200 |

## Core flows

1. **Explore** — Filter by level, company, location; sort by total comp; select rows to compare
2. **Company page** — Level distribution chart + structure breakdown per level
3. **Compare** — Side-by-side cards with total comp spread and base/bonus/stock bars

## Data model

- **Company** — normalized name + slug (aliases like "Google LLC" → "Google")
- **CompensationEntry** — role, **level**, location, structure, base/bonus/stock, derived totalComp
- Duplicate entries rejected via composite unique constraint

## Key Features

- **Authentication**: User registration and login with JWT tokens
- **Protected routes**: All main pages require authentication
- **Level-first approach**: Compensation organized by company levels (L4, SDE II, E5) rather than job titles
- **Structured breakdown**: Base salary, bonus, and stock/RSU components
- **Intelligent normalization**: Company name cleanup, duplicate detection, default values
- **Comparison workflows**: Side-by-side comparison with visualizations
- **Modern UI**: Dark theme, smooth animations, responsive design, skeleton loading states

## Tech Stack

**Frontend**
- React 18 with TypeScript
- Vite for build tooling
- React Router for navigation
- Custom CSS with CSS variables

**Backend**
- Express.js with TypeScript
- Prisma ORM with SQLite (PostgreSQL-ready)
- Zod for runtime validation
- JWT authentication with bcrypt
- Modular route architecture

## Development

### Running both services simultaneously
```bash
npm run dev
```

### Building for production
```bash
# Backend
cd backend
npm run build
npm run start

# Frontend
cd frontend
npm run build
npm run start
```

### Database operations
```bash
cd backend
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Run migrations
npm run prisma:seed       # Seed sample data
npm run db:setup          # Migrate + seed in one command
```

## Research

See [RESEARCH.md](./RESEARCH.md) for platform analysis (Levels.fyi, 6figr, AmbitionBox, Glassdoor).

## License

MIT
