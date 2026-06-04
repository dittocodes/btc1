import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { ALL_POSTS, findPostBySlug } from "@/data/mediaPosts";

function getArticleBody(slug: string): string {
  return `
This is the full article content for the post with slug "${slug}".

## Introduction

Bengaluru has always been more than just a city with good weather and traffic problems. It is the place where India's technology ambitions have been proven, tested, funded, and shipped to the world. From the early days of Texas Instruments setting up their first overseas R&D lab here in 1984, to the unicorn factories of the 2010s, to the AI infrastructure labs being built right now in Electronic City — the city keeps reinventing its relationship with technology.

## The Numbers Behind the Story

As of 2026, Bengaluru hosts more tech workers per square kilometer than any other city in Asia outside of Singapore. The BTC community survey of 2,400 members painted a vivid picture of who these people are, what they build, and what they need.

### Key Findings

**Compensation is rising faster than cost-of-living.** The median total compensation for a senior engineer in Bengaluru crossed ₹45 LPA in 2025 — up from ₹32 LPA in 2022. Senior engineers with AI/ML specializations are commanding ₹60-80 LPA at Series B and later-stage companies.

**Remote work is settling into a hybrid equilibrium.** After years of full-remote policies, 64% of Bengaluru tech workers now prefer a 2-3 day hybrid arrangement. Pure remote dropped from 45% in 2023 to 28% in 2026.

**The talent pipeline is broadening.** For the first time, more than 30% of BTC's developer members did not graduate from a tier-1 engineering college. Self-taught engineers, bootcamp graduates, and career-switchers make up a growing share of Bengaluru's tech workforce.

## What This Means for the Community

BTC was built precisely because these shifts are happening. The traditional paths — get into IIT, join a big company, maybe start a company later — are being disrupted by distributed learning, global remote opportunities, and a startup ecosystem that now has enough density to sustain itself on local talent and capital.

## Conclusion

The data tells us that Bengaluru's tech ecosystem is not just surviving — it is accelerating. And BTC exists to make sure that acceleration is distributed as widely as possible across founders, engineers, investors, and the next generation of builders who don't yet have the connections to find each other.

If you're building something in Bengaluru, or you want to, join the community and be part of what comes next.
  `.trim();
}

function parseContent(text: string) {
  return text.split("\n\n").map((block, i) => {
    if (block.startsWith("## ")) {
      return (
        <h2 key={i} className="text-white font-bold text-2xl mt-10 mb-4" style={{ fontFamily: "Space Grotesk" }}>
          {block.slice(3)}
        </h2>
      );
    }
    if (block.startsWith("### ")) {
      return (
        <h3 key={i} className="text-white font-semibold text-xl mt-8 mb-3" style={{ fontFamily: "Space Grotesk" }}>
          {block.slice(4)}
        </h3>
      );
    }
    if (block.startsWith("**") && block.endsWith("**")) {
      const cleaned = block.slice(2, -2);
      const parts = cleaned.split("**");
      return (
        <p key={i} className="text-zinc-300 leading-relaxed mb-4 text-lg">
          {parts.map((p, j) =>
            j % 2 === 0 ? p : (
              <strong key={j} className="text-white font-semibold">
                {p}
              </strong>
            )
          )}
        </p>
      );
    }
    const boldParts = block.split(/\*\*(.*?)\*\*/g);
    return (
      <p key={i} className="text-zinc-400 leading-relaxed mb-5 text-lg" style={{ lineHeight: 1.8 }}>
        {boldParts.map((part, j) =>
          j % 2 === 1 ? (
            <strong key={j} className="text-white font-semibold">
              {part}
            </strong>
          ) : (
            part
          )
        )}
      </p>
    );
  });
}

export default function MediaPost() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const post = slug ? findPostBySlug(slug) : undefined;
  const related = ALL_POSTS.filter((p) => p.slug !== slug).slice(0, 3);

  if (!post) {
    return (
      <div style={{ background: "#0a0a0a", minHeight: "100vh" }}>
        <Navbar />
        <div className="max-w-4xl mx-auto px-6 pt-32 pb-24 text-center">
          <h1 className="text-white font-black text-3xl mb-4" style={{ fontFamily: "Space Grotesk" }}>
            Story not found
          </h1>
          <p className="text-zinc-500 mb-8">This article may have moved or does not exist.</p>
          <Link to="/media" className="text-violet-400 font-semibold hover:text-violet-300">
            ← Back to all stories
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const articleBody = getArticleBody(slug || "");

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh" }}>
      <Navbar />

      <section className="pt-24 pb-0">
        <div className="max-w-4xl mx-auto px-6 mb-8">
          <button
            onClick={() => navigate("/media")}
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-sm font-medium"
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Media
          </button>
        </div>

        <div className="max-w-4xl mx-auto px-6 mb-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="flex items-center gap-3 mb-5">
              <span
                className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: post.accentColor + "cc" }}
              >
                {post.category}
              </span>
              <span className="text-zinc-500 text-sm">{post.readTime}</span>
              <span className="text-zinc-700">·</span>
              <span className="text-zinc-500 text-sm">{post.date}</span>
            </div>

            <h1
              className="font-black text-white leading-tight mb-6"
              style={{ fontFamily: "Space Grotesk", fontSize: "clamp(28px, 4.5vw, 52px)" }}
            >
              {post.title}
            </h1>

            <p className="text-zinc-400 text-xl leading-relaxed mb-8 max-w-3xl">{post.description}</p>

            <div className="flex items-center gap-3 py-5 border-t border-b border-white/8">
              <img
                src="https://i.pravatar.cc/48?u=btc-editorial"
                alt="Author"
                className="w-12 h-12 rounded-full"
              />
              <div>
                <p className="text-white font-semibold text-sm">BTC Editorial Team</p>
                <p className="text-zinc-500 text-xs">BengaluruTech Community</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  className="px-4 py-2 rounded-lg border border-white/10 text-white/60 hover:text-white hover:border-white/30 text-xs font-medium transition-all"
                >
                  Share
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="max-w-5xl mx-auto px-6 mb-12">
          <div className="rounded-2xl overflow-hidden" style={{ height: "clamp(300px, 45vw, 520px)" }}>
            <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      <article className="max-w-3xl mx-auto px-6 pb-20">{parseContent(articleBody)}</article>

      <div className="max-w-3xl mx-auto px-6 pb-8">
        <div className="flex flex-wrap gap-2 pt-8 border-t border-white/8">
          {["bengaluru", "tech-community", post.category.toLowerCase().replace(/\s+/g, "-"), "2026"].map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-xs font-medium"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-6 py-16 border-t border-white/5">
        <h2 className="font-black text-white mb-8" style={{ fontFamily: "Space Grotesk", fontSize: 32 }}>
          More from BTC
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {related.map((p, i) => (
            <motion.article
              key={p.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0, transition: { delay: i * 0.1 } }}
            >
              <Link
                to={`/media/${p.slug}`}
                className="block rounded-xl overflow-hidden border border-white/8 hover:border-violet-400/30 transition-all duration-300 group"
                style={{ background: "rgba(255,255,255,0.02)" }}
              >
                <div className="overflow-hidden h-40">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: p.accentColor }}>
                    {p.category}
                  </span>
                  <h3
                    className="text-white font-bold mt-2 mb-1 leading-snug text-base group-hover:text-violet-300 transition-colors"
                    style={{ fontFamily: "Space Grotesk" }}
                  >
                    {p.title}
                  </h3>
                  <p className="text-zinc-500 text-xs">
                    {p.readTime} · {p.date}
                  </p>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
