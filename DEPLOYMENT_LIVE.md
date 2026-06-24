# Quick Deployment Guide - Get Live URL

## Option 1: Railway (Backend) + Vercel (Frontend) - RECOMMENDED

### Step 1: Push to GitHub

```bash
cd TRACK_C_COMP_INTEL
git init
git add .
git commit -m "CompIntel with authentication"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/compintel.git
git push -u origin main
```

### Step 2: Deploy Backend to Railway

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your `compintel` repository
4. Railway will detect it's a Node.js project
5. **Important**: Add PostgreSQL database
   - Click "New" → "Database" → "PostgreSQL"
6. **Environment Variables**:
   ```
   DATABASE_URL= (Railway will auto-set this)
   JWT_SECRET=your-super-secret-jwt-key-change-this
   PORT=4000
   ```
7. Click "Deploy"
8. Wait for deployment (~2-3 minutes)
9. Railway will give you a URL like: `https://compintel-backend.up.railway.app`

### Step 3: Update Frontend API URL

1. Create `frontend/.env.production`:
   ```env
   VITE_API_URL=https://your-railway-backend-url.railway.app
   ```

2. Commit and push changes:
   ```bash
   git add frontend/.env.production
   git commit -m "Add production API URL"
   git push
   ```

### Step 4: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. **Settings**:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. **Environment Variables**:
   - `VITE_API_URL`: Your Railway backend URL
6. Click "Deploy"
7. Wait for deployment (~1-2 minutes)
8. Vercel will give you a URL like: `https://compintel.vercel.app`

### Step 5: Test Live Application

1. Open your Vercel URL
2. You should see the login page
3. Register a new account
4. Access the full application

---

## Option 2: Render (All-in-One) - SIMPLER

### Step 1: Push to GitHub (same as above)

### Step 2: Deploy Backend on Render

1. Go to [render.com](https://render.com)
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. **Settings**:
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm run start`
5. **Add PostgreSQL Database**:
   - Click "New" → "PostgreSQL"
   - Note the database connection string
6. **Environment Variables**:
   ```
   DATABASE_URL=your-postgres-connection-string
   JWT_SECRET=your-super-secret-jwt-key
   PORT=4000
   ```
7. Deploy

### Step 3: Deploy Frontend on Render

1. Create another Web Service
2. **Settings**:
   - Root Directory: `frontend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm run start` (or use Static Site option)
3. **Environment Variables**:
   ```
   VITE_API_URL=https://your-backend-url.onrender.com
   ```
4. Deploy

---

## Option 3: Netlify (Frontend) + Railway (Backend)

### Backend: Same as Option 1 (Railway)

### Frontend: Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect GitHub
4. **Build Settings**:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `dist`
5. **Environment Variables**:
   - `VITE_API_URL`: Your Railway URL
6. Deploy

---

## Important Notes

### Database Migration

When deploying to PostgreSQL, Railway/Render will run migrations automatically if you have:

```json
// backend/package.json
{
  "scripts": {
    "postinstall": "prisma generate && npx prisma migrate deploy"
  }
}
```

### Seed Data

To seed production data, add to `backend/package.json`:

```json
{
  "scripts": {
    "postinstall": "prisma generate && npx prisma migrate deploy && npm run prisma:seed"
  }
}
```

### CORS Configuration

Update `backend/src/index.ts` for production:

```typescript
app.use(cors({ 
  origin: ['https://your-frontend-url.vercel.app', 'http://localhost:5173'],
  credentials: true 
}));
```

### JWT Secret

Use a strong random secret in production:
```bash
# Generate random secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Free Tier Limits

**Railway**:
- $5 free credit/month
- After that: ~$5/month for small apps

**Render**:
- Free tier available (with limited resources)
- Web Services: Free tier spins down after inactivity

**Vercel**:
- Generous free tier for personal projects
- No credit card required

**Netlify**:
- Free tier available
- 100GB bandwidth/month

---

## Troubleshooting

### Backend won't start
- Check logs in Railway/Render dashboard
- Verify DATABASE_URL is correct
- Ensure PORT is set

### Frontend can't reach backend
- Check VITE_API_URL is correct
- Verify CORS is configured
- Check backend is running

### Database connection fails
- Verify PostgreSQL is running
- Check connection string format
- Ensure migrations ran successfully

### Build fails
- Check build logs
- Ensure all dependencies are in package.json
- Verify TypeScript compiles

---

## Current Local Setup

**Backend**: http://localhost:4000
**Frontend**: http://localhost:5173

**Test Credentials** (created during testing):
- Email: test@example.com
- Password: password123

---

## Next Steps

1. **Choose a deployment option** (Railway+Vercel recommended)
2. **Create accounts** on the platforms
3. **Push code to GitHub**
4. **Follow the deployment steps**
5. **Test the live application**
6. **Share the URL!**

---

## Need Help?

- Railway Docs: https://docs.railway.app
- Vercel Docs: https://vercel.com/docs
- Render Docs: https://render.com/docs
- Netlify Docs: https://docs.netlify.com
