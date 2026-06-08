import React, { useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { MEDIA_POSTS } from "@/data/mediaPosts";
import { useIsMobile } from "@/hooks/useIsMobile";
import { entranceY, isTouchDevice, staggerDelay } from "@/lib/landingMotion";

const DRAG_THRESHOLD_PX = 8;

type DragState = {
  active: boolean;
  captured: boolean;
  pointerId: number;
  startX: number;
  startScroll: number;
  moved: boolean;
  lastX: number;
  lastTime: number;
  velocity: number;
};

export const MediaTeaser: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState>({
    active: false,
    captured: false,
    pointerId: -1,
    startX: 0,
    startScroll: 0,
    moved: false,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  });
  const pressTargetRef = useRef<string | null>(null);
  const momentumFrameRef = useRef<number>(0);
  const navigate = useNavigate();

  const [isDragging, setIsDragging] = useState(false);
  const isMobile = useIsMobile();
  const touchDevice = isTouchDevice();

  const clampScroll = useCallback((track: HTMLDivElement, value: number) => {
    const max = track.scrollWidth - track.clientWidth;
    return Math.max(0, Math.min(max, value));
  }, []);

  const applyDragScroll = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      const drag = dragRef.current;
      if (!track || !drag.active) return;

      const now = performance.now();
      const dt = now - drag.lastTime;
      if (dt > 0) {
        drag.velocity = (drag.lastX - clientX) / dt;
      }
      drag.lastX = clientX;
      drag.lastTime = now;

      const delta = drag.startX - clientX;
      if (Math.abs(delta) > DRAG_THRESHOLD_PX) {
        drag.moved = true;
        pressTargetRef.current = null;
      }

      track.scrollLeft = clampScroll(track, drag.startScroll + delta);
    },
    [clampScroll]
  );

  const runMomentum = useCallback(() => {
    const track = trackRef.current;
    const drag = dragRef.current;
    if (!track) return;

    let velocity = drag.velocity * 16;

    const step = () => {
      if (Math.abs(velocity) < 0.25) {
        momentumFrameRef.current = 0;
        return;
      }
      track.scrollLeft = clampScroll(track, track.scrollLeft + velocity);
      velocity *= 0.92;
      momentumFrameRef.current = requestAnimationFrame(step);
    };

    if (Math.abs(velocity) > 0.5) {
      cancelAnimationFrame(momentumFrameRef.current);
      momentumFrameRef.current = requestAnimationFrame(step);
    }
  }, [clampScroll]);

  const getSlugFromEvent = (target: EventTarget | null) => {
    const el = (target as HTMLElement | null)?.closest<HTMLElement>("[data-media-slug]");
    return el?.dataset.mediaSlug ?? null;
  };

  const endDrag = useCallback(
    (pointerId: number) => {
      const track = trackRef.current;
      const drag = dragRef.current;
      if (!drag.active || drag.pointerId !== pointerId) return;

      const wasTap = !drag.moved && !drag.captured;
      const slug = pressTargetRef.current;

      drag.active = false;
      drag.captured = false;
      setIsDragging(false);
      pressTargetRef.current = null;

      if (track) {
        if (drag.captured) {
          try {
            track.releasePointerCapture(pointerId);
          } catch {
            /* already released */
          }
        }
        track.style.scrollSnapType = "x mandatory";
      }

      if (!touchDevice) {
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }

      if (wasTap && slug) {
        if (slug === "__all__") navigate("/media");
        else navigate(`/media/${slug}`);
      } else if (drag.moved) {
        runMomentum();
      }
    },
    [navigate, runMomentum, touchDevice]
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    cancelAnimationFrame(momentumFrameRef.current);

    pressTargetRef.current = getSlugFromEvent(e.target);

    const now = performance.now();
    dragRef.current = {
      active: true,
      captured: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScroll: track.scrollLeft,
      moved: false,
      lastX: e.clientX,
      lastTime: now,
      velocity: 0,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const drag = dragRef.current;
    if (!track || !drag.active || e.pointerId !== drag.pointerId) return;

    const deltaX = e.clientX - drag.startX;

    if (!drag.captured && Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
      drag.captured = true;
      drag.moved = true;
      pressTargetRef.current = null;
      setIsDragging(true);
      track.setPointerCapture(e.pointerId);
      track.style.scrollSnapType = "none";
      if (!touchDevice) {
        document.body.style.cursor = "grabbing";
        document.body.style.userSelect = "none";
      }
    }

    if (drag.captured) {
      applyDragScroll(e.clientX);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    endDrag(e.pointerId);
  };

  const onPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    endDrag(e.pointerId);
  };

  return (
    <section id="media" className="relative overflow-hidden py-12 md:py-20" style={{ background: "#0a0a0a" }}>
      <div className="mb-6 flex flex-col px-4 md:mb-10 md:flex-row md:items-end md:justify-between md:px-16">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-violet-400" />
            <span className="text-sm font-semibold uppercase tracking-widest text-violet-400">
              Media & Stories
            </span>
          </div>
          <h2
            className="font-black leading-tight text-white max-md:text-3xl"
            style={{ fontFamily: "Space Grotesk", fontSize: isMobile ? undefined : "clamp(32px, 5vw, 64px)" }}
          >
            From the community.
          </h2>
        </div>
        <Link
          to="/media"
          className="mt-4 hidden w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white/60 transition-all duration-200 hover:border-white/50 hover:text-white md:mt-0 md:flex md:w-auto md:flex-shrink-0"
        >
          All Stories
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
        <Link
          to="/media"
          className="landing-tap mt-4 flex w-full items-center justify-center rounded-xl border border-white/20 py-3 text-sm font-semibold text-white/70 md:hidden"
        >
          All Stories
        </Link>
      </div>

      <div
        ref={trackRef}
        data-lenis-prevent
        className="drag-track flex gap-5 px-4 pb-4 select-none md:px-16"
        style={{
          overflowX: "auto",
          overflowY: "hidden",
          scrollSnapType: isMobile ? "x proximity" : isDragging ? "none" : "x mandatory",
          scrollBehavior: "auto",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          cursor: isMobile || touchDevice ? "default" : isDragging ? "grabbing" : "grab",
          WebkitOverflowScrolling: "touch",
          touchAction: isMobile ? "pan-x pan-y" : "pan-x",
          overscrollBehaviorX: "contain",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <style>{`.drag-track::-webkit-scrollbar { display: none; }`}</style>

        {MEDIA_POSTS.map((post, i) => (
          <motion.div
            key={post.slug}
            data-media-slug={post.slug}
            role="link"
            tabIndex={0}
            className="relative flex-shrink-0 rounded-3xl overflow-hidden group cursor-pointer"
            style={{
              width: isMobile ? "clamp(280px, 85vw, 320px)" : "clamp(320px, 75vw, 900px)",
              height: isMobile ? "clamp(250px, 65vw, 300px)" : "clamp(300px, 50vw, 560px)",
              scrollSnapAlign: "start",
              scrollSnapStop: isMobile ? "normal" : "always",
            }}
            initial={isMobile ? { opacity: 0 } : { opacity: 0, x: entranceY(isMobile) }}
            whileInView={
              isMobile
                ? { opacity: 1, transition: { duration: 0.45 } }
                : {
                    opacity: 1,
                    x: 0,
                    transition: { delay: i * staggerDelay(isMobile) * 2.5, duration: 0.6 },
                  }
            }
            onClick={() => navigate(`/media/${post.slug}`)}
            onKeyDown={(e) => {
              if (e.key === "Enter") navigate(`/media/${post.slug}`);
            }}
          >
            <div className="absolute inset-0">
              <img
                src={post.image}
                alt={post.title}
                className={`w-full h-full object-cover transition-transform duration-700 ${
                  isDragging ? "scale-100" : "group-hover:scale-105"
                }`}
                draggable={false}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to right, rgba(0,0,0,0.85) 35%, rgba(0,0,0,0.2) 70%, transparent 100%)",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)",
                }}
              />
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest text-white"
                  style={{ backgroundColor: post.accentColor + "cc" }}
                >
                  {post.category}
                </span>
                <span className="text-white/50 text-xs">{post.readTime}</span>
              </div>

              <h3
                className="mb-3 line-clamp-2 max-w-lg font-black leading-tight text-white max-md:text-base md:line-clamp-none"
                style={{ fontFamily: "Space Grotesk", fontSize: isMobile ? undefined : "clamp(18px, 2.5vw, 32px)" }}
              >
                {post.title}
              </h3>

              <p className="text-white/70 text-sm leading-relaxed max-w-md mb-6 hidden md:block line-clamp-2">
                {post.description}
              </p>

              <motion.div
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-bold text-xs text-zinc-900 max-md:px-4 max-md:py-2 md:px-5 md:py-2.5 md:text-sm"
                whileHover={isDragging ? undefined : { scale: 1.05, gap: "12px" }}
                transition={{ duration: 0.2 }}
              >
                Read More
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </motion.div>
            </div>

            <div className="absolute top-6 right-6 text-white/40 text-xs font-medium">{post.date}</div>
          </motion.div>
        ))}

        <div
          data-media-slug="__all__"
          role="link"
          tabIndex={0}
          className="flex-shrink-0 rounded-3xl border border-white/10 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-violet-400/50 hover:bg-violet-950/20 transition-all duration-300"
          style={{
            width: 280,
            height: "clamp(300px, 50vw, 560px)",
            scrollSnapAlign: "start",
          }}
          onClick={() => navigate("/media")}
          onKeyDown={(e) => {
            if (e.key === "Enter") navigate("/media");
          }}
        >
          <div className="w-14 h-14 rounded-full border-2 border-violet-400 flex items-center justify-center">
            <svg width="20" height="20" fill="none" stroke="#A78BFA" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
          <div className="text-center px-6">
            <p className="text-white font-bold text-lg mb-1" style={{ fontFamily: "Space Grotesk" }}>
              See All Stories
            </p>
            <p className="text-zinc-500 text-sm">{MEDIA_POSTS.length * 3}+ articles & case studies</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-1.5">
        {MEDIA_POSTS.map((_, i) => (
          <div key={i} className="h-1.5 w-1.5 rounded-full bg-white/20" />
        ))}
      </div>
    </section>
  );
};
