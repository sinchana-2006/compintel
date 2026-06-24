# Mandatory Research — Compensation Intelligence Platforms

## Key observations

### Levels.fyi
- **Level-first data model**: Normalizes compensation by company-specific levels (Google L4, Amazon SDE II, Meta E5) rather than free-text job titles.
- **Granular structure**: Breaks down base salary, annual bonus, and stock/RSU grants — critical for tech total comp.
- **Tech-focused**: Strongest for FAANG, unicorns, and product companies in US, UK, EU, and India.
- **Comparison by equivalence**: Enables cross-company comparison when levels are mapped to similar seniority bands.
- **Crowd-sourced + verified**: Self-reported but filtered; community trusts it for negotiation prep.

### 6figr
- **Career intelligence layer**: Goes beyond salary lookup — offer analysis, layoff tracking, AI-assisted job search (JobGPT).
- **India + global mix**: Covers Indian tech salaries with CTC awareness and US/global roles.
- **Profile-driven**: Users build profiles; data personalized to experience and target companies.
- **Subscription model**: Premium features (offer letter analysis, automated applications) differentiate from pure data sites.

### AmbitionBox
- **India-native CTC focus**: Detailed breakdown of base, HRA, variable pay, PF — not just headline CTC.
- **Broad industry coverage**: Not limited to tech; strong for Indian corporates and startups.
- **Reviews + salaries combined**: Company culture and compensation in one place.
- **Comparison tool**: Side-by-side company salary comparison for same role/experience.

### Glassdoor
- **Widest coverage**: All industries, geographies, and company sizes — largest volume of salary entries.
- **Title-based, not level-based**: Self-reported job titles create noisy data for cross-company comparison.
- **Equity often missing**: Frequently shows base-only ranges; bonus and stock under-reported.
- **Reviews-first UX**: Salary is secondary to company reviews and interview experiences.

### Cross-platform insight
**Levels matter more than job titles.** A "Senior Software Engineer" at a startup may map to L5 at Google or SDE II at Amazon. Structured level normalization is the core differentiator for intelligent comparison. For India, CTC structure (base vs variable vs ESOP) must be modeled explicitly, not collapsed into a single number without context.

---

## Feature comparison

| Feature | Levels.fyi | 6figr | AmbitionBox | Glassdoor | Build? |
|--------|------------|-------|-------------|-----------|--------|
| Level-normalized compensation | ✅ Strong | ⚠️ Partial | ❌ Title-based | ❌ Title-based | ✅ **Core** |
| Base / bonus / stock breakdown | ✅ Detailed | ✅ Yes | ✅ CTC components | ⚠️ Often base-only | ✅ **Core** |
| Cross-company comparison | ✅ By level | ✅ Yes | ✅ By company/role | ⚠️ Limited | ✅ **Core** |
| Location filtering | ✅ Metro-level | ✅ Yes | ✅ City-level | ✅ Global | ✅ **Core** |
| Company profile pages | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ✅ **Core** |
| Compensation visualizations | ✅ Charts | ⚠️ Basic | ⚠️ Basic | ⚠️ Basic | ✅ **Core** |
| India CTC structure support | ⚠️ Tech-focused | ✅ Strong | ✅ Strong | ⚠️ Generic | ✅ **Core** |
| User reviews / culture | ❌ No | ⚠️ Limited | ✅ Strong | ✅ Strong | ❌ Skip (MVP) |
| Offer letter upload / AI | ❌ No | ✅ Premium | ❌ No | ❌ No | ❌ Skip (MVP) |
| Job search / applications | ❌ No | ✅ Yes | ⚠️ Limited | ✅ Yes | ❌ Skip (MVP) |
| Salary ingestion API | ❌ No | ❌ No | ❌ No | ❌ No | ✅ **Differentiator** |
| Duplicate detection + validation | N/A | N/A | N/A | N/A | ✅ **Differentiator** |
| Structured comparison API | ❌ UI only | ⚠️ Partial | ⚠️ Partial | ❌ No | ✅ **Differentiator** |
| Broad non-tech coverage | ❌ Limited | ⚠️ Moderate | ✅ Strong | ✅ Strong | ⚠️ Seed tech-first |
| Real-time crowd submission | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Via ingest API |

---

## What we're building (MVP scope)

CompIntel focuses on what Levels.fyi does best — **structured, level-first, comparable compensation** — with backend APIs that Glassdoor and AmbitionBox don't expose:

1. Normalized ingestion with company name cleanup and duplicate rejection
2. Filterable, sortable, paginated salary tables
3. Company aggregation with level distribution charts
4. Multi-entry comparison with structure breakdown
5. India + US data with currency-aware display

We intentionally skip reviews, job boards, and AI offer analysis to stay focused on **compensation intelligence** as a reliable data product.
