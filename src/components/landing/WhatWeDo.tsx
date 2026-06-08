import { useNavigate } from "react-router-dom";
import { WireframeGlobe } from "@/components/landing/WireframeGlobe";
import { PLATFORM_IMAGES } from "@/data/platformImages";
import { scrollToSection } from "@/lib/scrollToSection";

/** Site primary — hsl(262 83% 58%) */
const THEME = {
  primary: "#7C3AED",
  primaryDeep: "#5B21B6",
  primaryLight: "#EDE9FE",
  onPrimary: "#FFFFFF",
  onLight: "#4C1D95",
} as const;

const ARCH_RADIUS = "clamp(3rem, 8vw, 6.5rem)";

function CoverImage({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      className="absolute inset-0 h-full w-full object-cover"
      loading="lazy"
      decoding="async"
    />
  );
}

export function WhatWeDo() {
  const navigate = useNavigate();

  const goEvents = () => {
    if (scrollToSection("events-agenda")) return;
    document.getElementById("events-agenda")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="what-we-do"
      className="scroll-mt-20 bg-white px-4 py-12 md:px-6 md:py-20 lg:px-8"
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 md:gap-8">
        {/* Headline */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-16">
          <h2
            className="font-display font-black leading-[0.95] tracking-tight text-zinc-900 max-md:text-[clamp(40px,10vw,56px)] md:leading-[0.92]"
            style={{ fontSize: "clamp(2.75rem, 7.5vw, 6.25rem)" }}
          >
            From
            <br />
            impossible
            <br />
            <span className="inline-flex items-center gap-2 md:gap-3">
              <span
                className="inline-block shrink-0 rounded-l-sm rounded-r-full"
                style={{
                  width: "clamp(3rem, 8vw, 5.5rem)",
                  height: "0.52em",
                  background: THEME.primary,
                }}
                aria-hidden
              />
              to
            </span>
            <br />
            possible
          </h2>
          <p className="text-lg leading-relaxed text-zinc-600 lg:ml-auto lg:max-w-md lg:pt-6">
            Quick stories of ventures and programmes that prove the impossible isn&apos;t just possible — it
            scales.
          </p>
        </div>

        {/* Arch strip — fixed height, images absolutely positioned */}
        <div
          className="grid grid-cols-4 gap-2 max-md:flex max-md:gap-3 max-md:overflow-x-auto max-md:px-0 md:grid md:gap-3"
          style={{ ["--arch" as string]: ARCH_RADIUS }}
        >
          <div
            className="relative h-36 max-md:h-[200px] max-md:w-[180px] max-md:flex-shrink-0 max-md:rounded-2xl sm:h-44 md:h-52 lg:h-60"
            style={{ borderRadius: "0 var(--arch) 0 0", background: THEME.primary }}
          />
          <div
            className="relative h-36 max-md:h-[200px] max-md:w-[180px] max-md:flex-shrink-0 max-md:rounded-2xl sm:h-44 md:h-52 lg:h-60"
            style={{ borderRadius: "0 var(--arch) 0 0" }}
          >
            <CoverImage src={PLATFORM_IMAGES.mics.src} alt={PLATFORM_IMAGES.mics.alt} />
          </div>
          <div
            className="relative h-36 max-md:h-[200px] max-md:w-[180px] max-md:flex-shrink-0 max-md:rounded-2xl sm:h-44 md:h-52 lg:h-60"
            style={{ borderRadius: "var(--arch) var(--arch) 0 0" }}
          >
            <CoverImage src={PLATFORM_IMAGES.hackathon.src} alt={PLATFORM_IMAGES.hackathon.alt} />
          </div>
          <div
            className="relative h-36 max-md:h-[200px] max-md:w-[180px] max-md:flex-shrink-0 max-md:rounded-2xl sm:h-44 md:h-52 lg:h-60"
            style={{ borderRadius: "var(--arch) 0 0 0" }}
          >
            <CoverImage src={PLATFORM_IMAGES.skyline.src} alt={PLATFORM_IMAGES.skyline.alt} />
          </div>
        </div>

        {/* Bento — desktop only; sits directly under arch with no extra wrapper */}
        <div
          className="hidden gap-2.5 md:grid md:grid-cols-12"
          style={{ gridTemplateRows: "minmax(168px, auto) minmax(200px, auto)" }}
        >
          <button
            type="button"
            onClick={() => navigate("/media")}
            className="col-span-2 row-start-1 flex min-h-[168px] items-center rounded-l-none rounded-r-full p-6 text-left md:p-8"
            style={{ background: THEME.primary }}
          >
            <span
              className="font-display font-bold leading-tight"
              style={{ fontSize: "clamp(1rem, 1.5vw, 1.6rem)", color: THEME.onPrimary }}
            >
              The Latest
              <br />
              from our Orbit
            </span>
          </button>

          <button
            type="button"
            onClick={goEvents}
            className="relative col-span-6 col-start-3 row-start-1 min-h-[168px] overflow-hidden rounded-l-none rounded-r-full"
          >
            <CoverImage src={PLATFORM_IMAGES.demoDay.src} alt={PLATFORM_IMAGES.demoDay.alt} />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-violet-950/90 via-violet-900/30 to-transparent" />
            <span
              className="absolute bottom-5 left-6 z-10 font-display font-bold text-white md:left-8"
              style={{ fontSize: "clamp(1rem, 1.4vw, 1.25rem)" }}
            >
              Upcoming Events
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/register")}
            className="relative col-span-2 col-start-9 row-start-1 mx-auto aspect-square min-h-[168px] w-full max-w-[168px] overflow-hidden rounded-full bg-violet-950 ring-2 ring-violet-400/40"
          >
            <CoverImage src={PLATFORM_IMAGES.innovation.src} alt={PLATFORM_IMAGES.innovation.alt} />
            <div className="pointer-events-none absolute inset-0 bg-violet-950/35" />
          </button>

          <div className="relative col-span-2 col-start-11 row-span-2 row-start-1 min-h-0 overflow-hidden rounded-2xl ring-1 ring-violet-200/60">
            <CoverImage src={PLATFORM_IMAGES.team.src} alt={PLATFORM_IMAGES.team.alt} />
          </div>

          <div
            className="col-span-8 col-start-1 row-start-2 flex min-h-[200px] overflow-hidden rounded-l-none rounded-r-full"
            style={{
              background: `linear-gradient(120deg, ${THEME.primaryDeep} 0%, ${THEME.primary} 45%, #8B5CF6 100%)`,
            }}
          >
            <div className="z-10 flex min-w-0 flex-1 flex-col justify-center px-6 py-6 md:px-10 md:py-8 lg:px-12">
              <p
                className="font-display font-black leading-[0.9] tracking-tight text-white"
                style={{ fontSize: "clamp(3rem, 8vw, 6rem)" }}
              >
                100+
              </p>
              <p className="mt-3 max-w-sm font-display text-base font-medium leading-snug text-white/90 md:text-lg">
                PoCs facilitated through the BTC Innovation Program
              </p>
            </div>
            <div className="relative h-full min-h-[200px] w-[38%] shrink-0 md:w-[40%]" aria-hidden>
              <WireframeGlobe variant="light" className="absolute inset-0" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/register")}
            className="col-span-2 col-start-9 row-start-2 flex min-h-[200px] items-end justify-end rounded-l-full rounded-r-none p-6 text-right md:p-8"
            style={{ background: THEME.primaryLight }}
          >
            <span
              className="font-display font-bold leading-snug"
              style={{ fontSize: "clamp(0.9rem, 1.3vw, 1.15rem)", color: THEME.onLight }}
            >
              One of Bengaluru&apos;s largest AI &amp; fintech founder networks
            </span>
          </button>
        </div>

        {/* Mobile: stacked bento (md:hidden) — desktop grid hidden on small screens */}
        <div className="flex flex-col gap-3 md:hidden">
          <button
            type="button"
            onClick={() => navigate("/media")}
            className="min-h-[140px] w-full rounded-2xl p-5 text-left"
            style={{ background: THEME.primary, color: THEME.onPrimary }}
          >
            <span className="font-display text-xl font-bold">The Latest from our Orbit</span>
          </button>
          <button
            type="button"
            onClick={goEvents}
            className="relative min-h-[140px] w-full overflow-hidden rounded-2xl"
          >
            <CoverImage src={PLATFORM_IMAGES.demoDay.src} alt={PLATFORM_IMAGES.demoDay.alt} />
            <span className="absolute bottom-4 left-5 font-display font-bold text-white">Upcoming Events</span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="relative mx-auto h-[180px] w-full overflow-hidden rounded-2xl"
          >
            <CoverImage src={PLATFORM_IMAGES.innovation.src} alt={PLATFORM_IMAGES.innovation.alt} />
          </button>
          <div className="relative min-h-[140px] w-full overflow-hidden rounded-2xl">
            <CoverImage src={PLATFORM_IMAGES.team.src} alt={PLATFORM_IMAGES.team.alt} />
          </div>
          <div
            className="flex min-h-[140px] w-full overflow-hidden rounded-2xl"
            style={{
              background: `linear-gradient(120deg, ${THEME.primaryDeep} 0%, ${THEME.primary} 45%, #8B5CF6 100%)`,
            }}
          >
            <div className="flex flex-1 flex-col justify-center p-5">
              <p className="font-display text-6xl font-black text-white">100+</p>
              <p className="mt-2 font-display text-sm text-white/90">
                PoCs facilitated through the BTC Innovation Program
              </p>
            </div>
            <div className="relative w-36 shrink-0">
              <WireframeGlobe variant="light" className="absolute inset-0" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="min-h-[140px] w-full rounded-2xl p-5 text-right"
            style={{ background: THEME.primaryLight, color: THEME.onLight }}
          >
            <span className="font-display font-bold">
              One of Bengaluru&apos;s largest AI &amp; fintech founder networks
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
