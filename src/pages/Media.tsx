import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { ALL_POSTS } from "@/data/mediaPosts";

const CATEGORIES = [
  "All",
  "Technology",
  "Events",
  "Founder Stories",
  "Research",
  "Community",
  "Tutorials",
  "Opinion",
];

export default function Media() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(
    () =>
      ALL_POSTS.filter((p) => {
        const matchCat = activeCategory === "All" || p.category === activeCategory;
        const matchSearch =
          !searchQuery ||
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCat && matchSearch;
      }),
    [activeCategory, searchQuery]
  );

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh" }}>
      <Navbar />

      <section className="pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 rounded-full bg-violet-400" />
              <span className="text-violet-400 text-sm font-semibold uppercase tracking-widest">Media</span>
            </div>
            <h1
              className="font-black text-white leading-none mb-4"
              style={{ fontFamily: "Space Grotesk", fontSize: "clamp(48px, 8vw, 96px)" }}
            >
              Stories &amp; Insights
            </h1>
            <p className="text-zinc-400 text-xl max-w-2xl">
              Founder stories, technical deep-dives, event recaps, and research from inside Bengaluru&apos;s tech
              ecosystem.
            </p>
          </motion.div>
        </div>
      </section>

      <div
        className="sticky top-0 z-40 px-6 py-4 border-b border-white/5"
        style={{ background: "rgba(10,10,10,0.95)", backdropFilter: "blur(20px)" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <motion.button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200"
                style={{
                  backgroundColor: activeCategory === cat ? "white" : "rgba(255,255,255,0.07)",
                  color: activeCategory === cat ? "#0a0a0a" : "rgba(255,255,255,0.5)",
                  border: activeCategory === cat ? "none" : "1px solid rgba(255,255,255,0.1)",
                }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {cat}
              </motion.button>
            ))}
          </div>

          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search stories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-full text-sm bg-white/5 border border-white/10 text-white placeholder:text-zinc-600 focus:border-violet-500 focus:bg-white/8 focus:outline-none transition-all w-56"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <p className="text-zinc-600 text-sm mb-8">{filtered.length} stories</p>

        <AnimatePresence mode="popLayout">
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" layout>
            {filtered.map((post, i) => (
              <motion.article
                key={post.slug}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Link
                  to={`/media/${post.slug}`}
                  className="block rounded-2xl overflow-hidden border border-white/8 hover:border-violet-400/30 transition-all duration-300 group h-full"
                  style={{ background: "rgba(255,255,255,0.03)" }}
                >
                  <div className="relative overflow-hidden" style={{ height: 220 }}>
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: "linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.4) 100%)",
                      }}
                    />
                    <span
                      className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white"
                      style={{ backgroundColor: post.accentColor + "dd" }}
                    >
                      {post.category}
                    </span>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <h2
                      className="font-bold text-white mb-3 leading-snug group-hover:text-violet-300 transition-colors duration-200"
                      style={{ fontFamily: "Space Grotesk", fontSize: 18 }}
                    >
                      {post.title}
                    </h2>

                    <p className="text-zinc-500 text-sm leading-relaxed mb-6 line-clamp-3 flex-1">
                      {post.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-white/8">
                      <div className="flex items-center gap-3">
                        <span className="text-zinc-600 text-xs">{post.date}</span>
                        <span className="text-zinc-700 text-xs">·</span>
                        <span className="text-zinc-600 text-xs">{post.readTime}</span>
                      </div>
                      <span className="text-violet-400 text-sm font-semibold group-hover:gap-2 flex items-center gap-1.5 transition-all duration-200">
                        Read More
                        <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-24">
            <div className="text-zinc-700 text-5xl mb-4">◎</div>
            <h3 className="text-white font-bold text-xl mb-2">No stories found</h3>
            <p className="text-zinc-500">Try a different category or search term.</p>
            <button
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="mt-6 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
