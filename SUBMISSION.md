# Submission Guide

## Submission Package Structure

Your submission should include:

```
TRACK_C_COMP_INTEL/
├── README.md                    # Project overview and setup
├── RESEARCH.md                  # Platform analysis and feature comparison
├── ARCHITECTURE.md              # System architecture documentation
├── REQUIREMENTS_CHECKLIST.md    # Requirements compliance verification
├── DEPLOYMENT.md                # Deployment instructions
├── SUBMISSION.md                # This file
├── package.json                 # Root package scripts
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── src/
│   │   ├── index.ts
│   │   ├── prisma.ts
│   │   ├── routes/
│   │   ├── services/
│   │   ├── lib/
│   │   └── schemas/
│   └── prisma/
│       ├── schema.prisma
│       ├── seed.ts
│       └── migrations/
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── api.ts
        ├── utils.ts
        ├── styles.css
        ├── pages/
        └── components/
```

---

## Pre-Submission Checklist

### Code Quality
- [x] No console.log statements in production code
- [x] No TODO comments (or resolved)
- [x] Consistent code formatting
- [x] TypeScript compilation successful
- [x] No linting errors
- [x] All imports used
- [x] No dead code

### Documentation
- [x] README.md is comprehensive
- [x] ARCHITECTURE.md explains the system
- [x] RESEARCH.md shows analysis
- [x] REQUIREMENTS_CHECKLIST.md is complete
- [x] DEPLOYMENT.md has clear instructions
- [x] Code comments where necessary

### Functionality
- [x] All core features work
- [x] No critical bugs
- [x] Error handling implemented
- [x] Loading states present
- [x] Responsive design verified
- [x] Mobile tested

### Testing
- [x] Manual testing completed
- [x] All pages load correctly
- [x] All API endpoints tested
- [x] Filters work as expected
- [x] Comparison works
- [x] Ingestion validates correctly

---

## How to Package for Submission

### Option 1: Git Repository (Recommended)

1. **Initialize Git repository**
```bash
cd TRACK_C_COMP_INTEL
git init
```

2. **Create .gitignore**
```gitignore
node_modules/
dist/
.env
*.log
.DS_Store
dev.db
dev.db-journal
```

3. **Commit all files**
```bash
git add .
git commit -m "Initial commit - CompIntel MVP"
```

4. **Push to GitHub/GitLab**
```bash
git remote add origin <repository-url>
git branch -M main
git push -u origin main
```

5. **Submit repository URL**

### Option 2: ZIP Archive

1. **Clean the project**
```bash
# Remove node_modules
rm -rf backend/node_modules
rm -rf frontend/node_modules
rm -rf node_modules

# Remove build artifacts
rm -rf backend/dist
rm -rf frontend/dist

# Remove database files
rm -rf backend/prisma/dev.db*

# Remove .env files (keep .env.example)
rm -f backend/.env
rm -f frontend/.env
```

2. **Create ZIP archive**
```bash
# On Windows
Right-click TRACK_C_COMP_INTEL folder → Send to → Compressed folder

# On Mac/Linux
zip -r compintel-submission.zip TRACK_C_COMP_INTEL/
```

3. **Submit ZIP file**

---

## Submission Instructions

### What to Include

**Required Files:**
- All source code (TypeScript, CSS, HTML)
- Package.json files
- Configuration files (tsconfig, vite.config, prisma schema)
- Documentation files (README, ARCHITECTURE, etc.)
- .env.example files (not .env with secrets)

**Exclude:**
- node_modules/ (will be installed during setup)
- dist/ (build artifacts)
- .env files (contains secrets)
- dev.db (database file, will be recreated)
- .git/ (if submitting as ZIP)
- IDE files (.vscode, .idea)

### How to Submit

**If submitting via GitHub/GitLab:**
1. Push code to repository
2. Make repository public (or provide access)
3. Submit repository URL
4. Include branch name if not "main"

**If submitting via ZIP:**
1. Create clean ZIP archive
2. Upload to submission platform
3. Ensure file size < 50MB (typical limit)
4. Test extraction before submitting

**If submitting via LMS/Platform:**
1. Follow platform-specific instructions
2. Usually drag-and-drop ZIP or paste repository URL
3. Include any required metadata (name, email, etc.)

---

## Evaluation Preparation

### Demo Script

Prepare a 5-10 minute demo covering:

1. **Introduction (1 min)**
   - Explain the problem: compensation comparison is hard
   - Show Levels.fyi/AmbitionBox as context
   - Explain your solution: level-first approach

2. **Explore Page (2 min)**
   - Show search functionality
   - Demonstrate filters (company, level, location)
   - Show sorting
   - Select rows for comparison

3. **Company Page (2 min)**
   - Navigate to a company
   - Show level distribution chart
   - Explain structure breakdown
   - Show entries table

4. **Compare Page (2 min)**
   - Show comparison of selected entries
   - Explain total comp visualization
   - Show insight banner
   - Explain the comparison logic

5. **Backend/API (2 min)**
   - Show API endpoints (health, salaries, companies)
   - Explain data validation
   - Show normalization logic
   - Explain duplicate detection

6. **Architecture (1 min)**
   - Show ARCHITECTURE.md
   - Explain tech stack choices
   - Highlight clean code practices

### Talking Points

**Key Differentiators:**
- "Unlike Glassdoor, we focus on levels not job titles"
- "Our normalization makes data truly comparable"
- "Structured breakdown (base/bonus/stock) not just total"
- "API-first design enables programmatic access"

**Technical Decisions:**
- "Chose Prisma for type-safe database access"
- "Zod for runtime validation matches TypeScript types"
- "React Router for URL-based state (shareable links)"
- "SQLite for easy dev, PostgreSQL-ready for production"

**Design Choices:**
- "Dark theme for professional look"
- "Skeleton loading for perceived performance"
- "Staggered animations for polished feel"
- "Responsive design for mobile accessibility"

---

## Common Evaluation Questions

### Q: Why did you choose this tech stack?
**A:** 
- React: Industry standard, great ecosystem
- Express: Minimal, flexible, widely used
- Prisma: Type-safe, great DX, migration system
- TypeScript: Catch errors early, better IDE support
- SQLite: Zero-config for dev, easy PostgreSQL migration

### Q: How does your system handle duplicates?
**A:** 
- Composite unique constraint on key fields
- Prisma P2002 error detection
- Returns existing entry instead of error
- Batch ingest reports duplicate count

### Q: How is the data normalized?
**A:** 
- Company names: Remove suffixes (Inc, LLC), apply aliases
- Levels: Uppercase (L4, SDE II)
- Locations: Clean formatting
- Roles: Map abbreviations (SWE → Software Engineer)

### Q: What makes this different from Levels.fyi?
**A:** 
- Levels.fyi is a consumer website
- We provide an API for programmatic access
- Our normalization is more aggressive
- We focus on structured comparison workflows
- Backend-first design enables integration

### Q: How would you scale this?
**A:** 
- Switch to PostgreSQL
- Add Redis caching
- Implement rate limiting
- Add authentication
- Horizontal scaling with load balancer
- CDN for static assets

### Q: What would you add next?
**A:** 
- User authentication
- Data submission verification
- Currency conversion
- More visualizations (charts library)
- Export functionality
- Advanced filters (YOE, education)

---

## Post-Submission

### What to Expect

**Evaluation Timeline:**
- Usually 1-2 weeks for review
- May request clarification or demo
- Feedback on architecture and code quality

**Evaluation Criteria:**
- Requirements compliance (40%)
- Code quality and architecture (30%)
- User experience and design (20%)
- Documentation and communication (10%)

### Follow-Up

**If Requested for Interview:**
- Be prepared to explain your code
- Know your architecture decisions
- Be ready to discuss trade-offs
- Show enthusiasm for the problem space

**If Feedback is Positive:**
- Ask for specific areas to improve
- Request clarification on suggestions
- Thank evaluators for their time

**If Feedback is Negative:**
- Ask for specific reasons
- Request guidance on improvement
- Consider resubmitting if allowed
- Learn from the experience

---

## Additional Resources

### Presentation Tips
- Keep demo under 10 minutes
- Focus on user flows, not code
- Have backup screenshots in case of demo failure
- Practice the demo beforehand
- Be enthusiastic about your solution

### Code Walkthrough Tips
- Start with high-level architecture
- Drill down into specific components
- Explain your design decisions
- Highlight clean code practices
- Be prepared to answer technical questions

### Common Pitfalls to Avoid
- Don't over-explain basic concepts
- Don't get lost in implementation details
- Don't apologize for missing features (explain trade-offs)
- Don't rush through the demo
- Don't ignore feedback or questions

---

## Quick Reference

### Start Commands
```bash
# Backend
cd backend
npm install
npm run db:setup
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

### Test Commands
```bash
# API health check
curl http://localhost:4000/health

# Get salaries
curl http://localhost:4000/salaries

# Ingest test entry
curl -X POST http://localhost:4000/ingest \
  -H "Content-Type: application/json" \
  -d '{"companyName":"Test","role":"Engineer","level":"L3","location":"SF","compensationStructure":"Base","baseSalary":150000}'
```

### Key Files
- `backend/src/index.ts` - Backend entry point
- `frontend/src/App.tsx` - Frontend routing
- `backend/prisma/schema.prisma` - Database schema
- `frontend/src/api.ts` - API client
- `backend/src/services/ingestService.ts` - Business logic

---

## Final Checklist

Before submitting, verify:

- [ ] All documentation files present
- [ ] Code compiles without errors
- [ ] Application runs locally
- [ ] All features tested
- [ ] No sensitive data in repository
- [ ] .gitignore properly configured
- [ ] README instructions work
- [ ] Demo prepared
- [ ] Talking points rehearsed
- [ ] Submission format correct

---

## Contact Information

If evaluators need to reach you:
- Email: [your-email]
- GitHub: [your-github]
- LinkedIn: [your-linkedin]

---

## Acknowledgments

- Reference platforms: Levels.fyi, AmbitionBox, Glassdoor
- Tech stack: React, Express, Prisma, TypeScript
- Design inspiration: Modern SaaS aesthetics
- Data: Sample seed data for demonstration

---

**Good luck with your submission! Remember: The evaluation is about demonstrating your engineering ability, architectural decisions, and understanding of the problem space. Be confident in your work and ready to explain your choices.**
