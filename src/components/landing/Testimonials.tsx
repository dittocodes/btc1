import { Quotes, Star } from "@phosphor-icons/react";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Founder",
    company: "NexaPay",
    avatar: "https://i.pravatar.cc/120?u=priya-sharma-btc",
    quote:
      "BTC's Talent Board surfaced three senior backend engineers in 48 hours — all with 90%+ skill match. We hired from the platform and skipped agency fees entirely.",
  },
  {
    name: "Rahul Verma",
    role: "Staff Eng",
    company: "Razorpay",
    avatar: "https://i.pravatar.cc/120?u=rahul-verma-btc",
    quote:
      "Co-Founder Match connected me with a fintech founder whose vision aligned with mine. The compatibility ring wasn't gimmick — we closed our first sprint in a week.",
  },
  {
    name: "Anita Rao",
    role: "Partner",
    company: "Blume Ventures",
    avatar: "https://i.pravatar.cc/120?u=anita-rao-btc",
    quote:
      "Fund panels with NDA-gated decks are exactly how we want deal flow. I've signed three NDAs this month and every deck was watermarked and traceable.",
  },
  {
    name: "Kabir Mehta",
    role: "Lead Designer",
    company: "Razorpay",
    avatar: "https://i.pravatar.cc/120?u=kabir-mehta-btc",
    quote:
      "The Forum's #design channel is where I find collaborators. Posted a collab gig and had five DMs from verified designers within a day.",
  },
  {
    name: "Arjun Nair",
    role: "Student",
    company: "IIIT-B",
    avatar: "https://i.pravatar.cc/120?u=arjun-nair-btc",
    quote:
      "As a student, Mentorship booking got me a mock interview with an ex-Flipkart VP. Landed my summer internship through a Talent Board listing I saved on BTC.",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="btc-section bg-zinc-50">
      <div className="container-wide">
        <div className="max-w-2xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold tracking-wide uppercase">
            Stories
          </span>
          <h2 className="mt-5 text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight">
            Built by the community, for the community
          </h2>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <figure key={t.name} className="btc-card relative">
              <Quotes size={28} className="text-violet-200 absolute top-5 right-5" aria-hidden />
              <div className="flex items-center gap-0.5 text-amber-600">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} weight="fill" aria-hidden />
                ))}
              </div>
              <blockquote className="mt-3 text-zinc-800 leading-relaxed text-[15px]">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="h-11 w-11 rounded-full object-cover ring-2 ring-violet-100" />
                <div>
                  <div className="font-semibold text-zinc-900 text-sm">{t.name}</div>
                  <div className="text-xs text-zinc-500">
                    {t.role} · {t.company}
                  </div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
