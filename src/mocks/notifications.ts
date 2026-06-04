export type Notification = {
  id: string;
  type: "match" | "message" | "event" | "application" | "endorsement" | "system";
  title: string;
  body: string;
  time: string;
  unread: boolean;
  actorId?: string;
};

export const notifications: Notification[] = [
  { id: "n1", type: "match", title: "New 94% co-founder match", body: "Rahul Verma matches what you're looking for.", time: "12m", unread: true, actorId: "u2" },
  { id: "n2", type: "application", title: "New applicant for Founding Backend Engineer", body: "Rahul Verma applied — strong OSS portfolio.", time: "1h", unread: true, actorId: "u2" },
  { id: "n3", type: "endorsement", title: "Anita Rao endorsed your fundraising skills", body: "\"Priya is exceptionally coachable...\"", time: "3h", unread: true, actorId: "u3" },
  { id: "n4", type: "event", title: "Demo Day #7 is in 14 days", body: "284 of 350 spots filled.", time: "5h", unread: false },
  { id: "n5", type: "message", title: "Meera Iyer replied in office-hours", body: "\"Send me your org chart by Friday.\"", time: "1d", unread: false, actorId: "u5" },
  { id: "n6", type: "system", title: "Your verification was approved ✓", body: "You now have a verified badge.", time: "2d", unread: false },
  { id: "n7", type: "match", title: "New 88% co-founder match", body: "Kabir Mehta (Designer) matches your hiring intent.", time: "20m", unread: true, actorId: "u4" },
  { id: "n8", type: "event", title: "Founder Fireside: Neha Reddy", body: "RSVP open — 96 of 140 spots filled.", time: "2h", unread: true, actorId: "u15" },
  { id: "n9", type: "message", title: "Anita Rao replied to your pitch", body: "\"Loved the deck. Let's set up a 30-min next week.\"", time: "3h", unread: true, actorId: "u3" },
  { id: "n10", type: "application", title: "New applicant for Growth Intern", body: "Tara Pillai applied — strong UX research portfolio.", time: "4h", unread: false, actorId: "u14" },
  { id: "n11", type: "endorsement", title: "Meera Iyer endorsed your eng-leadership skills", body: "\"Priya's eng hires are top-decile.\"", time: "8h", unread: false, actorId: "u5" },
  { id: "n12", type: "event", title: "Climate Hack Bengaluru in 21 days", body: "312 of 400 registered. Mentors confirmed.", time: "10h", unread: false, actorId: "u4" },
  { id: "n13", type: "system", title: "Weekly digest is ready", body: "12 new threads, 4 events, 8 jobs matched to you.", time: "12h", unread: false },
  { id: "n14", type: "match", title: "Mentor match: Aisha Khan", body: "92% — Product Discovery + 0→1.", time: "1d", unread: false, actorId: "u12" },
  { id: "n15", type: "application", title: "Status update: Senior Product Designer at Cred", body: "Moved to Interview round.", time: "1d", unread: false },
  { id: "n16", type: "message", title: "Kabir Mehta sent you a brief", body: "\"Reposting the brand brief — small tweaks.\"", time: "2d", unread: false, actorId: "u4" },
];
