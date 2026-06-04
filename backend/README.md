# BTC FastAPI Backend (MySQL)

## Setup

1. Copy `.env.example` to `.env` and keep your MySQL `BTC` credentials.
2. Install dependencies:
   - `pip install -r requirements.txt`
3. Run migrations:
   - `alembic upgrade head`
4. Seed data:
   - `python -m seeds.seed_all`
   - Or create tables manually: `mysql -u root -p < scripts/schema.sql`
   - Load local seed data: `mysql -u root -p BTC < scripts/seed_data.sql`
   - Re-export seed data from localhost: `python scripts/export_seed_data.py`
5. Start API:
   - `uvicorn app.main:app --reload`

## Endpoints

- Auth: `/api/auth/*`
- Users: `/api/users/*`
- Talent: `/api/talent`
- Events: `/api/events`
- Forum: `/api/forum/*`
- Fund: `/api/fund/panels`
- Mentorship: `/api/mentors`
- Cofounder: `/api/cofounder/matches`
- Marketplace: `/api/marketplace`
- Messages: `/api/messages/*`
- Notifications: `/api/notifications`
- Admin: `/api/admin/*`
- Search: `/api/search`

## Notes

- Frontend mock data remains untouched.
- API migration can be done module-by-module via `src/api/*`.
