# 🚀 TaskFlow Deployment Guide

This guide covers deploying TaskFlow to Railway.

---

## Prerequisites

- [GitHub Account](https://github.com)
- [Railway Account](https://railway.app) (sign up with GitHub)
- Your TaskFlow repository pushed to GitHub
- Node.js 18+ installed locally

---

## Step-by-Step Railway Deployment

### 1. Push Code to GitHub

First, ensure your code is pushed to GitHub:

```bash
# Add all files
git add .

# Commit changes
git commit -m "Initial commit: TaskFlow - Team Task Manager"

# Add remote (replace with your GitHub repo URL)
git remote add origin https://github.com/YOUR-USERNAME/taskflow.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### 2. Create Railway Project

1. Go to [Railway.app](https://railway.app)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Authorize Railway to access your GitHub account
5. Select the **`taskflow`** repository
6. Click **"Deploy"**

Railway will start deploying automatically!

### 3. Configure Environment Variables

Once deployment is triggered:

1. In Railway Dashboard, go to your project
2. Click on the service (should be named "server" or "taskflow")
3. Go to **Variables** tab
4. Add these environment variables:

```
JWT_SECRET=your-secret-key-here
NODE_ENV=production
```

> 💡 **Generate a strong JWT_SECRET:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### 4. Enable Public Networking (Important!)

1. In Railway Dashboard, go to Settings
2. Ensure **"Public Networking"** is enabled
3. Copy the public Railway URL

### 5. Monitor Deployment

Railway will:
1. Clone your repo
2. Run `npm install`
3. Run `npm run build` (via postinstall)
4. Start with `npm start`

**Watch the logs** for any errors:
- Click on the service
- Go to **Logs** tab
- Check for build/runtime errors

### 6. Access Your Live App

Your app will be available at:
```
https://taskflow-[RANDOM].railway.app
```

Example: `https://taskflow-a1b2c3d4.railway.app`

---

## Troubleshooting

### Build Fails

Check the logs in Railway for specific errors. Common issues:

**Issue:** `Cannot find module 'better-sqlite3'`
- **Solution:** Railway should rebuild automatically. Wait 2-3 minutes.

**Issue:** Port already in use
- **Solution:** Railway manages ports automatically. Check PORT env var.

### App Crashes After Deploy

1. Check Railway Logs
2. Verify JWT_SECRET is set
3. Ensure NODE_ENV=production
4. Database should auto-initialize

### Database Issues

- SQLite database is created automatically in `/data` directory
- Tables are auto-created on first run
- No manual setup needed

---

## Post-Deployment

### Update Live URL

Once live, update your submission with:
```
Live URL: https://taskflow-[RANDOM].railway.app
GitHub Repo: https://github.com/YOUR-USERNAME/taskflow
```

### Test Live Application

1. Visit your live URL
2. Sign up with test account
3. Create a project
4. Create and assign tasks
5. Verify dashboard updates

### Monitor Performance

In Railway Dashboard:
- Check CPU/Memory usage
- Monitor uptime
- Review error logs
- Check response times

---

## Environment Variables Reference

| Variable | Required | Example | Purpose |
|----------|----------|---------|---------|
| `JWT_SECRET` | ✅ Yes | `abc123...` | Signing JWT tokens |
| `NODE_ENV` | ❌ Optional | `production` | Environment mode |
| `PORT` | ❌ Optional | `5000` | Server port (Railway assigns) |
| `DB_DIR` | ❌ Optional | `./data` | Database directory |

---

## Cost & Limits

**Railway Free Tier:**
- ✅ Includes $5/month free credit
- ✅ SQLite database included
- ✅ No credit card required for free tier
- ⚠️ Free tier subject to Railway's terms

Check [Railway Pricing](https://railway.app/pricing) for current limits.

---

## Rollback Deployment

If something goes wrong:

1. Go to Railway Dashboard
2. Click **Deployments** tab
3. Select previous working deployment
4. Click **Redeploy**

---

## Monitoring

### Logs
- Real-time application logs
- Error tracking
- Request logging

### Metrics
- CPU usage
- Memory usage
- Network I/O
- Uptime

### Alerts
- Set custom alerts for errors
- Configure email notifications

---

## Database Backup

SQLite database is stored in the Railway filesystem. To backup:

1. Connect via Railway CLI
2. Download database file
3. Store securely

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to project
railway link

# View files
railway run ls data/

# Download backup
railway run cp data/taskflow.db ./taskflow.db
```

---

## Custom Domain (Optional)

To use your own domain:

1. In Railway > Settings
2. Add Custom Domain
3. Update DNS records with Railway's provided values
4. Wait for DNS propagation (5-30 minutes)

---

## Scaling

As your app grows:

1. Monitor Railway metrics
2. Upgrade if needed (paid plans available)
3. Consider database optimization
4. Implement caching strategies

---

## Support

- **Railway Docs:** https://docs.railway.app
- **Railway Community:** https://railway.app/community
- **GitHub Issues:** Report bugs in your repo

---

## Quick Checklist

- [ ] Code pushed to GitHub
- [ ] Railway project created
- [ ] JWT_SECRET configured
- [ ] Build completes successfully
- [ ] App accessible at live URL
- [ ] Can sign up and login
- [ ] Can create projects
- [ ] Can create and assign tasks
- [ ] Dashboard displays correctly
- [ ] No console errors

---

**Deployment Complete!** 🎉

Your TaskFlow application is now live and ready for production use.
