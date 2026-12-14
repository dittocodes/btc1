# Production deployment

**Stack:** [Vercel](https://vercel.com) (frontend) + **EC2** (FastAPI backend).

| Layer | Public URL | Config |
|--------|------------|--------|
| **Backend API** | `https://byc.bengaluruhealthcommunity.com` | `API_PUBLIC_URL` in `backend/.env` on EC2 |
| **Frontend UI** | Your Vercel domain | Users open `/admin/login` here — **not** on the API host |
| **Frontend → API** | Built into the SPA | `VITE_API_URL=https://byc.bengaluruhealthcommunity.com` (Vercel env + `.env.production`) |

| Deploy target | Command |
|---------------|---------|
| Frontend | `backend\scripts\deploy.ps1 -Frontend` |
| Backend | `backend\scripts\deploy.ps1 -Backend` |
| Database | RDS MySQL (`btc`) on EC2 `backend/.env` |

## One-time setup

### Vercel (frontend)

1. Install CLI: `npm i -g vercel`
2. From repo root: `vercel link`
3. In Vercel → **Environment Variables** (Production), set at least:
   - `VITE_API_URL` = `https://byc.bengaluruhealthcommunity.com` (production backend)
   - `VITE_DEMO_MODE` = `false`
   - `VITE_OPEN_ACCESS` = `false` (recommended for production)

   Redeploy after changing env vars so the build embeds the API URL.
4. Copy `.vercel.env.example` → `.vercel.env` and add `VERCEL_TOKEN` (and org/project ids for CI).

`vercel.json` configures Vite build output and SPA rewrites for React Router.

### EC2 (backend)

1. On the server: Python venv, `backend/.env` (RDS, JWT, SMTP), and a systemd unit (e.g. `btc.service`) running:

   `uvicorn app.main:app --host 0.0.0.0 --port 8001`

2. Copy `backend/.aws-ec2.env.example` → `backend/.aws-ec2.env` with host, SSH key, remote path, service name.

3. Open security group: SSH from your IP; HTTP/HTTPS as needed.

## Deploy commands

From `backend/`:

```powershell
.\scripts\deploy.ps1                    # help
.\scripts\deploy.ps1 -Frontend          # git push, then npm build + vercel --prod
.\scripts\deploy.ps1 -Backend           # git push, then EC2 sync + restart
.\scripts\deploy.ps1 -Backend -Frontend # git push, then both
.\scripts\connect-ec2.ps1               # SSH
.\scripts\push-github.ps1               # commit + push only
```

Custom commit message:

```powershell
.\scripts\deploy.ps1 -Backend -Frontend -CommitMessage "feat: update marketplace UI"
```

Skip GitHub push (deploy only):

```powershell
.\scripts\deploy.ps1 -Backend -SkipGit
```

Skip frontend rebuild (deploy existing `dist/`):

```powershell
.\scripts\deploy.ps1 -Frontend -SkipBuild
```

**Git push behavior:** `git add -A`, commit, then push `main` (or current branch) to **origin** and **btc1** if that remote exists. Refuses to commit paths matching `.env` or `.pem`. Ensure `git config user.name` / `user.email` are set locally.

## GitHub Actions (optional)

Workflow `.github/workflows/deploy-production.yml` deploys on **manual dispatch** when repository secrets are set:

- `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`
- `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY` (private key contents), `EC2_REMOTE_DIR`, `EC2_SERVICE_NAME`

You can also rely on Vercel’s Git integration alone for the frontend (push to `main` → auto deploy) and use the workflow only for EC2.