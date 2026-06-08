import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { List, X } from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";
import { scrollToSection } from "@/lib/scrollToSection";

const links = [
  { href: "#about", label: "About" },
  { href: "#who-we-are", label: "Community" },
  { href: "#timeline", label: "Why Bengaluru" },
  { href: "#what-we-do", label: "Platform" },
  { href: "#events-agenda", label: "Events" },
  { href: "/media", label: "Stories" },
  { href: "/gallery", label: "Gallery" },
];

function linkTo(href: string) {
  return href.startsWith("/") ? href : `/${href}`;
}

type NavbarProps = {
  variant?: "landing" | "page";
};

export function Navbar({ variant = "landing" }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isPage = variant === "page";
  const onLanding = location.pathname === "/";

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const goHomeTop = (e: React.MouseEvent) => {
    if (onLanding) {
      e.preventDefault();
      window.history.pushState(null, "", "/");
      if (window.__btcLenis) {
        window.__btcLenis.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      }
    }
  };

  const handleSectionNav = (e: React.MouseEvent, href: string) => {
    if (!href.startsWith("#") || !onLanding) return;
    e.preventDefault();
    window.history.pushState(null, "", href);
    scrollToSection(href);
    setOpen(false);
  };

  const goLogin = () => {
    setOpen(false);
    navigate("/login");
  };

  return (
    <header
      className={`fixed top-0 z-50 w-full ${
        open ? "bg-zinc-950" : "bg-zinc-950 md:bg-black/40 md:backdrop-blur-xl"
      }`}
      style={
        open
          ? undefined
          : {
              WebkitBackdropFilter: "blur(20px)",
            }
      }
    >
      <nav className="container-narrow relative flex h-[52px] items-center justify-between md:h-14">
        <Link
          to="/"
          onClick={goHomeTop}
          className="group relative z-10 flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600">
            <span className="font-display text-xs font-bold text-white">BT</span>
          </div>
          <span className="font-display text-xs font-semibold leading-tight text-white sm:text-sm md:text-base">
            Bengaluru Tech Community
          </span>
        </Link>

        {!isPage && (
          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  to={linkTo(l.href)}
                  onClick={(e) => handleSectionNav(e, l.href)}
                  className="font-sans text-sm font-medium text-white/70 transition hover:text-white"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="relative z-10 hidden items-center gap-4 md:flex">
          <button
            type="button"
            onClick={goLogin}
            className="font-sans text-sm text-white/70 transition hover:text-white"
          >
            Login
          </button>
          <Link
            to="/register"
            className="rounded-full bg-violet-600 px-5 py-2 font-sans text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            Join Community
          </Link>
        </div>

        <div className="relative z-10 flex items-center gap-2 md:hidden">
          <Link
            to="/register"
            className="rounded-full bg-violet-600 px-3 py-1.5 font-sans text-xs font-semibold text-white transition hover:bg-violet-700"
          >
            Join Community
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="landing-tap flex items-center justify-center p-2 text-white"
            aria-label="Open menu"
          >
            <List size={22} aria-hidden />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: -8 }}
            animate={{ y: 0 }}
            exit={{ y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[60] flex flex-col bg-zinc-950 md:hidden"
            style={{ backgroundColor: "#09090b" }}
          >
            <div className="flex h-[52px] items-center justify-end px-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="landing-tap flex items-center justify-center text-white"
                aria-label="Close menu"
              >
                <X size={22} aria-hidden />
              </button>
            </div>

            <nav className="flex flex-1 flex-col">
              {links.map((l) => (
                <Link
                  key={l.href}
                  to={linkTo(l.href)}
                  onClick={(e) => {
                    handleSectionNav(e, l.href);
                    if (!l.href.startsWith("#")) setOpen(false);
                  }}
                  className="border-b border-zinc-800 py-4 text-center font-sans text-xl font-semibold text-white transition hover:text-violet-300"
                >
                  {l.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={goLogin}
                className="border-b border-zinc-800 py-4 text-center font-sans text-xl font-semibold text-white/80 transition hover:text-white"
              >
                Login
              </button>
              <div className="px-4 py-6">
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="landing-tap flex w-full items-center justify-center rounded-full bg-violet-600 py-3 text-center font-sans text-sm font-semibold text-white transition hover:bg-violet-700"
                >
                  Join Community
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
