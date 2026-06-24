# CompIntel Architecture Guide

## System Overview

CompIntel is a full-stack compensation intelligence platform with a React frontend and Express/Prisma backend. The system focuses on level-based compensation comparison rather than job titles.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ ExplorePage  │  │ CompaniesPage│  │ ComparePage  │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│                    ┌───────▼────────┐                        │
│                    │   api.ts       │                        │
│                    │ (API Client)   │                        │
│                    └───────┬────────┘                        │
│                            │                                 │
└────────────────────────────┼─────────────────────────────────┘
                             │ HTTP/JSON
                             │
                    ┌────────▼────────┐
                    │  Vite Proxy     │
                    │  :5173 → :4000  │
                    └────────┬────────┘
                             │
┌────────────────────────────┼─────────────────────────────────┐
│                         Backend (Express)                     │
│                    ┌───────▼────────┐                        │
│                    │   index.ts     │                        │
│                    │  (App Entry)   │                        │
│                    └───────┬────────┘                        │
│                            │                                 │
│         ┌──────────────────┼──────────────────┐              │
│         │                  │                  │              │
│  ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐       │
│  │ salaries.ts │   │ companies.ts│   │ compare.ts  │       │
│  │ ingest.ts   │   │ meta.ts     │   │ health.ts   │       │
│  └──────┬──────┘   └──────┬──────┘   └──────┬──────┘       │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│                    ┌───────▼────────┐                        │
│                    │  ingestService│                        │
│                    │  + normalize   │                        │
│                    └───────┬────────┘                        │
│                            │                                 │
│                    ┌───────▼────────┐                        │
│                    │    Prisma      │                        │
│                    │    Client      │                        │
│                    └───────┬────────┘                        │
│                            │                                 │
└────────────────────────────┼─────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │   SQLite DB     │
                    │  (dev.db)       │
                    └─────────────────┘
```

---

## Frontend Architecture

### Directory Structure
```
frontend/
├── src/
│   ├── pages/           # Route components
│   │   ├── ExplorePage.tsx
│   │   ├── CompaniesPage.tsx
│   │   ├── CompanyPage.tsx
│   │   └── ComparePage.tsx
│   ├── components/      # Reusable UI components
│   │   ├── Layout.tsx
│   │   ├── SalaryTable.tsx
│   │   ├── CompBreakdownBar.tsx
│   │   └── Skeleton.tsx
│   ├── api.ts          # Typed API client
│   ├── utils.ts        # Utility functions
│   ├── styles.css      # Global styles
│   ├── App.tsx         # Root component + routing
│   └── main.tsx        # Entry point
├── index.html
├── vite.config.ts      # Vite config + proxy
└── package.json
```

### Key Components

**Layout.tsx**
- Provides navigation and routing structure
- Contains brand logo and navigation links
- Wraps all pages with consistent layout

**api.ts**
- Centralized API client with TypeScript types
- Functions: `fetchSalaries`, `fetchCompanies`, `fetchCompany`, `compareEntries`, `fetchStats`, `fetchFilters`
- Handles error responses consistently
- Type definitions match backend response schemas

**ExplorePage.tsx**
- Main data exploration interface
- Features: search, filtering (company/level/role/location), sorting, pagination
- Row selection for comparison (max 6)
- URL-based state management via `useSearchParams`

**CompaniesPage.tsx**
- Lists all companies with entry counts and median totals
- Grid layout with hover effects
- Links to individual company pages

**CompanyPage.tsx**
- Detailed company profile
- Level distribution chart (horizontal bars)
- Compensation structure breakdown per level
- Table of all company entries

**ComparePage.tsx**
- Side-by-side comparison of 2-6 entries
- Quick pick buttons for common selections
- Visual comparison with total comp bars
- Insight banner with comparison summary

### Data Flow

1. **User Action** → Component State Update
2. **State Change** → API Call (via `api.ts`)
3. **API Response** → Component Re-render
4. **URL Params** → Initial State (for shareable links)

Example: ExplorePage filter flow
```
User selects "Google" dropdown
  ↓
updateParam('company', 'google')
  ↓
setSearchParams updates URL
  ↓
useEffect detects change
  ↓
fetchSalaries({ company: 'google' })
  ↓
setRows(resp.data)
  ↓
SalaryTable re-renders with filtered data
```

---

## Backend Architecture

### Directory Structure
```
backend/
├── src/
│   ├── index.ts         # Express app entry point
│   ├── prisma.ts        # Prisma client singleton
│   ├── routes/          # API route handlers
│   │   ├── salaries.ts
│   │   ├── companies.ts
│   │   ├── compare.ts
│   │   ├── ingest.ts
│   │   ├── meta.ts
│   │   └── health.ts
│   ├── services/        # Business logic
│   │   └── ingestService.ts
│   ├── lib/             # Utility functions
│   │   ├── compensation.ts
│   │   └── normalize.ts
│   └── schemas/         # Zod validation schemas
│       └── compensation.ts
├── prisma/
│   ├── schema.prisma    # Database schema
│   ├── seed.ts          # Seed data
│   └── migrations/     # DB migrations
└── package.json
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/meta/filters` | Available filter options |
| GET | `/meta/stats` | Platform-wide statistics |
| GET | `/salaries` | Search/filter/sort salaries |
| GET | `/salaries/:id` | Single salary entry |
| GET | `/companies` | List all companies |
| GET | `/companies/:slug` | Company details + level stats |
| POST | `/compare` | Compare 2-6 entries |
| POST | `/ingest` | Ingest single entry |
| POST | `/ingest/batch` | Batch ingest up to 200 |

### Key Services

**ingestService.ts**
- Handles compensation data ingestion
- Normalizes company names (removes suffixes, applies aliases)
- Calculates total compensation (base + bonus + stock)
- Defaults missing bonus/stock to 0
- Detects duplicates via Prisma unique constraint
- Returns status: `created` or `duplicate`

**normalize.ts**
- `normalizeCompanyName()`: Removes "Inc", "LLC", etc., applies aliases
- `companySlug()`: URL-friendly company name
- `normalizeLevel()`: Uppercases level (e.g., "l4" → "L4")
- `normalizeLocation()`: Cleans location formatting
- `normalizeRole()`: Maps common abbreviations (e.g., "SWE" → "Software Engineer")

**compensation.ts**
- `calculateTotalComp()`: base + bonus + stock
- `defaultCompFields()`: Sets missing bonus/stock to 0
- `compBreakdown()`: Calculates percentage breakdown
- `median()`: Statistical median calculation
- `percentile()`: Statistical percentile calculation

### Database Schema

```prisma
model Company {
  id        String   @id @default(cuid())
  name      String   @unique
  slug      String   @unique
  createdAt DateTime @default(now())
  compensationEntries CompensationEntry[]
}

model CompensationEntry {
  id                    String   @id @default(cuid())
  companyId             String
  company               Company  @relation(...)
  
  role                  String
  level                 String
  location              String
  compensationStructure String
  
  baseSalary            Int
  bonus                 Int      @default(0)
  stock                 Int      @default(0)
  totalComp             Int      // Calculated
  currency              String   @default("USD")
  source                String   @default("levels.fyi")
  createdAt             DateTime @default(now())
  
  @@unique([companyId, role, level, location, compensationStructure, baseSalary, bonus, stock])
  @@index([level])
  @@index([location])
  @@index([role])
  @@index([totalComp])
}
```

### Request Flow

Example: GET /salaries?company=google&level=L4
```
1. Request arrives at salariesRouter.get('/')
2. SalaryQuerySchema validates query params
3. Build Prisma where clause:
   - company.slug = 'google'
   - level = 'L4'
4. Execute parallel queries:
   - count total matching entries
   - fetch paginated entries with company relation
   - fetch all totalComp values for stats
5. Calculate median, p25, p75 from totals
6. Format rows with compBreakdown percentages
7. Return JSON response
```

---

## Data Validation

### Backend (Zod Schemas)

**CompensationIngestSchema**
```typescript
{
  companyName: string (min 1, max 200)
  role: string (min 1, max 200)
  level: string (min 1, max 50)
  location: string (min 1, max 200)
  compensationStructure: string (min 1, max 100)
  baseSalary: number (positive integer)
  bonus?: number (non-negative integer, default 0)
  stock?: number (non-negative integer, default 0)
  currency?: string (default "USD")
  source?: string (default "levels.fyi")
}
```

**SalaryQuerySchema**
```typescript
{
  q?: string (search term)
  company?: string (slug)
  role?: string
  level?: string
  location?: string
  structure?: string
  minTotal?: number
  maxTotal?: number
  sortBy?: 'totalComp' | 'baseSalary' | ...
  sortDir?: 'asc' | 'desc'
  page?: number (default 1)
  pageSize?: number (1-100, default 25)
}
```

**CompareSchema**
```typescript
{
  entryIds: string[] (min 2, max 6)
}
```

---

## Key Design Decisions

### Why SQLite for Development?
- Zero configuration, file-based
- Sufficient for MVP (40 entries)
- Easy to migrate to PostgreSQL later

### Why Prisma?
- Type-safe database access
- Auto-generated TypeScript types
- Migration system built-in
- Excellent DX

### Why Zod for Validation?
- Runtime type validation
- TypeScript inference
- Clear error messages
- Schema-first approach

### Why React Router?
- Declarative routing
- URL-based state (shareable links)
- Built-in hooks (useSearchParams, useParams)

### Why Level-Based Instead of Title-Based?
- "Senior Software Engineer" varies wildly between companies
- Levels (L4, SDE II, E5) are more comparable
- Core differentiator from Glassdoor/AmbitionBox

---

## Performance Considerations

### Database Indexing
- Indexed on: level, location, role, totalComp
- Speeds up common filter queries
- Composite unique constraint prevents duplicates

### Pagination
- Default page size: 25
- Max page size: 100
- Prevents loading large datasets at once

### Frontend Optimizations
- Skeleton loading states
- Staggered animations (feels faster)
- URL-based state (back button works)
- Vite HMR for fast development

---

## Security Considerations

### CORS
- Configured for development (origin: true)
- Production should restrict origins

### Input Validation
- All inputs validated via Zod schemas
- Prisma parameterized queries (SQL injection safe)
- Rate limiting not implemented (MVP scope)

### Sensitive Data
- No authentication (MVP)
- No PII stored
- Source tracking for data provenance

---

## Deployment Readiness

### Environment Variables
```env
DATABASE_URL="file:./dev.db"
PORT=4000
```

### Build Commands
```bash
# Backend
cd backend
npm run build        # TypeScript compilation
npm run start        # Production server

# Frontend
cd frontend
npm run build        # Vite production build
npm run start        # Preview production build
```

### Production Considerations
- Switch SQLite → PostgreSQL
- Add authentication/authorization
- Implement rate limiting
- Add logging/monitoring
- Set up CI/CD pipeline
- Configure proper CORS origins
- Add HTTPS/SSL certificates

---

## Testing Strategy

### Manual Testing Checklist
- [ ] All pages load without errors
- [ ] Filters work correctly (company, level, role, location)
- [ ] Sorting works on all columns
- [ ] Pagination functions
- [ ] Row selection for comparison
- [ ] Comparison page calculates correctly
- [ ] Company pages display level stats
- [ ] Ingestion rejects invalid data
- [ ] Ingestion detects duplicates
- [ ] Mobile responsive layout

### API Testing
```bash
# Health check
curl http://localhost:4000/health

# Get salaries
curl http://localhost:4000/salaries

# Ingest entry
curl -X POST http://localhost:4000/ingest \
  -H "Content-Type: application/json" \
  -d '{"companyName":"Test","role":"Engineer","level":"L3","location":"SF","compensationStructure":"Base + Bonus","baseSalary":150000}'
```

---

## Troubleshooting

### Common Issues

**Frontend can't reach backend**
- Check if backend is running on port 4000
- Verify Vite proxy configuration in vite.config.ts
- Check CORS settings

**Database errors**
- Run `npm run db:setup` to recreate database
- Check DATABASE_URL in .env file
- Verify Prisma client is generated: `npm run prisma:generate`

**Type errors**
- Run `npm run build` in backend to check TypeScript
- Run `npm run build` in frontend to check TypeScript
- Regenerate Prisma client if schema changed

**Port conflicts**
- Kill process using port 4000 or 5173
- Change PORT in .env or Vite port in vite.config.ts
