export type MediaPost = {
  slug: string;
  category: string;
  title: string;
  description: string;
  readTime: string;
  date: string;
  image: string;
  accentColor: string;
};

export const MEDIA_POSTS: MediaPost[] = [
  {
    slug: "bengaluru-ai-revolution-2026",
    category: "Technology",
    title: "Bengaluru's AI Revolution: How the City Became India's LLM Capital",
    description:
      "From GPU clusters in Whitefield to foundation model startups in Koramangala — how Bengaluru engineers are building the infrastructure of the AI era.",
    readTime: "8 min read",
    date: "May 28, 2026",
    image: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=1200&h=700&fit=crop",
    accentColor: "#7C3AED",
  },
  {
    slug: "btc-demo-day-7-recap",
    category: "Events",
    title: "Demo Day #7 Recap: 10 Startups, 5 VCs, ₹12Cr in Meetings Scheduled",
    description:
      "A behind-the-scenes look at what happened when Bengaluru's most ambitious founders took the stage at 91Springboard in front of Accel, Blume, and Sequoia partners.",
    readTime: "6 min read",
    date: "May 15, 2026",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=700&fit=crop",
    accentColor: "#059669",
  },
  {
    slug: "founder-story-nexapay",
    category: "Founder Stories",
    title: "From IIIT-B to ₹3Cr Seed: Priya Sharma on Building NexaPay Without Connections",
    description:
      "She had no VC network, no IIT pedigree, and no co-founder. Here's how a BTC community match and a cold Forum post changed everything for NexaPay.",
    readTime: "10 min read",
    date: "May 8, 2026",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1200&h=700&fit=crop",
    accentColor: "#DB2777",
  },
  {
    slug: "bengaluru-developer-salary-report-2026",
    category: "Research",
    title: "Bengaluru Developer Salary Report 2026: What Builders Are Actually Earning",
    description:
      "We surveyed 2,400 BTC members. The data on compensation, equity, remote work, and job satisfaction across every engineering level is here — no paywalls.",
    readTime: "12 min read",
    date: "April 30, 2026",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=700&fit=crop",
    accentColor: "#0891B2",
  },
  {
    slug: "mentorship-program-impact-2025",
    category: "Community",
    title: "200 Mentorship Sessions Later: What We Learned About How Bengaluru Builders Grow",
    description:
      "A deep-dive into the patterns across 200 BTC mentorship sessions. Which skills are most requested? Which mentor-mentee pairings produce the best outcomes?",
    readTime: "7 min read",
    date: "April 20, 2026",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=700&fit=crop",
    accentColor: "#D97706",
  },
];

const EXTENDED_POSTS: MediaPost[] = [
  {
    slug: "top-10-dev-tools-bengaluru-2026",
    category: "Technology",
    title: "The 10 Dev Tools Every Bengaluru Engineer Swears By in 2026",
    description:
      "From AI coding assistants to local deployment workflows — the tools that real Bengaluru engineers actually use, according to our 2,400-member survey.",
    readTime: "5 min read",
    date: "April 10, 2026",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&h=400&fit=crop",
    accentColor: "#7C3AED",
  },
  {
    slug: "investor-roundtable-qa",
    category: "Events",
    title: "Q&A: What Bengaluru VCs Are Actually Looking for in 2026 Seed Deals",
    description:
      "We put your questions to 5 active seed investors in Bengaluru. Here's what they said about traction, team, and why they keep passing on certain deals.",
    readTime: "9 min read",
    date: "March 28, 2026",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=400&fit=crop",
    accentColor: "#059669",
  },
  {
    slug: "open-source-bengaluru-builders",
    category: "Community",
    title: "Meet the 7 Bengaluru Engineers Building Open Source Tools the World Uses",
    description:
      "From a database proxy to a design token system — seven community members whose GitHub repos have more stars than their Twitter followers.",
    readTime: "7 min read",
    date: "March 15, 2026",
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&h=400&fit=crop",
    accentColor: "#0891B2",
  },
  {
    slug: "how-to-raise-seed-bengaluru",
    category: "Research",
    title: "How to Raise a Seed Round in Bengaluru: The Complete 2026 Playbook",
    description:
      "Based on interviews with 40 founders who raised between ₹75L and ₹5Cr in the last 12 months. Every step, every mistake, and every template included.",
    readTime: "15 min read",
    date: "March 5, 2026",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop",
    accentColor: "#D97706",
  },
  {
    slug: "btc-hackathon-climate-recap",
    category: "Events",
    title: "ClimateTech Hackathon Recap: 24 Teams, 48 Hours, 3 Startups Born",
    description:
      "What happened when 120 BTC members locked themselves in a room for 48 hours with one brief: solve something real for India's climate crisis.",
    readTime: "6 min read",
    date: "February 20, 2026",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop",
    accentColor: "#059669",
  },
  {
    slug: "student-to-engineer-btc",
    category: "Founder Stories",
    title: "How Aisha Fernandez Went from Self-Taught Student to Staff Engineer in 18 Months",
    description:
      "Three BTC mentorship sessions, two referrals, one job offer. Aisha's story is the kind of trajectory that happens when the right community finds you at the right time.",
    readTime: "8 min read",
    date: "February 8, 2026",
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=600&h=400&fit=crop",
    accentColor: "#DB2777",
  },
];

export const ALL_POSTS: MediaPost[] = [...MEDIA_POSTS, ...EXTENDED_POSTS];

export function findPostBySlug(slug: string): MediaPost | undefined {
  return ALL_POSTS.find((p) => p.slug === slug);
}
