# Deployment Guide

## Local Development Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd TRACK_C_COMP_INTEL
```

2. **Install dependencies**
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. **Set up database**
```bash
cd backend
npm run db:setup
```

This runs:
- `prisma migrate dev --name init` - Creates database and runs migrations
- `npm run prisma:seed` - Seeds 40 sample entries

4. **Start development servers**

**Option 1: Start both simultaneously**
```bash
cd ..
npm run dev
```

**Option 2: Start separately**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

5. **Access the application**
- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- API Health: http://localhost:4000/health

---

## Production Deployment

### Backend Deployment

#### 1. Environment Variables

Create `.env` file in `backend/`:
```env
DATABASE_URL="postgresql://user:password@host:port/database"
PORT=4000
NODE_ENV=production
```

#### 2. Database Migration (PostgreSQL)

```bash
cd backend
# Generate Prisma client
npm run prisma:generate

# Run migrations
npx prisma migrate deploy

# Seed production data (optional)
npx prisma db seed
```

#### 3. Build Backend

```bash
cd backend
npm run build
```

This compiles TypeScript to `dist/` directory.

#### 4. Start Backend

```bash
cd backend
npm run start
```

Or use a process manager like PM2:
```bash
npm install -g pm2
pm2 start dist/index.js --name compintel-backend
pm2 save
pm2 startup
```

---

### Frontend Deployment

#### 1. Build Frontend

```bash
cd frontend
npm run build
```

This creates an optimized production build in `dist/`.

#### 2. Serve Frontend

**Option A: Vite Preview**
```bash
cd frontend
npm run start
```

**Option B: Nginx**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:4000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Option C: Netlify/Vercel**
- Connect your Git repository
- Set build command: `cd frontend && npm run build`
- Set output directory: `frontend/dist`
- Add redirect rule for SPA routing

---

## Docker Deployment

### Docker Compose (Recommended)

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: compintel
      POSTGRES_PASSWORD: compintel_pass
      POSTGRES_DB: compintel
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "4000:4000"
    environment:
      DATABASE_URL: postgresql://compintel:compintel_pass@postgres:5432/compintel
      PORT: 4000
    depends_on:
      - postgres
    command: sh -c "npx prisma migrate deploy && npm run start"

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### Backend Dockerfile

Create `backend/Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build
RUN npx prisma generate

EXPOSE 4000

CMD ["npm", "start"]
```

### Frontend Dockerfile

Create `frontend/Dockerfile`:

```dockerfile
FROM node:18-alpine as builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Build and Run

```bash
docker-compose up -d --build
```

---

## Cloud Deployment Options

### Railway

1. Connect GitHub repository
2. Add PostgreSQL service
3. Add backend service:
   - Build command: `cd backend && npm install && npm run build`
   - Start command: `cd backend && npm run start`
   - Environment variables: `DATABASE_URL` (from Railway PostgreSQL)
4. Add frontend service:
   - Build command: `cd frontend && npm install && npm run build`
   - Start command: `cd frontend && npm run start`
   - Environment variables: `VITE_API_URL` (backend URL)

### Render

1. Create PostgreSQL database
2. Create backend web service:
   - Build command: `cd backend && npm install && npm run build`
   - Start command: `cd backend && npm run start`
   - Add environment variables
3. Create frontend static site:
   - Build command: `cd frontend && npm install && npm run build`
   - Publish directory: `frontend/dist`
   - Add redirect rule for SPA

### Vercel (Frontend) + Railway (Backend)

1. Deploy backend on Railway
2. Deploy frontend on Vercel:
   - Connect repository
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Add environment variable: `VITE_API_URL`

---

## Environment Variables Reference

### Backend (.env)
```env
# Database (SQLite for dev, PostgreSQL for prod)
DATABASE_URL="file:./dev.db"
# DATABASE_URL="postgresql://user:password@host:port/database"

# Server
PORT=4000
NODE_ENV=development
```

### Frontend (.env)
```env
# API URL (only needed if backend is on different domain)
VITE_API_URL=http://localhost:4000
```

---

## Troubleshooting

### Database Connection Issues

**SQLite (Development)**
```bash
# Recreate database
cd backend
rm prisma/dev.db
npm run db:setup
```

**PostgreSQL (Production)**
```bash
# Reset database
npx prisma migrate reset

# Check connection
npx prisma db push
```

### Port Conflicts

**Change backend port**
```env
# backend/.env
PORT=4001
```

**Change frontend port**
```typescript
// frontend/vite.config.ts
server: {
  port: 5174
}
```

### Build Errors

**Clear node_modules and reinstall**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Regenerate Prisma client**
```bash
cd backend
npx prisma generate
```

### CORS Issues

**Development**: Already configured in `backend/src/index.ts`:
```typescript
app.use(cors({ origin: true }));
```

**Production**: Update to specific origin:
```typescript
app.use(cors({ origin: 'https://your-domain.com' }));
```

---

## Performance Optimization

### Backend
- Enable connection pooling for PostgreSQL
- Add Redis caching for filter options
- Implement rate limiting
- Add compression middleware

### Frontend
- Enable code splitting (lazy loading)
- Add service worker for PWA
- Implement image optimization
- Add CDN for static assets

---

## Monitoring

### Logging
```bash
# Backend logs
pm2 logs compintel-backend

# Application logs
tail -f logs/app.log
```

### Health Checks
```bash
# Backend health
curl https://your-domain.com/health

# Database connection
curl https://your-domain.com/meta/stats
```

### Error Tracking
Consider adding:
- Sentry for error tracking
- LogRocket for session replay
- New Relic for APM

---

## Backup Strategy

### Database Backup

**PostgreSQL**
```bash
pg_dump -U compintel compintel > backup.sql
```

**Restore**
```bash
psql -U compintel compintel < backup.sql
```

### Automated Backups
- Set up PostgreSQL automated backups (Railway/Render)
- Export seed data regularly
- Git version control for schema changes

---

## Security Checklist

- [ ] Change default passwords
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Add rate limiting
- [ ] Implement authentication (if needed)
- [ ] Sanitize user inputs
- [ ] Keep dependencies updated
- [ ] Add security headers (Helmet)
- [ ] Enable audit logging
- [ ] Regular security audits

---

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (Nginx/HAProxy)
- Multiple backend instances
- Shared PostgreSQL database
- Redis for session management

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Add database indexes
- Enable query caching

### Database Scaling
- Read replicas for read-heavy workloads
- Connection pooling (PgBouncer)
- Database sharding for large datasets
- Consider managed database services

---

## Cost Estimation

### Development
- Free (local machine)

### Production (Monthly Estimates)
- **Railway**: $5-20 (PostgreSQL + Backend)
- **Render**: $7-25 (PostgreSQL + Backend + Frontend)
- **Vercel**: Free-20 (Frontend)
- **DigitalOcean**: $5-10 (Droplet)
- **AWS**: $20-50 (EC2 + RDS)

---

## Support and Maintenance

### Regular Tasks
- Update dependencies monthly
- Monitor error logs
- Review database performance
- Backup database weekly
- Security patch updates

### Emergency Procedures
1. Database failure: Restore from backup
2. Backend crash: Restart with PM2
3. High traffic: Scale horizontally
4. Security breach: Rotate credentials, audit logs

---

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
- [Docker Documentation](https://docs.docker.com/)
