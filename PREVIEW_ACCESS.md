# Preview access (unlisted demo)

The public site does **not** link to the platform preview. Use this URL only when you need internal demo access.

## URL format

```
https://<your-domain>/preview?key=<VITE_PREVIEW_ACCESS_KEY>
```

Example (local):

```
http://localhost:8080/preview?key=your-secret-key-here
```

## Setup

1. In `.env.local` (or production env), set:

```env
VITE_DEMO_MODE=false
VITE_PREVIEW_ACCESS_KEY=choose-a-long-random-string
```

2. Rebuild/restart the frontend after changing env vars.

3. Open the preview URL in a browser. On success you are redirected to `/app` with mock data and role switching (session lasts until the tab closes).

## Notes

- Wrong or missing keys show **Access denied** with no hints.
- Preview sessions cannot access `/app/admin/*` — use [ADMIN_ACCESS.md](./ADMIN_ACCESS.md) for operations.
- Do not link this URL from the marketing site, navbar, or footer.
