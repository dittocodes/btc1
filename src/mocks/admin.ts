import { getUser } from "./users";

export const adminStats = [
  { label: "Total members", value: 12_487, delta: "+8.2%", trend: [10200, 10650, 11100, 11420, 11900, 12200, 12487] },
  { label: "Active this week", value: 4_812, delta: "+12.4%", trend: [3800, 4000, 4150, 4350, 4500, 4720, 4812] },
  { label: "Pending approvals", value: 38, delta: "-14%", trend: [56, 62, 51, 48, 44, 41, 38] },
  { label: "Demo Day RSVPs", value: 284, delta: "+19%", trend: [180, 200, 220, 240, 256, 270, 284] },
];

export const signupsByDay = [
  { day: "Mon", signups: 142, approved: 128 },
  { day: "Tue", signups: 168, approved: 154 },
  { day: "Wed", signups: 196, approved: 182 },
  { day: "Thu", signups: 184, approved: 171 },
  { day: "Fri", signups: 220, approved: 208 },
  { day: "Sat", signups: 96, approved: 88 },
  { day: "Sun", signups: 72, approved: 64 },
];

export const moduleEngagement = [
  { module: "Talent", sessions: 4820 },
  { module: "Events", sessions: 3640 },
  { module: "Forum", sessions: 6210 },
  { module: "Cofounder", sessions: 2480 },
  { module: "Mentorship", sessions: 1920 },
  { module: "Marketplace", sessions: 1340 },
];

export type ApprovalKind = "member" | "event" | "listing" | "startup" | "report" | "contact";
export type Approval = {
  id: string;
  kind: ApprovalKind;
  title: string;
  submittedBy: string;
  submittedAt: string;
  preview: string;
  flagged?: string;
};

export const approvals: Approval[] = [
  { id: "a1", kind: "member", title: "Aakash Mehta · Founder, Loomly", submittedBy: "u2", submittedAt: "12m", preview: "Building social-commerce SaaS. Ex-Meesho. IIT-D '20." },
  { id: "a2", kind: "event", title: "Bengaluru AI Builders Meetup #3", submittedBy: "u3", submittedAt: "34m", preview: "200-seat in-person, 28 Mar at 91springboard. Free." },
  { id: "a3", kind: "startup", title: "Verdant — Pre-seed application", submittedBy: "u4", submittedAt: "1h", preview: "₹3 Cr ask · ClimateTech · 28 paying customers", flagged: "Deck missing financials slide" },
  { id: "a4", kind: "listing", title: "Senior iOS Engineer at Cohort", submittedBy: "u5", submittedAt: "2h", preview: "Full-time · ₹40-55L · Bengaluru/Remote" },
  { id: "a5", kind: "report", title: "Reported post in #fundraising", submittedBy: "u6", submittedAt: "3h", preview: "User flagged for self-promotion against community rules.", flagged: "3 reports" },
  { id: "a6", kind: "member", title: "Dev Singh · Designer", submittedBy: "u4", submittedAt: "4h", preview: "Brand designer, 8 yrs at agencies. Open to collabs." },
  { id: "a7", kind: "listing", title: "Marketing Internship at NexaPay", submittedBy: "u1", submittedAt: "5h", preview: "Internship · ₹25K/mo · 6 months · Bengaluru" },
  { id: "a8", kind: "event", title: "Founder Office Hours — weekly", submittedBy: "u5", submittedAt: "6h", preview: "Recurring Thursdays 5pm. Online. Free." },
];

export const adminActivity = [
  { actor: "u3", action: "approved member", target: "Riya Kapoor", time: "8m" },
  { actor: "u1", action: "rejected listing", target: "Crypto Trading Bot", time: "23m" },
  { actor: "u3", action: "approved event", target: "Design Systems Workshop", time: "1h" },
  { actor: "u1", action: "verified startup", target: "Synapse Health", time: "2h" },
  { actor: "u3", action: "warned member", target: "for spam in #marketing", time: "4h" },
];

export function approvalActor(id: string) {
  return getUser(id);
}
