# Normalized schema migration (long horizon)

Domain data currently lives in `json_records` with generic CRUD routers. ORM tables in `app/models.py` are seeded but not yet the write path.

**Recommended order:** users/profiles (done) → events + RSVPs → talent listings/applications → messages/notifications → forum → fund/marketplace/mentorship.

For each domain:

1. Add migration if columns differ from payload shape.
2. Switch router from `_generic` to ORM service layer.
3. Backfill from `json_records` with a one-off script.
4. Flip frontend flag only after E2E passes.

See `backend/test_reports/schema_validation_report.md` for column-level notes.
