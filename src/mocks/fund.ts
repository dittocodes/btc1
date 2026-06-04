export type Startup = {
  id: string;
  name: string;
  slug: string;
  emoji: string;
  tagline: string;
  sector: string;
  stage: "Pre-seed" | "Seed" | "Series A";
  ask: string;
  valuation: string;
  traction: { mrr: string; growth: string; customers: number };
  founderId: string;
  highlights: string[];
  deckSlides: { title: string; body: string; chart?: number[] }[];
};

export const startups: Startup[] = [
  {
    id: "s1",
    name: "NexaPay",
    slug: "nexapay",
    emoji: "💸",
    tagline: "UPI infrastructure for SMBs across Bharat",
    sector: "Fintech",
    stage: "Seed",
    ask: "₹8 Cr",
    valuation: "₹40 Cr post",
    traction: { mrr: "₹18L", growth: "+38% MoM", customers: 1240 },
    founderId: "u1",
    highlights: ["3 founding engineers from Razorpay", "RBI sandbox approved", "Pilot with HDFC SmartBiz"],
    deckSlides: [
      { title: "Problem", body: "12M Indian SMBs lose 4-8% revenue to payment friction. Existing UPI tooling is built for D2C, not B2B invoicing flows." },
      { title: "Solution", body: "Programmable UPI rails with auto-reconciliation, smart collections, and embedded credit — built API-first for accounting platforms." },
      { title: "Traction", body: "₹18L MRR, growing 38% MoM. 1,240 paying SMBs. NRR 124%.", chart: [4, 6, 9, 12, 15, 18] },
      { title: "Market", body: "₹2.4T TAM in SMB payments. Adjacent ₹800B in working-capital credit unlocked by transaction data." },
      { title: "Team", body: "Priya (CEO, ex-Razorpay PM), Rahul (CTO, ex-Stripe), 8 engineers." },
      { title: "Ask", body: "₹8 Cr seed at ₹40 Cr post. 18 months runway to Series A metrics: ₹1.2 Cr MRR, 5,000 customers." },
    ],
  },
  {
    id: "s2",
    name: "Verdant",
    slug: "verdant",
    emoji: "🌿",
    tagline: "Carbon accounting for Indian manufacturers",
    sector: "ClimateTech",
    stage: "Pre-seed",
    ask: "₹3 Cr",
    valuation: "₹15 Cr post",
    traction: { mrr: "₹4L", growth: "+62% MoM", customers: 28 },
    founderId: "u4",
    highlights: ["BEE empanelled", "12-week deployments", "ISO 14064 certified outputs"],
    deckSlides: [
      { title: "Problem", body: "EU CBAM forces Indian exporters to report Scope 1-3 emissions or lose market access. Manual audits cost ₹40L+." },
      { title: "Solution", body: "Sensor + invoice + ERP integration auto-generates audit-ready emissions ledger in 6 weeks." },
      { title: "Traction", body: "28 customers, ₹4L MRR. 3 enterprise pilots (Tata, Mahindra, Welspun).", chart: [0.5, 1, 1.8, 2.4, 3.2, 4] },
      { title: "Market", body: "62,000 Indian exporters need CBAM compliance by 2026. ₹1,800 Cr TAM." },
      { title: "Team", body: "Anita (CEO, ex-Schneider), Karthik (CTO, IIT-M energy systems)." },
      { title: "Ask", body: "₹3 Cr pre-seed at ₹15 Cr post. 14 months runway to ₹50L MRR." },
    ],
  },
  {
    id: "s3",
    name: "Synapse",
    slug: "synapse",
    emoji: "🧠",
    tagline: "AI agents for clinical documentation",
    sector: "HealthTech",
    stage: "Seed",
    ask: "₹12 Cr",
    valuation: "₹65 Cr post",
    traction: { mrr: "₹26L", growth: "+24% MoM", customers: 312 },
    founderId: "u5",
    highlights: ["FDA 510(k) cleared partner", "Apollo + Manipal contracts", "98.4% transcription accuracy"],
    deckSlides: [
      { title: "Problem", body: "Indian doctors spend 38% of consultation time on EMR data entry. Burnout is rising; care quality drops." },
      { title: "Solution", body: "Ambient listening AI generates SOAP notes, prescriptions, and ICD-10 codes during the visit." },
      { title: "Traction", body: "₹26L MRR. 312 doctors across 14 hospitals. 98.4% accuracy.", chart: [8, 12, 16, 20, 23, 26] },
      { title: "Market", body: "1.4M doctors in India. ₹4,200 Cr TAM at ₹3K/doc/month." },
      { title: "Team", body: "Meera (CEO, ex-Practo), 2 ex-Google AI researchers, 14 engineers." },
      { title: "Ask", body: "₹12 Cr Series A bridge at ₹65 Cr post. 18 months to ₹1.5 Cr MRR." },
    ],
  },
];

export const fundDeals = [
  { stage: "Sourcing", count: 47, color: "indigo" },
  { stage: "Screening", count: 18, color: "amber" },
  { stage: "Diligence", count: 6, color: "primary" },
  { stage: "IC", count: 2, color: "emerald" },
];

export const portfolioCompanies = [
  { name: "Klyma", sector: "ClimateTech", invested: "₹2.5 Cr", multiple: "3.2x", trend: [10, 15, 18, 24, 28, 32] },
  { name: "Lattice Bio", sector: "BioTech", invested: "₹4 Cr", multiple: "2.1x", trend: [10, 12, 14, 17, 19, 21] },
  { name: "Cohort", sector: "EdTech", invested: "₹1.8 Cr", multiple: "5.4x", trend: [10, 18, 28, 38, 46, 54] },
  { name: "Routely", sector: "Logistics", invested: "₹3 Cr", multiple: "1.4x", trend: [10, 11, 13, 12, 14, 14] },
];
