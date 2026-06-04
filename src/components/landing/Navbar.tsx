import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { List, X } from "@phosphor-icons/react";
import { SignInChoiceDialog } from "@/components/landing/SignInChoiceDialog";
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
  /** Landing: full section nav. Page: logo + auth only (gallery, media, etc.). */
  variant?: "landing" | "page";
};

export function Navbar({ variant = "landing" }: NavbarProps) {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isPage = variant === "page";

  const onLanding = location.pathname === "/";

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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || isPage
          ? "bg-zinc-950/85 backdrop-blur-xl border-b border-white/10 shadow-lg"
          : "bg-transparent"
      }`}
    >
      <nav className="container-narrow flex items-center justify-between h-16">
        <Link to="/" onClick={goHomeTop} className="flex items-center gap-2.5 group shrink-0">
          <img
            src="/btc-logo.png"
            alt="Bengaluru Tech Community logo"
            className="h-8 w-8 rounded-md object-cover shadow-glow"
          />
          <span className="text-white font-bold tracking-tight font-display">
            Bengaluru<span className="text-violet-300">Tech</span>
          </span>
        </Link>

        {!isPage && (
          <ul className="hidden lg:flex items-center gap-6">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  to={linkTo(l.href)}
                  onClick={(e) => handleSectionNav(e, l.href)}
                  className="text-sm text-white/70 hover:text-white transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSignInOpen(true)}
            className="text-sm text-white/80 hover:text-white px-3 py-2 transition-colors"
          >
            Login
          </button>
          <Link
            to="/register"
            className="text-sm font-semibold text-white bg-gradient-purple px-4 py-2 rounded-lg shadow-button hover:scale-[1.03] transition-transform"
          >
            Join community
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden text-white p-2"
          aria-label="Toggle menu"
        >
          {open ? <X size={22} aria-hidden /> : <List size={22} aria-hidden />}
        </button>
      </nav>

      {open && (
        <div className="lg:hidden bg-zinc-950/95 backdrop-blur-xl border-t border-white/10">
          <div className="container-narrow py-4 flex flex-col gap-3">
            {links.map((l) => (
              <Link
                key={l.href}
                to={linkTo(l.href)}
                onClick={(e) => {
                  handleSectionNav(e, l.href);
                  if (!l.href.startsWith("#")) setOpen(false);
                }}
                className="text-white/80 py-2"
              >
                {l.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSignInOpen(true);
              }}
              className="text-left text-white/80 py-2"
            >
              Login
            </button>
            <Link
              to="/register"
              onClick={() => setOpen(false)}
              className="mt-2 text-center font-semibold text-white bg-gradient-purple px-4 py-2.5 rounded-lg"
            >
              Join community
            </Link>
          </div>
        </div>
      )}

      <SignInChoiceDialog open={signInOpen} onOpenChange={setSignInOpen} />
    </header>
  );
}
