"""Seed users and domain records. All demo accounts share DEMO_PASSWORD."""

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

SEED_USERS = [
    {
        "id": "u1",
        "slug": "priya-sharma",
        "email": "founder@demo.btcdemo.com",
        "name": "Priya Sharma",
        "role": "founder",
        "title": "Founder & CEO",
        "company": "NexaPay",
        "avatarUrl": "https://i.pravatar.cc/150?u=priya-sharma",
        "coverGradient": "var(--gradient-cover)",
        "bio": "Building the next-gen UPI infrastructure for SMBs. Ex-Razorpay PM.",
        "location": "Indiranagar, Bengaluru",
        "reputation": 1284,
        "verified": True,
        "openTo": ["Co-founder", "Hiring", "Investors", "Mentorship"],
        "skills": [
            {"name": "Product Strategy", "level": 95},
            {"name": "Fundraising", "level": 88},
            {"name": "Fintech", "level": 92},
        ],
        "links": {"linkedin": "priya", "twitter": "priya_builds", "website": "nexapay.in"},
        "stats": {"followers": 2840, "following": 312, "posts": 64},
        "startup": {"name": "NexaPay", "stage": "Seed", "gmv": "₹120Cr", "runway": "18mo", "teamSize": 9},
    },
    {
        "id": "u2",
        "slug": "rahul-verma",
        "email": "developer@demo.btcdemo.com",
        "name": "Rahul Verma",
        "role": "developer",
        "title": "Senior Full-Stack Engineer",
        "company": "Freelance",
        "avatarUrl": "https://i.pravatar.cc/150?u=rahul-verma",
        "coverGradient": "linear-gradient(135deg, hsl(239 84% 67%) 0%, hsl(262 83% 58%) 100%)",
        "bio": "Shipping production systems for early-stage startups.",
        "location": "HSR Layout, Bengaluru",
        "reputation": 942,
        "verified": True,
        "openTo": ["Founding Engineer", "Freelance", "Open Source"],
        "skills": [
            {"name": "TypeScript", "level": 96},
            {"name": "Go", "level": 84},
            {"name": "Postgres", "level": 90},
        ],
        "links": {"github": "rahulv", "linkedin": "rahul-v"},
        "stats": {"followers": 1120, "following": 540, "posts": 128},
        "github": {"repos": 84, "stars": 3200, "contributions": 1840, "topRepo": "rahulv/edgequeue"},
    },
    {
        "id": "u3",
        "slug": "anita-rao",
        "email": "investor@demo.btcdemo.com",
        "name": "Anita Rao",
        "role": "investor",
        "title": "Partner",
        "company": "Blume Ventures",
        "avatarUrl": "https://i.pravatar.cc/150?u=anita-rao",
        "coverGradient": "var(--gradient-fund)",
        "bio": "Seed-stage investor. Fintech, devtools, climate.",
        "location": "Koramangala, Bengaluru",
        "reputation": 2100,
        "verified": True,
        "openTo": ["Pitches", "Office Hours", "Board Roles"],
        "skills": [
            {"name": "Fintech", "level": 95},
            {"name": "Devtools", "level": 88},
        ],
        "links": {"linkedin": "anita-rao", "twitter": "anita_vc"},
        "stats": {"followers": 8420, "following": 188, "posts": 42},
        "fund": {"name": "Blume Ventures", "aum": "$400M", "portfolio": 84, "cheque": "₹2-8Cr", "thesis": ["Fintech", "Devtools", "Climate"]},
    },
    {
        "id": "u4",
        "slug": "kabir-mehta",
        "email": "designer@demo.btcdemo.com",
        "name": "Kabir Mehta",
        "role": "designer",
        "title": "Product Designer",
        "company": "Razorpay",
        "avatarUrl": "https://i.pravatar.cc/150?u=kabir-mehta",
        "coverGradient": "linear-gradient(135deg, hsl(330 81% 60%) 0%, hsl(32 95% 44%) 100%)",
        "bio": "Designing fintech for the next billion.",
        "location": "Whitefield, Bengaluru",
        "reputation": 612,
        "verified": True,
        "openTo": ["Co-founder", "Side Projects"],
        "skills": [
            {"name": "Product Design", "level": 92},
            {"name": "Design Systems", "level": 88},
        ],
        "links": {"linkedin": "kabir-m", "website": "kabir.design"},
        "stats": {"followers": 1840, "following": 720, "posts": 88},
        "designerInfo": {"dribbble": "kabirm", "behance": "kabirmehta", "tools": ["Figma", "Framer", "Rive"]},
    },
    {
        "id": "u5",
        "slug": "meera-iyer",
        "email": "mentor@demo.btcdemo.com",
        "name": "Meera Iyer",
        "role": "mentor",
        "title": "Ex-VP Engineering",
        "company": "Flipkart",
        "avatarUrl": "https://i.pravatar.cc/150?u=meera-iyer",
        "coverGradient": "linear-gradient(135deg, hsl(160 84% 30%) 0%, hsl(173 80% 36%) 100%)",
        "bio": "Scaling engineering orgs from 10 → 500. Angel investor + advisor.",
        "location": "Jayanagar, Bengaluru",
        "reputation": 3200,
        "verified": True,
        "openTo": ["Mentorship", "Advising"],
        "skills": [
            {"name": "Eng Leadership", "level": 98},
            {"name": "Org Design", "level": 92},
        ],
        "links": {"linkedin": "meera-i"},
        "stats": {"followers": 12400, "following": 88, "posts": 28},
        "mentorStats": {"sessions": 184, "rating": 4.9, "earnings": "₹4.2L", "nextSlot": "Tomorrow, 4pm"},
    },
    {
        "id": "u6",
        "slug": "arjun-nair",
        "email": "student@demo.btcdemo.com",
        "name": "Arjun Nair",
        "role": "student",
        "title": "CS Senior",
        "company": "IIIT Bangalore",
        "avatarUrl": "https://i.pravatar.cc/150?u=arjun-nair",
        "coverGradient": "linear-gradient(135deg, hsl(191 91% 36%) 0%, hsl(239 84% 67%) 100%)",
        "bio": "Hackathon junkie. Looking for a summer internship in ML infra.",
        "location": "Electronic City, Bengaluru",
        "reputation": 184,
        "verified": False,
        "openTo": ["Internships", "Hackathons"],
        "skills": [
            {"name": "Python", "level": 85},
            {"name": "PyTorch", "level": 72},
        ],
        "links": {"github": "arjunn"},
        "stats": {"followers": 220, "following": 410, "posts": 12},
        "studentInfo": {"university": "IIIT Bangalore", "year": "Senior", "major": "Computer Science", "profileCompleteness": 72},
    },
    {
        "id": "u7",
        "slug": "admin-btc",
        "email": ADMIN_EMAIL,
        "name": "Admin BTC",
        "role": "admin",
        "title": "Community Operations",
        "company": "BengaluruTech",
        "avatarUrl": "https://i.pravatar.cc/150?u=admin-btc",
        "coverGradient": "linear-gradient(135deg, hsl(263 70% 18%) 0%, hsl(262 83% 58%) 100%)",
        "bio": "Community operations, approvals, and platform admin.",
        "location": "Bengaluru",
        "reputation": 4800,
        "verified": True,
        "openTo": ["Moderation", "Partnerships"],
        "skills": [
            {"name": "Community Ops", "level": 95},
        ],
        "links": {"linkedin": "admin-btc"},
        "stats": {"followers": 980, "following": 0, "posts": 6},
    },
    {
        "id": "u8",
        "slug": "demo-user",
        "email": USER_EMAIL,
        "name": "Demo User",
        "role": "developer",
        "title": "Full-Stack Developer",
        "company": "Freelance",
        "avatarUrl": "https://i.pravatar.cc/150?u=demo-user",
        "coverGradient": "linear-gradient(135deg, hsl(239 84% 67%) 0%, hsl(262 83% 58%) 100%)",
        "bio": "Dummy account for testing login, profile, talent board, and messaging.",
        "location": "Bengaluru",
        "reputation": 420,
        "verified": True,
        "openTo": ["Founding Engineer", "Freelance"],
        "skills": [
            {"name": "React", "level": 90},
            {"name": "Python", "level": 88},
            {"name": "TypeScript", "level": 92},
        ],
        "links": {"github": "demo-user", "linkedin": "demo-user"},
        "stats": {"followers": 180, "following": 95, "posts": 24},
        "github": {"repos": 12, "stars": 48, "contributions": 320, "topRepo": "demo-user/portfolio"},
    },
]

# Legacy aliases (same accounts)
LEGACY_EMAIL_ALIASES = [
    ("priya@btc.local", "u1"),
    ("rahul@btc.local", "u2"),
    ("admin@btc.local", "u7"),
]

SEED_DOMAIN_RECORDS = [
    ("talent", "job-1", {"id": "job-1", "title": "Founding Backend Engineer", "company": "NexaPay", "type": "job", "posterId": "u1"}),
    ("events", "evt-1", {"id": "evt-1", "slug": "bengaluru-fintech-meetup", "title": "Bengaluru Fintech Meetup", "hostId": "u1", "category": "Meetup", "date": "2026-06-15T18:00:00", "duration": "2 hours", "location": "Koramangala", "online": False, "cover": "var(--gradient-demo)", "emoji": "🚀", "desc": "Monthly fintech founders meetup.", "rsvpCount": 42, "capacity": 80, "price": 0}),
    ("forum_channels", "c1", {"id": "c1", "name": "general", "emoji": "💬"}),
    ("forum_threads", "t1", {"id": "t1", "channelId": "c1", "title": "Welcome to BTC", "authorId": "u1", "body": "Introduce yourself!", "upvotes": 12, "downvotes": 0, "replies": 3, "postedAt": "2d", "tags": ["welcome"], "pinned": True}),
    ("fund_panels", "fp-1", {"id": "fp-1", "slug": "nexapay", "name": "NexaPay", "stage": "seed", "sector": "Fintech", "ask": "₹8Cr", "mrr": "₹40L"}),
    ("mentors", "m-1", {"id": "m-1", "userId": "u5", "expertise": ["Eng Leadership", "Org Design"], "pricePerHour": 2500, "responseTime": "24h"}),
    ("marketplace_products", "p-1", {"id": "p-1", "title": "GTM Template Pack", "price": "₹4,999", "category": "Templates", "sellerId": "u1"}),
    ("conversations", "conv-1", {"id": "conv-1", "participants": ["u1", "u2"], "lastTime": "12m", "unread": 0, "preview": "Thanks for applying!", "messages": []}),
    ("notifications", "n-1", {"id": "n-1", "type": "system", "title": "Welcome", "body": "Welcome to BengaluruTech", "time": "1d", "unread": True}),
    ("cofounder_matches", "cm-1", {"id": "cm-1", "userId": "u2", "score": 94, "youBring": ["Product"], "theyBring": ["Engineering"], "sharedInterests": ["Fintech"], "status": "new"}),
    ("admin_approvals", "a-1", {"id": "a-1", "kind": "member", "status": "pending", "title": "New member application", "preview": "Demo pending approval", "submittedBy": "applicant", "submittedAt": "2026-05-19T10:00:00Z"}),
]
