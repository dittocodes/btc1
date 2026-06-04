# Demo accounts (all roles)

Use with **`VITE_DEMO_MODE=false`** in `.env.local` and sign in at `/login`.

**Password (all accounts):** `Demo@BTC2026`

| Role | Email | User ID |
|------|-------|---------|
| **Founder** | `founder@demo.btcdemo.com` | u1 |
| **Developer** | `developer@demo.btcdemo.com` | u2 |
| **Investor** | `investor@demo.btcdemo.com` | u3 |
| **Designer** | `designer@demo.btcdemo.com` | u4 |
| **Mentor** | `mentor@demo.btcdemo.com` | u5 |
| **Student** | `student@demo.btcdemo.com` | u6 |
| **Admin** | `admin@demo.btcdemo.com` | u7 |
| **User (dummy)** | `user@demo.btcdemo.com` | u8 |

**Admin password:** `Admin@1234`  
**User password:** `User@1234`  
(other demo roles use `Demo@BTC2026`)

## Seed the database

```powershell
cd "btc code\main file\backend"
python scripts/seed_demo_users.py
```

Full seed (users + sample API data):

```powershell
python -m seeds.seed_all
```

## Verify logins (API must be running on 8001)

```powershell
python scripts/test_demo_logins.py
```

Or run integration tests (no server required):

```powershell
python -m pytest tests/test_demo_logins_integration.py -q
```

## What to try per role

| Role | Routes |
|------|--------|
| Admin | `/app/admin`, `/app/admin/approvals` |
| Investor | `/app/fund` |
| Mentor | `/app/mentorship`, book a session |
| Founder | `/app/talent/new`, `/app/events/new` |
| Developer | `/app/talent`, apply to jobs |
| Student | `/app/talent`, `/app/events` |
| Designer | `/app/cofounder`, `/app/marketplace` |

API: `http://127.0.0.1:8001` · Frontend: `http://localhost:8080`
