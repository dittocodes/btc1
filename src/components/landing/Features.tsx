import { Link } from "react-router-dom";
import { Suitcase, CalendarBlank, Handshake, Chalkboard, ChatTeardropDots, ArrowRight } from "@phosphor-icons/react";
import { TalentCard } from "@/components/talent/TalentCard";
import { EventCard } from "@/components/events/EventCard";
import { CofounderMatchCard } from "@/components/cofounder/CofounderMatchCard";
import { MentorCard } from "@/components/mentorship/MentorCard";
import { ForumThreadRow } from "@/components/forum/ForumThreadRow";
import { listings } from "@/mocks/jobs";
import { events } from "@/mocks/events";
import { mentors } from "@/mocks/mentors";
import { threads } from "@/mocks/forum";
import { cofounderMatches } from "@/mocks/cofounders";

const previewWrap = (children: React.ReactNode) => (
  <div className="rounded-xl border border-zinc-200 overflow-hidden shadow-lg bg-white scale-[0.8] origin-center">
    {children}
  </div>
);

const features = [
  {
    icon: Suitcase,
    tag: "Talent Board",
    title: "Hire who's built what you need",
    desc: "Jobs, internships, collabs and freelance gigs — every listing AI-matched to skills, intent, and stage.",
    bullets: ["Match score on every card", "Kanban applicant tracking", "Founder-to-engineer DMs"],
    href: "/app/talent",
    cta: "Browse listings",
    preview: (
      <div className="grid gap-3 p-2">
        {listings.slice(0, 3).map((l) => (
          <TalentCard key={l.id} listing={l} showMatch preview />
        ))}
      </div>
    ),
    accent: "#7c3aed",
  },
  {
    icon: CalendarBlank,
    tag: "Events Hub",
    title: "Demo Days, workshops, fireside chats",
    desc: "Discover, host and RSVP. Full event ops baked in — from speaker line-up to ticketing.",
    bullets: ["Speaker avatars + agenda", "Capacity + waitlist", "Free + paid tickets"],
    href: "/app/events",
    cta: "See upcoming",
    preview: (
      <div className="grid gap-3 p-2">
        {events.slice(0, 2).map((e) => (
          <EventCard key={e.id} event={e} preview />
        ))}
      </div>
    ),
    accent: "#4f46e5",
  },
  {
    icon: Handshake,
    tag: "Co-Founder Match",
    title: "Find the partner who's missing",
    desc: "Smart matching across skills, intent, location and stage. From swipe to first coffee in a week.",
    bullets: ["Match-score rings", "Mutual-intent gating", "Coffee → partnership tracker"],
    href: "/app/cofounder",
    cta: "Find your match",
    preview: previewWrap(<CofounderMatchCard match={cofounderMatches[0]} preview />),
    accent: "#db2777",
  },
  {
    icon: Chalkboard,
    tag: "Mentorship",
    title: "Book sessions with people who've done it",
    desc: "200+ vetted mentors. Career advice, code reviews, pitch reviews, mock interviews.",
    bullets: ["Calendar booking", "Outcome notes saved", "First-session guarantee"],
    href: "/app/mentorship",
    cta: "Browse mentors",
    preview: (
      <div className="grid gap-3 p-2">
        {mentors.slice(0, 2).map((m) => (
          <MentorCard key={m.userId} mentor={m} preview />
        ))}
      </div>
    ),
    accent: "#7c3aed",
  },
  {
    icon: ChatTeardropDots,
    tag: "Community Forum",
    title: "Slack meets Reddit, AI-moderated",
    desc: "Topic channels, threaded discussions, upvotes. A private VC-only channel for verified investors.",
    bullets: ["8 default channels", "AI spam moderation", "VC-only #vc-circle"],
    href: "/app/forum",
    cta: "Join the conversation",
    preview: (
      <div className="divide-y divide-zinc-100">
        {threads.slice(0, 3).map((t) => (
          <ForumThreadRow key={t.id} thread={t} preview />
        ))}
      </div>
    ),
    accent: "#52525b",
  },
];

const Features = () => {
  return (
    <section id="features" className="btc-section bg-white">
      <div className="container-wide">
        <div className="max-w-2xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold tracking-wide uppercase">
            The Platform
          </span>
          <h2 className="mt-5 text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight">Every tool. One platform.</h2>
          <p className="mt-4 text-lg text-zinc-600">Built from real components — not screenshots. This is exactly what you&apos;ll use inside.</p>
        </div>

        <div className="mt-20 space-y-24 md:space-y-32">
          {features.map((f, i) => {
            const Icon = f.icon;
            const reverse = i % 2 === 1;
            return (
              <div
                key={f.title}
                className={`grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}
              >
                <div>
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                    style={{ backgroundColor: `${f.accent}18`, color: f.accent }}
                  >
                    <Icon size={14} weight="regular" aria-hidden /> {f.tag}
                  </div>
                  <h3 className="mt-4 text-2xl md:text-4xl font-bold text-zinc-900 tracking-tight">{f.title}</h3>
                  <p className="mt-4 text-base md:text-lg text-zinc-600 leading-relaxed">{f.desc}</p>
                  <ul className="mt-6 space-y-2">
                    {f.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm text-zinc-800">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 bg-violet-600" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <Link to={f.href} className="mt-7 inline-flex items-center gap-1.5 font-semibold text-sm text-violet-600 group">
                    {f.cta}
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                <div className="relative max-w-md mx-auto w-full">{f.preview}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
