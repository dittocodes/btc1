"""Seed users and domain records. All demo accounts share DEMO_PASSWORD."""

from seeds.sample_profiles import SAMPLE_PROFILE_USERS
from seeds.sample_domains import SAMPLE_DOMAIN_RECORDS

# Used by seed_all.py and scripts/seed_demo_users.py
DEMO_PASSWORD = "Demo@BTC2026"

# Dummy admin login
ADMIN_EMAIL = "admin@demo.btcdemo.com"
ADMIN_PASSWORD = "Admin@1234"

# Dummy general user login (developer role — good for everyday app testing)
USER_EMAIL = "user@demo.btcdemo.com"
USER_PASSWORD = "User@1234"


def seed_password_for(email: str, role: str) -> str:
    if role == "admin" or email == ADMIN_EMAIL:
        return ADMIN_PASSWORD
    if email == USER_EMAIL:
        return USER_PASSWORD
    return DEMO_PASSWORD


SEED_USERS = SAMPLE_PROFILE_USERS

# Legacy aliases (same accounts)
LEGACY_EMAIL_ALIASES = [
    ("priya@btc.local", "u1"),
    ("rahul@btc.local", "u2"),
    ("admin@btc.local", "u7"),
]

SEED_DOMAIN_RECORDS = [
    (
        "talent",
        "job-1",
        {
            "id": "job-1",
            "type": "job",
            "title": "Founding Backend Engineer",
            "company": "NexaPay",
            "posterId": "u1",
            "logo": "💸",
            "location": "Bengaluru",
            "remote": False,
            "comp": "₹35-55L + 0.5-1.5%",
            "tags": ["Go", "Postgres", "Fintech", "0→1"],
            "desc": "Own the ledger and reconciliation system from day 1.",
            "postedAt": "2d ago",
            "applicants": 14,
            "matchScore": 96,
            "equity": "0.5-1.5%",
        },
    ),
    ("events", "evt-1", {"id": "evt-1", "slug": "bengaluru-fintech-meetup", "title": "Bengaluru Fintech Meetup", "hostId": "u1", "category": "Meetup", "date": "2026-06-15T18:00:00", "duration": "2 hours", "location": "Koramangala", "online": False, "cover": "var(--gradient-demo)", "emoji": "🚀", "desc": "Monthly fintech founders meetup.", "rsvpCount": 42, "capacity": 80, "price": 0}),
    ("forum_channels", "c1", {"id": "c1", "name": "general", "emoji": "💬"}),
    ("forum_threads", "t1", {"id": "t1", "channelId": "c1", "title": "Welcome to BTC", "authorId": "u1", "body": "Introduce yourself!", "upvotes": 12, "downvotes": 0, "replies": 3, "postedAt": "2d", "tags": ["welcome"], "pinned": True}),
    ("fund_panels", "fp-1", {"id": "fp-1", "slug": "nexapay", "name": "NexaPay", "stage": "seed", "sector": "Fintech", "ask": "₹8Cr", "mrr": "₹40L"}),
    ("mentors", "m-1", {"id": "m-1", "userId": "u5", "expertise": ["Eng Leadership", "Org Design"], "pricePerHour": 2500, "responseTime": "24h"}),
    ("marketplace_products", "p-1", {"id": "p-1", "title": "GTM Template Pack", "price": "₹4,999", "category": "Templates", "sellerId": "u1"}),
    ("conversations", "conv-1", {"id": "conv-1", "participants": ["u1", "u2"], "lastTime": "12m", "unread": 0, "preview": "Thanks for applying!", "messages": []}),
    ("notifications", "n-1", {"id": "n-1", "type": "system", "title": "Welcome", "body": "Welcome to BengaluruTech", "time": "1d", "unread": True}),
    (
        "cofounder_matches",
        "cm-1",
        {
            "id": "cm-1",
            "userId": "u2",
            "score": 94,
            "youBring": ["Product strategy", "Fintech network", "Fundraising"],
            "theyBring": ["Backend systems", "OSS credibility", "Speed of execution"],
            "sharedInterests": ["Fintech", "Developer tools", "Bengaluru"],
            "status": "new",
        },
    ),
    (
        "cofounder_matches",
        "cm-2",
        {
            "id": "cm-2",
            "userId": "u4",
            "score": 86,
            "youBring": ["Product vision", "Investor access"],
            "theyBring": ["Brand & design", "Customer empathy", "Storytelling"],
            "sharedInterests": ["Fintech", "Climate", "Design-led"],
            "status": "viewed",
        },
    ),
    (
        "cofounder_matches",
        "cm-3",
        {
            "id": "cm-3",
            "userId": "u6",
            "score": 71,
            "youBring": ["Mentorship", "Distribution"],
            "theyBring": ["Energy", "ML/AI chops", "Hackathon wins"],
            "sharedInterests": ["AI", "Indian tech"],
            "status": "new",
        },
    ),
    ("admin_approvals", "a-1", {"id": "a-1", "kind": "member", "status": "pending", "title": "New member application", "preview": "Demo pending approval", "submittedBy": "applicant", "submittedAt": "2026-05-19T10:00:00Z"}),
    ("moderation_reports", "r-1", {"id": "r-1", "status": "pending", "preview": "Spam link in fundraising thread…", "reason": "Spam", "author": "user_x", "count": 3, "targetUserId": "u18"}),
    ("moderation_reports", "r-2", {"id": "r-2", "status": "pending", "preview": "Off-topic marketplace listing…", "reason": "Off-topic", "author": "user_y", "count": 1, "targetUserId": "u18"}),
    ("platform_settings", "platform", {"platformName": "BengaluruTech Community", "contactEmail": "hello@btc.community", "featureFlags": {"USE_API_ADMIN": True}, "emailWelcomeTemplate": "Welcome to BTC, {{name}}!"}),
]

# Additive merge: core seeds + full mock parity (deduped by domain+external_id in seed_all)
_CORE_KEYS = {(d, eid) for d, eid, _ in SEED_DOMAIN_RECORDS}
_SAMPLE_EXTRA = [(d, eid, p) for d, eid, p in SAMPLE_DOMAIN_RECORDS if (d, eid) not in _CORE_KEYS]
SEED_DOMAIN_RECORDS = SEED_DOMAIN_RECORDS + _SAMPLE_EXTRA
