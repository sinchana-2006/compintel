# GitHub Setup Instructions

## Step 1: Create GitHub Repository

1. Go to https://github.com/sinchana-2006
2. Click the "+" icon in the top right
3. Select "New repository"
4. Fill in:
   - **Repository name**: `compintel`
   - **Description**: `Level-first compensation intelligence platform`
   - **Visibility**: Public (or Private if you prefer)
   - **DO NOT** check "Initialize this repository with README" (we already have one)
5. Click "Create repository"

## Step 2: Push Code to GitHub

After creating the repository, GitHub will show you commands. Run these in your terminal:

```bash
cd "c:\Users\sinana k rao\Desktop\COMP_INTEL_BUNDLE\TRACK_C_COMP_INTEL"
git branch -M main
git remote add origin https://github.com/sinchana-2006/compintel.git
git push -u origin main
```

## Step 3: Verify

1. Go to https://github.com/sinchana-2006/compintel
2. You should see all your files
3. The README.md will be displayed on the repository page

## Step 4: Repository URL

Your repository will be available at:
```
https://github.com/sinchana-2006/compintel
```

## Troubleshooting

### If you get "remote already exists" error:
```bash
git remote set-url origin https://github.com/sinchana-2006/compintel.git
git push -u origin main
```

### If you get authentication error:
- GitHub now requires personal access tokens
- Go to GitHub Settings → Developer settings → Personal access tokens
- Generate a new token with "repo" scope
- Use the token as your password when pushing

### If you want to use SSH instead of HTTPS:
```bash
git remote set-url origin git@github.com:sinchana-2006/compintel.git
git push -u origin main
```

## Next Steps After Push

1. **Deploy to Railway** (for backend):
   - Go to railway.app
   - New Project → Deploy from GitHub
   - Select `compintel` repository
   - Root directory: `backend`

2. **Deploy to Vercel** (for frontend):
   - Go to vercel.com
   - New Project → Import from GitHub
   - Select `compintel` repository
   - Root directory: `frontend`

See `DEPLOYMENT_LIVE.md` for detailed deployment instructions.
