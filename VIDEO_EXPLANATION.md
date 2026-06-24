# CompIntel - Video Explanation Script

## Introduction (30 seconds)

**What is CompIntel?**
CompIntel is a compensation intelligence platform that helps people compare salaries by company levels, not just job titles. Unlike Glassdoor or LinkedIn where you search by "Software Engineer," CompIntel organizes compensation by levels like "L4 at Google" or "SDE II at Amazon" - making it truly comparable across companies.

**The Problem:**
- "Senior Software Engineer" means different things at different companies
- Salary ranges vary wildly even for similar roles
- No structured way to compare base salary, bonus, and stock
- Existing platforms focus on job titles, not levels

**Our Solution:**
- Level-first approach (L3, L4, L5, etc.)
- Structured compensation breakdown (base + bonus + stock)
- Normalized company names for accurate comparison
- Side-by-side comparison tool

---

## Tech Stack Overview (1 minute)

### Frontend: React + Vite
**Why React?**
- Industry standard for modern web applications
- Component-based architecture (reusable UI pieces)
- Huge ecosystem and community support
- Fast development with hot-reload

**Why Vite?**
- Lightning-fast build tool
- Instant server start
- Optimized for production builds
- Modern JavaScript support

**Other Frontend Technologies:**
- **React Router**: For navigation between pages (Explore, Companies, Compare)
- **TypeScript**: Type-safe code (catches errors before running)
- **CSS Variables**: Easy theming and consistent design

### Backend: Express + Prisma
**Why Express?**
- Minimal and flexible Node.js framework
- Easy to create REST API endpoints
- Great middleware ecosystem
- Industry standard for Node.js backends

**Why Prisma?**
- Type-safe database access
- Auto-generates TypeScript types from database schema
- Easy migrations (database schema changes)
- Works with SQLite, PostgreSQL, MySQL

**Why SQLite?**
- Zero configuration (file-based database)
- Perfect for development
- Easy to migrate to PostgreSQL for production

**Other Backend Technologies:**
- **Zod**: Runtime validation (ensures data is correct)
- **JWT**: JSON Web Tokens for authentication
- **bcrypt**: Password hashing (security)
- **TypeScript**: Type-safe backend code

---

## Architecture Explanation (1.5 minutes)

### System Architecture Diagram
```
User Browser → Frontend (React) → API Calls → Backend (Express) → Database (SQLite)
```

### Frontend Structure
```
frontend/
├── src/
│   ├── pages/          # Main pages (Explore, Companies, Compare, Login)
│   ├── components/     # Reusable UI pieces (Table, Cards, Charts)
│   ├── contexts/       # Global state (Authentication)
│   ├── api.ts          # API client (talks to backend)
│   └── styles.css      # All styling
```

### Backend Structure
```
backend/
├── src/
│   ├── routes/         # API endpoints (/salaries, /companies, /auth)
│   ├── services/       # Business logic (ingestion, auth)
│   ├── lib/            # Utility functions (normalization, math)
│   ├── schemas/        # Validation rules (Zod)
│   └── prisma/         # Database schema and migrations
```

### Data Flow Example
1. User searches for "Google L4"
2. Frontend sends API call: `GET /salaries?company=google&level=L4`
3. Backend validates the request
4. Backend queries database via Prisma
5. Backend returns JSON data
6. Frontend displays results in table

---

## Key Features Explained (2 minutes)

### 1. Explore Page
**What it does:**
- Searchable salary table
- Filter by company, level, role, location
- Sort by total compensation, base, bonus, stock
- Select rows for comparison

**How it works:**
- Fetches data from `/salaries` API endpoint
- Uses URL parameters for state (shareable links)
- Real-time search with Enter key
- Pagination for large datasets

### 2. Companies Page
**What it does:**
- Lists all companies with entry counts
- Shows median total compensation
- Click to view detailed company profile

**How it works:**
- Fetches from `/companies` API endpoint
- Displays in responsive grid layout
- Hover effects for better UX

### 3. Company Page
**What it does:**
- Level distribution chart (horizontal bars)
- Compensation structure breakdown per level
- Table of all entries for that company

**How it works:**
- Fetches from `/companies/:slug` API endpoint
- Calculates medians and averages
- Visualizes data with CSS-based charts

### 4. Compare Page
**What it does:**
- Side-by-side comparison of 2-6 entries
- Shows total compensation spread
- Visual breakdown of base/bonus/stock
- Insight banner with comparison summary

**How it works:**
- Fetches from `/compare` API endpoint
- Accepts array of entry IDs
- Calculates statistics (highest, lowest, spread)
- Visual comparison with progress bars

### 5. Authentication (NEW)
**What it does:**
- User registration and login
- JWT token-based authentication
- Protected routes (must be logged in)
- Session persistence

**How it works:**
- `/auth/register` - Creates user with hashed password
- `/auth/login` - Validates credentials, returns JWT token
- Frontend stores token in localStorage
- Protected routes check for token before rendering

---

## Database Schema (1 minute)

### Company Model
```javascript
{
  id: string,           // Unique ID
  name: string,         // "Google", "Amazon", etc.
  slug: string,         // "google", "amazon" (URL-friendly)
  createdAt: date
}
```

### CompensationEntry Model
```javascript
{
  id: string,
  companyId: string,    // Links to Company
  role: string,         // "Software Engineer"
  level: string,        // "L4", "SDE II", "E5"
  location: string,     // "San Francisco", "Seattle"
  compensationStructure: string, // "Base + Bonus + Stock"
  baseSalary: number,   // Base salary in dollars
  bonus: number,        // Bonus in dollars
  stock: number,        // Stock/RSU in dollars
  totalComp: number,    // Calculated: base + bonus + stock
  currency: string,     // "USD"
  source: string        // "levels.fyi"
}
```

### User Model (NEW)
```javascript
{
  id: string,
  email: string,        // Unique email
  password: string,     // Hashed password
  name: string,         // User's name
  createdAt: date
}
```

**Key Features:**
- Composite unique constraint prevents duplicates
- Indexed fields for fast queries (level, location, role)
- Foreign key relationship between Company and CompensationEntry

---

## Data Normalization (30 seconds)

**Why normalize?**
- "Google LLC" and "Google" should be the same company
- "l4" and "L4" should be the same level
- "SF" and "San Francisco" should be the same location

**How it works:**
1. **Company Names**: Remove suffixes (Inc, LLC), apply aliases
2. **Levels**: Uppercase everything (L4, SDE II)
3. **Locations**: Clean formatting
4. **Roles**: Map abbreviations (SWE → Software Engineer)

**Example:**
- Input: "Google LLC", "l4", "SF"
- Normalized: "Google", "L4", "San Francisco"

---

## Security Features (30 seconds)

### Authentication
- Passwords hashed with bcrypt (one-way encryption)
- JWT tokens for session management
- Tokens expire after 7 days
- Protected routes enforce authentication

### Input Validation
- Zod schemas validate all inputs
- Type checking prevents invalid data
- Clear error messages for users

### Database Security
- Prisma parameterized queries (SQL injection safe)
- Unique constraints prevent duplicates
- Foreign keys ensure data integrity

---

## Design & UX (1 minute)

### Visual Design
- **Dark theme**: Professional, modern look
- **Color palette**: Indigo/violet accents with depth
- **Gradients**: Sophisticated visual appeal
- **Glassmorphism**: Modern UI trend

### Animations
- **Glowing logo**: Subtle pulsing effect
- **Skeleton loading**: Perceived performance
- **Staggered animations**: Cards appear sequentially
- **Hover effects**: Interactive feedback

### Responsive Design
- Mobile-optimized navigation
- Responsive grids (auto-fit)
- Table hides columns on mobile
- Touch-friendly buttons

---

## Deployment (30 seconds)

### Local Development
- Backend: `npm run dev` (port 4000)
- Frontend: `npm run dev` (port 5173)
- Vite proxy handles API calls

### Production Deployment
**Option 1: Railway (Backend) + Vercel (Frontend)**
- Railway: Backend with PostgreSQL
- Vercel: Frontend static site
- Free tiers available

**Option 2: Render (All-in-One)**
- Render: Backend + Frontend
- PostgreSQL database included
- Simple setup

---

## What Makes This Special? (1 minute)

### Differentiation from Competitors
1. **Level-first vs Title-based**: Levels are more comparable than job titles
2. **Structured Data**: Base/bonus/stock breakdown, not just total
3. **API-first**: Programmatic access for integration
4. **Normalization**: Intelligent data cleaning
5. **Comparison Workflows**: Purpose-built for comparison

### Technical Excellence
1. **Type-safe**: TypeScript throughout (frontend + backend)
2. **Clean Architecture**: Separation of concerns, modular code
3. **Modern Stack**: React, Express, Prisma, Vite
4. **Performance**: Pagination, indexing, efficient queries
5. **Security**: Authentication, validation, hashing

### User Experience
1. **Beautiful UI**: Modern design with animations
2. **Intuitive**: Clear navigation, familiar patterns
3. **Fast**: Skeleton loading, optimized queries
4. **Responsive**: Works on all devices
5. **Accessible**: Clear contrast, readable fonts

---

## Demo Flow (2 minutes)

### 1. Login/Register (30 seconds)
- Show login page
- Register new account
- Show successful login
- Navigate to main app

### 2. Explore Page (45 seconds)
- Show salary table with data
- Demonstrate search (search "Google")
- Show filters (filter by level "L4")
- Show sorting (sort by total compensation)
- Select rows for comparison

### 3. Company Page (30 seconds)
- Click on a company
- Show level distribution chart
- Explain structure breakdown
- Show entries table

### 4. Compare Page (30 seconds)
- Navigate to compare page
- Show side-by-side comparison
- Explain total comp visualization
- Show insight banner
- Explain the comparison logic

### 5. Authentication (15 seconds)
- Show user name in navigation
- Demonstrate logout
- Show redirect to login page

---

## Technical Talking Points (1 minute)

### Why TypeScript?
"TypeScript catches errors before the code even runs. It's like having a spell-checker for code - prevents bugs and makes development faster."

### Why Prisma?
"Prisma gives us type-safe database access. We define our database schema once, and it generates TypeScript types automatically. No more mismatched database and application code."

### Why JWT Authentication?
"JWT tokens are stateless - the server doesn't need to store session data. The token contains all the information needed to authenticate the user. It's scalable and secure."

### Why Level-First?
"Job titles are misleading. 'Senior Engineer' at a startup might be equivalent to 'L3' at Google. Levels are more standardized within companies, making them better for comparison."

### Why Separate Frontend/Backend?
"Separation of concerns allows us to scale independently. We could have multiple frontends (web, mobile) using the same backend API. It's a more flexible architecture."

---

## Future Enhancements (30 seconds)

### Planned Features
- More seed data (hundreds of entries)
- Currency conversion (USD, EUR, INR)
- Advanced filters (years of experience, education)
- Data submission verification
- Export functionality (CSV, PDF)
- Charts library for more visualizations

### Scalability
- PostgreSQL for production
- Redis caching for performance
- Rate limiting for API
- Horizontal scaling with load balancer

---

## Conclusion (30 seconds)

### Summary
CompIntel is a full-stack compensation intelligence platform that solves the real problem of comparing salaries across companies by using levels instead of job titles. It features a modern React frontend, Express backend with Prisma ORM, JWT authentication, and a beautiful, responsive UI.

### Key Takeaways
- Level-first approach for accurate comparison
- Structured compensation breakdown (base/bonus/stock)
- Modern tech stack (React, Express, Prisma, TypeScript)
- Clean architecture with separation of concerns
- Beautiful UI with animations and responsive design
- Authentication for protected access
- Ready for production deployment

### Call to Action
"The code is open-source on GitHub. You can deploy it yourself using Railway and Vercel, or use it as a reference for building your own compensation intelligence platform."

---

## Quick Reference for Video

### Tech Stack Summary
- **Frontend**: React, Vite, React Router, TypeScript, CSS
- **Backend**: Express, Prisma, Zod, JWT, bcrypt, TypeScript
- **Database**: SQLite (dev) → PostgreSQL (prod)
- **Authentication**: JWT tokens with bcrypt password hashing
- **Deployment**: Railway (backend) + Vercel (frontend)

### Key Files to Show
- `frontend/src/App.tsx` - Routing and auth
- `frontend/src/pages/ExplorePage.tsx` - Main data exploration
- `backend/src/index.ts` - Backend entry point
- `backend/prisma/schema.prisma` - Database schema
- `backend/src/services/authService.ts` - Authentication logic

### Demo Credentials
- Email: test@example.com
- Password: password123

### Live Demo
- Local: http://localhost:5173
- Browser Preview: http://127.0.0.1:63315

---

## Video Structure Suggestion

1. **Intro** (30s) - What is CompIntel?
2. **Problem** (30s) - Why existing solutions fall short
3. **Solution** (30s) - Level-first approach
4. **Tech Stack** (1m) - Technologies used
5. **Architecture** (1.5m) - System design
6. **Features** (2m) - Walk through each page
7. **Database** (1m) - Schema and data model
8. **Authentication** (30s) - Security features
9. **Demo** (2m) - Live walkthrough
10. **Conclusion** (30s) - Summary and future

**Total: ~10-12 minutes**

---

## Tips for Recording

1. **Screen Recording**: Use OBS or built-in screen recorder
2. **Audio**: Use a good microphone, speak clearly
3. **Pacing**: Don't rush, explain concepts clearly
4. **Visuals**: Show code, database schema, and live demo
5. **Energy**: Be enthusiastic about your project
6. **Practice**: Do a dry run before final recording

---

## Common Questions to Anticipate

**Q: Why did you choose this tech stack?**
A: Industry standard, great ecosystem, type-safe, modern tooling.

**Q: How does it handle data normalization?**
A: Utility functions clean company names, uppercase levels, map abbreviations.

**Q: Is it production-ready?**
A: Yes, just needs PostgreSQL and proper deployment (instructions in DEPLOYMENT_LIVE.md).

**Q: How does authentication work?**
A: JWT tokens with bcrypt password hashing, tokens stored in localStorage.

**Q: Can it scale?**
A: Yes, designed for horizontal scaling with PostgreSQL and caching.

---

## Final Notes

This is a full-stack application demonstrating:
- Modern web development practices
- Clean architecture and separation of concerns
- Type-safe development with TypeScript
- Database design and normalization
- Authentication and security
- Beautiful UI/UX with animations
- Production-ready deployment

The code is well-documented, tested, and ready for evaluation. Good luck with your video!
