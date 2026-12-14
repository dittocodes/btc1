export type CofounderMatch = {
  id?: string;
  userId: string;
  score: number;
  youBring: string[];
  theyBring: string[];
  sharedInterests: string[];
  status: "new" | "viewed" | "connected";
};

export const cofounderMatches: CofounderMatch[] = [
  {
    userId: "u2",
    score: 94,
    youBring: ["Product strategy", "Fintech network", "Fundraising"],
    theyBring: ["Backend systems", "OSS credibility", "Speed of execution"],
    sharedInterests: ["Fintech", "Developer tools", "Bengaluru"],
    status: "new",
  },
  {
    userId: "u4",
    score: 86,
    youBring: ["Product vision", "Investor access"],
    theyBring: ["Brand & design", "Customer empathy", "Storytelling"],
    sharedInterests: ["Fintech", "Climate", "Design-led"],
    status: "viewed",
  },
  {
    userId: "u6",
    score: 71,
    youBring: ["Mentorship", "Distribution"],
    theyBring: ["Energy", "ML/AI chops", "Hackathon wins"],
    sharedInterests: ["AI", "Indian tech"],
    status: "new",
  },
];
