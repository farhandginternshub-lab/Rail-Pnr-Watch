# ── DEPLOY TO RAILWAY.APP — STEP BY STEP ─────────────────────────────────────
#
# This guide walks you through deploying RailAI Tracker to Railway.app
# with PostgreSQL + Redis as managed plugins.
#
# Time needed: ~20 minutes
# Cost: Free tier ($5 credit/month covers dev, ~$10–20/month production)
# ─────────────────────────────────────────────────────────────────────────────

# ════════════════════════════════════════════════════════════════════════════
# STEP 1 — PUSH CODE TO GITHUB
# ════════════════════════════════════════════════════════════════════════════

Go to https://github.com and create a new PRIVATE repository named: railai-tracker

Then run these commands in a terminal (Git Bash / PowerShell) from the
railai-tracker/ folder:

  git init
  git add .
  git commit -m "Initial production build"
  git branch -M main
  git remote add origin https://github.com/YOUR_USERNAME/railai-tracker.git
  git push -u origin main

Replace YOUR_USERNAME with your GitHub username.


# ════════════════════════════════════════════════════════════════════════════
# STEP 2 — CREATE RAILWAY PROJECT
# ════════════════════════════════════════════════════════════════════════════

1. Go to https://railway.app → Sign up / Log in with GitHub
2. Click "New Project"
3. Choose "Deploy from GitHub repo"
4. Select your railai-tracker repository
5. Railway will show you the repo — click "Add service" → it will show 1 service

You will end up with an EMPTY project. Now add 4 services manually.


# ════════════════════════════════════════════════════════════════════════════
# STEP 3 — ADD POSTGRESQL DATABASE
# ════════════════════════════════════════════════════════════════════════════

In your Railway project canvas:
1. Click "+ New" → "Database" → "Add PostgreSQL"
2. Railway provisions a managed PostgreSQL instance automatically.
3. Click the PostgreSQL service → "Connect" tab
4. Copy the DATABASE_URL (format: postgresql://user:pass@host:port/railway)
   You'll need this in Step 6.


# ════════════════════════════════════════════════════════════════════════════
# STEP 4 — ADD REDIS
# ════════════════════════════════════════════════════════════════════════════

1. Click "+ New" → "Database" → "Add Redis"
2. Railway provisions managed Redis.
3. Click the Redis service → "Connect" tab
4. Copy the REDIS_URL (format: redis://default:pass@host:port)
   You'll need this in Step 6.


# ════════════════════════════════════════════════════════════════════════════
# STEP 5 — ADD BACKEND SERVICE
# ════════════════════════════════════════════════════════════════════════════

1. Click "+ New" → "GitHub Repo" → select railai-tracker
2. Railway will auto-detect it. When asked for root directory, type:  backend
3. Name the service:  railai-backend
4. Railway will auto-detect Node.js and use nixpacks.json for build commands.


# ════════════════════════════════════════════════════════════════════════════
# STEP 6 — SET BACKEND ENVIRONMENT VARIABLES
# ════════════════════════════════════════════════════════════════════════════

Click "railai-backend" service → "Variables" tab → "Raw Editor"
Paste the following, filling in your real values:

─────────────────────────────────────────────────────────────────────────────
NODE_ENV=production
PORT=4000

# Database (from Step 3)
DATABASE_URL=postgresql://postgres:PASSWORD@HOST:PORT/railway

# Redis (from Step 4)
REDIS_URL=redis://default:PASSWORD@HOST:PORT
REDIS_HOST=HOST
REDIS_PORT=PORT
REDIS_PASSWORD=PASSWORD

# JWT — generate random 64-char strings at https://generate-secret.vercel.app/64
JWT_SECRET=PASTE_RANDOM_64_CHAR_STRING_HERE
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=PASTE_DIFFERENT_RANDOM_64_CHAR_STRING_HERE
JWT_REFRESH_EXPIRES_IN=30d

# App
APP_NAME=RailAI Tracker
APP_URL=https://railai-backend-production.up.railway.app
CORS_ORIGINS=https://railai-frontend-production.up.railway.app

# Railway API (use erail.in for free no-signup)
RAILWAY_API_BASE_URL=https://erail.in/rail/getTrains.aspx
RAILWAY_API_KEY=get_your_key_from_erail.in
RAILWAY_API_PROVIDER=erail

# SMS Provider — Fast2SMS (free tier at fast2sms.com)
SMS_PROVIDER=fast2sms
FAST2SMS_API_KEY=YOUR_FAST2SMS_API_KEY
SMS_FROM=RAILAI

# Email — Gmail SMTP (enable 2FA first, then App Passwords)
EMAIL_PROVIDER=gmail
GMAIL_USER=your.email@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
EMAIL_FROM_NAME=RailAI Tracker
EMAIL_FROM_ADDRESS=your.email@gmail.com

# AI — OpenAI (optional, AI prediction still works without it)
OPENAI_API_KEY=sk-...

# Admin
ADMIN_EMAIL=admin@railai.app
─────────────────────────────────────────────────────────────────────────────

Click "Save" after pasting.


# ════════════════════════════════════════════════════════════════════════════
# STEP 7 — DEPLOY BACKEND
# ════════════════════════════════════════════════════════════════════════════

1. Railway will auto-deploy when you save variables (or click "Deploy" manually).
2. Watch the build logs — it will:
   a. Run: npm ci --legacy-peer-deps
   b. Run: npx prisma generate
   c. Run: npm run build
   d. On start: npx prisma migrate deploy && npm run start:prod

3. Wait for "Active" green status (~3–5 minutes).
4. Click "Settings" → "Networking" → "Generate Domain"
   Your backend URL will be: https://railai-backend-XXXX.up.railway.app

5. Test it: open https://railai-backend-XXXX.up.railway.app/health in browser
   Should return: { "status": "ok" }


# ════════════════════════════════════════════════════════════════════════════
# STEP 8 — ADD FRONTEND SERVICE
# ════════════════════════════════════════════════════════════════════════════

1. Click "+ New" → "GitHub Repo" → select railai-tracker
2. When asked for root directory, type:  frontend
3. Name the service:  railai-frontend


# ════════════════════════════════════════════════════════════════════════════
# STEP 9 — SET FRONTEND ENVIRONMENT VARIABLES
# ════════════════════════════════════════════════════════════════════════════

Click "railai-frontend" service → "Variables" tab → "Raw Editor":

─────────────────────────────────────────────────────────────────────────────
NODE_ENV=production
PORT=3000
NEXT_PUBLIC_API_URL=https://railai-backend-XXXX.up.railway.app
NEXT_PUBLIC_APP_NAME=RailAI Tracker
NEXT_PUBLIC_APP_URL=https://railai-frontend-XXXX.up.railway.app
─────────────────────────────────────────────────────────────────────────────

Replace railai-backend-XXXX with your actual backend domain from Step 7.


# ════════════════════════════════════════════════════════════════════════════
# STEP 10 — DEPLOY FRONTEND
# ════════════════════════════════════════════════════════════════════════════

1. Click "Deploy" (or it auto-deploys after variable save).
2. Build logs: npm ci → next build
3. Wait for "Active" status (~3–4 minutes).
4. Click "Settings" → "Networking" → "Generate Domain"
   Your app URL: https://railai-frontend-XXXX.up.railway.app

5. Open that URL in your browser — your app is LIVE! 🎉


# ════════════════════════════════════════════════════════════════════════════
# STEP 11 — UPDATE CORS IN BACKEND
# ════════════════════════════════════════════════════════════════════════════

Go back to railai-backend service → Variables → update:
  CORS_ORIGINS=https://railai-frontend-XXXX.up.railway.app

(Replace XXXX with your actual frontend domain.)
Then redeploy backend: click "Redeploy" in the deployment tab.


# ════════════════════════════════════════════════════════════════════════════
# STEP 12 — CUSTOM DOMAIN (OPTIONAL)
# ════════════════════════════════════════════════════════════════════════════

If you own a domain (e.g. railtracker.in):
1. Go to railai-frontend → Settings → Networking → Custom Domain
2. Add: app.railtracker.in
3. Railway shows you a CNAME record to add at your DNS provider.
4. Add the CNAME → wait 10–60 min for DNS propagation.
5. Railway auto-provisions a TLS certificate (Let's Encrypt).


# ════════════════════════════════════════════════════════════════════════════
# TROUBLESHOOTING
# ════════════════════════════════════════════════════════════════════════════

─── Build fails: "Cannot find module" ───────────────────────────────────────
Make sure root directory is set to "frontend" or "backend" (not root).
Check the nixpacks.json is in the service's directory.

─── Prisma migration fails ───────────────────────────────────────────────────
1. Click the PostgreSQL service → "Connect" → copy DATABASE_URL again.
2. In backend Variables, re-paste DATABASE_URL making sure no trailing space.
3. Check "Variables" are saved (green checkmark).

─── Health check fails ───────────────────────────────────────────────────────
The backend has GET /health endpoint. If it fails:
1. Check backend build logs for startup errors.
2. Verify DATABASE_URL and REDIS_URL are correct.
3. Extend healthcheckTimeout to 120 in railway.toml if DB migration is slow.

─── 502 / "Application failed to respond" ───────────────────────────────────
1. Wait 30 more seconds — migrations can take time on first deploy.
2. Check PORT variable is set (4000 for backend, 3000 for frontend).
3. Railway expects the app to listen on 0.0.0.0, not 127.0.0.1.
   The NestJS main.ts uses app.listen(port, '0.0.0.0') — this is correct.

─── SMS not sending ──────────────────────────────────────────────────────────
1. Fast2SMS: log in → Developer → API → copy the Authorization key.
2. Test: curl -X POST https://www.fast2sms.com/dev/bulkV2 \
     -H "authorization: YOUR_KEY" \
     -d "variables_values=1234&route=dlt&numbers=9113775181"

─── Email not sending ────────────────────────────────────────────────────────
1. Enable Gmail 2FA at myaccount.google.com/security
2. Go to myaccount.google.com/apppasswords → create "RailAI" app password
3. The password is 16 chars (spaces don't matter). Paste in GMAIL_APP_PASSWORD.


# ════════════════════════════════════════════════════════════════════════════
# REDEPLOYMENT (after code changes)
# ════════════════════════════════════════════════════════════════════════════

After editing code on your laptop:
1. git add .
2. git commit -m "your change description"
3. git push

Railway auto-deploys both services when you push to main. That's it.


# ════════════════════════════════════════════════════════════════════════════
# COST ESTIMATE
# ════════════════════════════════════════════════════════════════════════════

Railway.app pricing (as of 2025):
  Free trial:    $5 credit (no card required)
  Hobby plan:    $5/month subscription + usage
  
Estimated monthly usage for RailAI Tracker:
  Backend (512MB RAM, 0.5 vCPU):  ~$5–8/month
  Frontend (512MB RAM):            ~$3–5/month
  PostgreSQL (1GB):                ~$5/month
  Redis (256MB):                   ~$3/month
  Total:                           ~$16–21/month

For a hobby/startup project with <1000 users, Railway is excellent value.
Scale up RAM/CPU per service in Settings → Resources as traffic grows.
