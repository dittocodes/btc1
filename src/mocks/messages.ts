export type Message = {
  id: string;
  fromId: string;
  text: string;
  time: string;
  mine?: boolean;
};

export type Conversation = {
  id: string;
  withId: string; // other user
  lastTime: string;
  unread: number;
  preview: string;
  context?: string; // e.g. "From: Founding Backend Engineer"
  messages: Message[];
};

export const conversations: Conversation[] = [
  {
    id: "conv1",
    withId: "u2",
    lastTime: "12m",
    unread: 2,
    preview: "Sounds good — sharing the take-home now.",
    context: "Founding Backend Engineer · NexaPay",
    messages: [
      { id: "m1", fromId: "u1", text: "Hey Rahul — thanks for applying. Loved your EdgeQueue work.", time: "Yesterday 3:14 PM", mine: true },
      { id: "m2", fromId: "u2", text: "Appreciate it! Happy to walk through architecture decisions.", time: "Yesterday 3:22 PM" },
      { id: "m3", fromId: "u1", text: "Want to do a paid take-home this week? 8 hrs, ₹15k.", time: "Yesterday 4:01 PM", mine: true },
      { id: "m4", fromId: "u2", text: "Sounds good — sharing the take-home now.", time: "12m ago" },
    ],
  },
  {
    id: "conv2",
    withId: "u5",
    lastTime: "1h",
    unread: 0,
    preview: "Send me your org chart by Friday.",
    context: "Mentorship · Office Hours",
    messages: [
      { id: "m1", fromId: "u5", text: "Glad we connected at office hours yesterday.", time: "1h ago" },
      { id: "m2", fromId: "u5", text: "Send me your org chart by Friday.", time: "1h ago" },
    ],
  },
  {
    id: "conv3",
    withId: "u3",
    lastTime: "3h",
    unread: 1,
    preview: "Loved the deck. Let's set up a 30-min next week.",
    context: "Fund · NexaPay pitch",
    messages: [
      { id: "m1", fromId: "u1", text: "Hi Anita — sharing our updated deck for review.", time: "Yesterday", mine: true },
      { id: "m2", fromId: "u3", text: "Loved the deck. Let's set up a 30-min next week.", time: "3h ago" },
    ],
  },
  {
    id: "conv4",
    withId: "u4",
    lastTime: "2d",
    unread: 0,
    preview: "Reposting the brand brief — small tweaks.",
    context: "Co-founder match · 88%",
    messages: [
      { id: "m1", fromId: "u4", text: "Coffee Saturday? Cubbon Park area works for me.", time: "3d ago" },
      { id: "m2", fromId: "u1", text: "Done — see you 10am at Third Wave.", time: "3d ago", mine: true },
      { id: "m3", fromId: "u4", text: "Reposting the brand brief — small tweaks.", time: "2d ago" },
    ],
  },
];
