export type ListingType = "job" | "internship" | "collab" | "freelance";

export type Listing = {
  id: string;
  type: ListingType;
  title: string;
  company: string;
  posterId: string;
  logo: string;
  location: string;
  remote: boolean;
  comp: string;
  tags: string[];
  desc: string;
  postedAt: string;
  applicants: number;
  matchScore: number;
  equity?: string;
};

export const listings: Listing[] = [
  {
    id: "j1",
    type: "job",
    title: "Founding Backend Engineer",
    company: "NexaPay",
    posterId: "u1",
    logo: "💸",
    location: "Bengaluru",
    remote: false,
    comp: "₹35-55L + 0.5-1.5%",
    tags: ["Go", "Postgres", "Fintech", "0→1"],
    desc: "Own the ledger and reconciliation system from day 1. You'll work directly with Priya and report to no one but the customer.",
    postedAt: "2d ago",
    applicants: 14,
    matchScore: 96,
    equity: "0.5-1.5%",
  },
  {
    id: "j2",
    type: "internship",
    title: "ML Infra Intern (Summer)",
    company: "Atlas AI",
    posterId: "u3",
    logo: "🧠",
    location: "Bengaluru",
    remote: true,
    comp: "₹80k/mo",
    tags: ["Python", "PyTorch", "Triton"],
    desc: "Help us build the inference layer for our open-weights LLM. PPO available.",
    postedAt: "5h ago",
    applicants: 47,
    matchScore: 88,
  },
  {
    id: "j3",
    type: "collab",
    title: "Looking for technical co-founder — Climate fintech",
    company: "Stealth",
    posterId: "u4",
    logo: "🌱",
    location: "Bengaluru",
    remote: false,
    comp: "Equity 30-45%",
    tags: ["Climate", "Fintech", "Co-founder"],
    desc: "Designer-founder with 18mo of customer research looking for a hacker who's done it before. Coffee first.",
    postedAt: "1d ago",
    applicants: 8,
    matchScore: 91,
    equity: "30-45%",
  },
  {
    id: "j4",
    type: "freelance",
    title: "Landing page redesign — 2 weeks",
    company: "Voltify",
    posterId: "u2",
    logo: "⚡",
    location: "Remote",
    remote: true,
    comp: "₹2.5L fixed",
    tags: ["Webflow", "Brand", "Conversion"],
    desc: "We need a senior designer to refresh our marketing site before our Series A close.",
    postedAt: "3d ago",
    applicants: 22,
    matchScore: 72,
  },
  {
    id: "j5",
    type: "job",
    title: "Senior Product Designer",
    company: "Cred",
    posterId: "u5",
    logo: "💳",
    location: "Bengaluru",
    remote: false,
    comp: "₹45-70L",
    tags: ["Fintech", "Design Systems", "Mobile"],
    desc: "Lead design for our wealth management vertical. 5+ years, fintech preferred.",
    postedAt: "1w ago",
    applicants: 124,
    matchScore: 80,
  },
  {
    id: "j6",
    type: "internship",
    title: "Growth Intern",
    company: "NexaPay",
    posterId: "u1",
    logo: "💸",
    location: "Bengaluru",
    remote: false,
    comp: "₹50k/mo",
    tags: ["Growth", "Content", "SQL"],
    desc: "Run experiments end-to-end. Direct mentorship from the founder.",
    postedAt: "4d ago",
    applicants: 31,
    matchScore: 75,
  },
  {
    id: "j7",
    type: "collab",
    title: "OSS contributors wanted — EdgeQueue",
    company: "EdgeQueue",
    posterId: "u2",
    logo: "📬",
    location: "Remote",
    remote: true,
    comp: "Open Source",
    tags: ["Rust", "OSS", "Distributed"],
    desc: "Help us hit 1.0. Good first issues labeled. Mentorship guaranteed.",
    postedAt: "6h ago",
    applicants: 19,
    matchScore: 84,
  },
  {
    id: "j8",
    type: "freelance",
    title: "Pitch deck design — Series A",
    company: "Stealth (Climate)",
    posterId: "u4",
    logo: "🌍",
    location: "Remote",
    remote: true,
    comp: "₹1.2L",
    tags: ["Pitch Deck", "Storytelling"],
    desc: "We have the story, need the polish. 12-slide deck, 2 rounds of revisions.",
    postedAt: "2d ago",
    applicants: 9,
    matchScore: 68,
  },
  {
    id: "j9",
    type: "job",
    title: "Founding iOS Engineer",
    company: "Loom Health",
    posterId: "u8",
    logo: "🩺",
    location: "Bengaluru",
    remote: false,
    comp: "₹40-60L + 0.8-2%",
    tags: ["Swift", "Healthtech", "0→1"],
    desc: "Build the patient + clinician apps from scratch. Offline-first.",
    postedAt: "1d ago",
    applicants: 6,
    matchScore: 89,
    equity: "0.8-2%",
  },
  {
    id: "j10",
    type: "job",
    title: "Senior ML Engineer (Indic LLMs)",
    company: "Sarvam AI",
    posterId: "u16",
    logo: "🪔",
    location: "Bengaluru",
    remote: false,
    comp: "₹50-90L",
    tags: ["PyTorch", "LLMs", "CUDA"],
    desc: "Train and ship India's foundation models. Must have shipped a >1B param run.",
    postedAt: "3h ago",
    applicants: 28,
    matchScore: 92,
  },
  {
    id: "j11",
    type: "internship",
    title: "Design Intern",
    company: "Riff",
    posterId: "u15",
    logo: "🎵",
    location: "Bengaluru",
    remote: false,
    comp: "₹40k/mo",
    tags: ["Figma", "Consumer", "Mobile"],
    desc: "Help us craft the artist onboarding flow. PPO available.",
    postedAt: "12h ago",
    applicants: 18,
    matchScore: 86,
  },
  {
    id: "j12",
    type: "collab",
    title: "Looking for ML co-founder — Healthtech",
    company: "Stealth",
    posterId: "u8",
    logo: "🧬",
    location: "Bengaluru",
    remote: false,
    comp: "Equity 25-40%",
    tags: ["ML", "Healthtech", "Co-founder"],
    desc: "Founder with 2 design partners + 14mo runway. Need a hands-on ML lead.",
    postedAt: "5d ago",
    applicants: 4,
    matchScore: 90,
    equity: "25-40%",
  },
  {
    id: "j13",
    type: "freelance",
    title: "Backend audit — fintech ledger",
    company: "NexaPay",
    posterId: "u1",
    logo: "💸",
    location: "Remote",
    remote: true,
    comp: "₹3.5L",
    tags: ["Postgres", "Audit", "Security"],
    desc: "2-week deep dive on our ledger + reconciliation. Senior only.",
    postedAt: "2d ago",
    applicants: 5,
    matchScore: 78,
  },
  {
    id: "j14",
    type: "job",
    title: "Growth Lead",
    company: "Riff",
    posterId: "u15",
    logo: "🎵",
    location: "Bengaluru",
    remote: false,
    comp: "₹35-55L",
    tags: ["Growth", "Consumer", "Lifecycle"],
    desc: "Own North-Star, paid + organic. Music industry love is a plus.",
    postedAt: "4d ago",
    applicants: 41,
    matchScore: 76,
  },
  {
    id: "j15",
    type: "internship",
    title: "Product Research Intern",
    company: "Loom Health",
    posterId: "u8",
    logo: "🩺",
    location: "Bengaluru",
    remote: false,
    comp: "₹35k/mo",
    tags: ["Research", "Healthtech", "Discovery"],
    desc: "Field research at clinics across Karnataka. Travel covered.",
    postedAt: "1d ago",
    applicants: 14,
    matchScore: 82,
  },
];

export const posterStages = ["New", "Reviewed", "Shortlisted", "Interview", "Offered", "Rejected"] as const;
export type PosterStage = (typeof posterStages)[number];

export const applicantStages = ["Applied", "Reviewed", "Shortlisted", "Interview", "Offered", "Rejected"] as const;
export type ApplicantStage = (typeof applicantStages)[number];

/** @deprecated use posterStages */
export const applicationStages = posterStages;
export type AppStage = PosterStage;

export type Application = {
  id: string;
  listingId: string;
  applicantId: string;
  stage: PosterStage;
  appliedAt: string;
  note?: string;
  matchScore?: number;
  skillsOverlap?: string[];
};

export const applications: Application[] = [
  { id: "a1", listingId: "j1", applicantId: "u2", stage: "Interview", appliedAt: "2d", note: "Strong OSS portfolio", matchScore: 94, skillsOverlap: ["Go", "Postgres"] },
  { id: "a2", listingId: "j1", applicantId: "u6", stage: "New", appliedAt: "1d", matchScore: 72, skillsOverlap: ["Python"] },
  { id: "a3", listingId: "j1", applicantId: "u4", stage: "Reviewed", appliedAt: "3d", matchScore: 65, skillsOverlap: ["Figma"] },
  { id: "a4", listingId: "j1", applicantId: "u5", stage: "Offered", appliedAt: "1w", matchScore: 88, skillsOverlap: ["Leadership"] },
  { id: "a5", listingId: "j6", applicantId: "u6", stage: "New", appliedAt: "4h", matchScore: 81 },
];

export type MyApplication = {
  id: string;
  listingId: string;
  stage: ApplicantStage;
  appliedAt: string;
  company: string;
  title: string;
  logo: string;
};

export const myApplicationsMock: MyApplication[] = [
  { id: "ma1", listingId: "j2", stage: "Reviewed", appliedAt: "2026-05-28", company: "Atlas AI", title: "ML Infra Intern", logo: "🧠" },
  { id: "ma2", listingId: "j7", stage: "Applied", appliedAt: "2026-06-01", company: "Voltify", title: "Frontend Engineer", logo: "⚡" },
];
