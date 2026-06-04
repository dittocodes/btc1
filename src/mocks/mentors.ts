export type Mentor = {
  userId: string;
  expertise: string[];
  pricePerHour: number;
  rating: number;
  sessions: number;
  bio: string;
  availability: string[];
  responseTime: string;
};

export const mentors: Mentor[] = [
  {
    userId: "u5",
    expertise: ["Eng Leadership", "Org Design", "Scaling 10→500"],
    pricePerHour: 15000,
    rating: 4.9,
    sessions: 184,
    bio: "Ex-VP Eng at Flipkart. Will tell you the truth about your org chart.",
    availability: ["Mon", "Wed", "Fri"],
    responseTime: "< 4 hours",
  },
  {
    userId: "u3",
    expertise: ["Fundraising", "Pitch Strategy", "Term Sheets"],
    pricePerHour: 12000,
    rating: 4.8,
    sessions: 92,
    bio: "Partner at Blume. 50+ checks deployed. Free for pre-seed.",
    availability: ["Tue", "Thu"],
    responseTime: "< 24 hours",
  },
  {
    userId: "u1",
    expertise: ["Fintech 0→1", "Product-Market Fit", "Hiring"],
    pricePerHour: 8000,
    rating: 4.95,
    sessions: 41,
    bio: "Building NexaPay. Will share every mistake I've made.",
    availability: ["Sat"],
    responseTime: "< 12 hours",
  },
  {
    userId: "u12",
    expertise: ["Product Discovery", "MVP in 90 days", "Hiring PMs"],
    pricePerHour: 14000,
    rating: 4.95,
    sessions: 142,
    bio: "Ex-Director Product at Swiggy. 80+ founders shipped under my watch.",
    availability: ["Mon", "Tue", "Fri"],
    responseTime: "< 6 hours",
  },
  {
    userId: "u13",
    expertise: ["Growth Loops", "Paid Acquisition", "Lifecycle"],
    pricePerHour: 11000,
    rating: 4.85,
    sessions: 98,
    bio: "Ran growth at Dunzo + Cred. Pragmatic, no fluff, actual benchmarks.",
    availability: ["Wed", "Thu", "Sat"],
    responseTime: "< 8 hours",
  },
  {
    userId: "u16",
    expertise: ["LLM Engineering", "Distributed Training", "Indic NLP"],
    pricePerHour: 18000,
    rating: 4.9,
    sessions: 24,
    bio: "Principal ML at Sarvam. Will tell you which moats are fake.",
    availability: ["Sun"],
    responseTime: "< 24 hours",
  },
  {
    userId: "u9",
    expertise: ["iOS Architecture", "Mobile 0→1", "App Store ASO"],
    pricePerHour: 9000,
    rating: 4.8,
    sessions: 36,
    bio: "10y Swift. PhonePe scale. Reviews your codebase, not your pitch.",
    availability: ["Tue", "Thu"],
    responseTime: "< 12 hours",
  },
];
