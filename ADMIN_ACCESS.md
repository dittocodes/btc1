# Admin panel access

Admin routes are **not** linked from the public website. Use the dedicated login URL.

## Admin login URL

```
https://<your-domain>/admin/login
```

Examples:

| Where | Admin login URL |
|--------|------------------|
| **Local dev** | http://localhost:8080/admin/login |
| **Production** | `https://<your-vercel-frontend>/admin/login` |

**Do not** use the API host (`https://byc.bengaluruhealthcommunity.com/admin/login`). That server is FastAPI only; `/admin/login` exists on the **React app** (Vercel).

- `API_PUBLIC_URL` → backend (e.g. `byc.bengaluruhealthcommunity.com`)
- `FRONTEND_URL` in `backend/.env` → your **Vercel** domain (for CORS, emails, and redirects)

After sign-in, you are redirected to `/app/admin`.

## Default credentials (after seeding)

| Field | Value |
|-------|--------|
| Email | `admin@demo.btcdemo.com` |
| Password | `Admin@1234` |

**Change this password in production.**

## Backend setup

```bash
cd backend
python scripts/seed_demo_users.py
# or: python -m seeds.seed_all
uvicorn app.main:app --reload --port 8001
```

Frontend `.env.local`:

```env
VITE_DEMO_MODE=false
VITE_API_URL=http://127.0.0.1:8001
```

## Admin pages

| Path | Purpose |
|------|---------|
| `/app/admin` | Overview & stats |
| `/app/admin/approvals` | Member/contact approval queue |
| `/app/admin/members` | Member directory & suspend/restore |
| `/app/admin/moderation` | Content reports |
| `/app/admin/settings` | Platform name, flags, email template |

Preview sessions (`/preview?key=...`) **cannot** access admin routes.
