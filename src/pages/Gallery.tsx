import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/landing/Navbar";
import { BASE_GALLERY, generateMore, EVENT_TYPES, type GalleryItem } from "@/data/galleryItems";

interface LightboxProps {
  item: GalleryItem;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function Lightbox({ item, onClose, onPrev, onNext }: LightboxProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onPrev, onNext]);

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.95)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
      >
        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        className="absolute left-4 md:left-8 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
      >
        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        className="absolute right-4 md:right-8 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
      >
        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <motion.div
        className="relative max-w-5xl max-h-[85vh] mx-auto px-16 md:px-24"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, transition: { duration: 0.3 } }}
        exit={{ scale: 0.92, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={item.src}
          alt={item.label}
          className="w-full h-full object-contain rounded-2xl"
          style={{ maxHeight: "75vh" }}
        />
        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-white font-bold text-sm uppercase tracking-widest font-display">{item.label}</p>
            <p className="text-zinc-500 text-xs mt-1">
              {item.event} · {item.date}
            </p>
          </div>
          <p className="text-zinc-600 text-xs hidden sm:block">Use ← → arrow keys · ESC to close</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Gallery() {
  const [items, setItems] = useState<GalleryItem[]>(BASE_GALLERY);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [filterEvent, setFilterEvent] = useState("All");
  const gridWrapRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const loadCount = useRef(0);

  const filteredItems = filterEvent === "All" ? items : items.filter((i) => i.event === filterEvent);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @media (max-width: 1024px) {
        .gallery-grid { grid-template-columns: repeat(3, 1fr) !important; }
      }
      @media (max-width: 640px) {
        .gallery-grid { grid-template-columns: repeat(2, 1fr) !important; }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && loadCount.current < 8) {
          loadCount.current += 1;
          const offset = items.length;
          setItems((prev) => [...prev, ...generateMore(BASE_GALLERY, offset)]);
        }
      },
      { threshold: 0.1 }
    );
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [items.length]);

  useEffect(() => {
    if (lightboxIndex !== null && lightboxIndex >= filteredItems.length) {
      setLightboxIndex(null);
    }
  }, [filteredItems.length, lightboxIndex]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => setCursorPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleFilterChange = (type: string) => {
    setFilterEvent(type);
    setLightboxIndex(null);
  };

  const handleItemClick = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => setLightboxIndex(null);
  const prevLight = () =>
    setLightboxIndex((i) => (i !== null ? Math.max(0, i - 1) : null));
  const nextLight = () =>
    setLightboxIndex((i) => (i !== null ? Math.min(filteredItems.length - 1, i + 1) : null));

  const cursorLabel = lightboxIndex !== null ? "VIEW" : "EXPLORE";

  return (
    <div className="min-h-screen" style={{ background: "#000" }}>
      <Navbar variant="page" />

      <motion.div
        className="fixed z-[9997] pointer-events-none flex items-center justify-center rounded-full"
        style={{
          width: 80,
          height: 80,
          left: cursorPos.x - 40,
          top: cursorPos.y - 40,
          background: "rgba(124,58,237,0.9)",
          backdropFilter: "blur(8px)",
        }}
        animate={{ scale: isHovering ? 1 : 0, opacity: isHovering ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        <span className="text-white text-[10px] font-bold tracking-widest uppercase select-none">{cursorLabel}</span>
      </motion.div>

      <div className="pt-16">
      <div
        className="sticky top-16 z-40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 md:px-12 py-4 border-b border-white/5"
        style={{ background: "rgba(0,0,0,0.95)", backdropFilter: "blur(20px)" }}
      >
        <div className="flex items-center gap-4 min-w-0">
          <Link
            to="/"
            className="shrink-0 text-zinc-500 hover:text-white transition-colors text-sm font-medium flex items-center gap-2"
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </Link>
          <div className="w-px h-4 bg-white/10" />
          <h1 className="text-white font-black text-lg font-display">Gallery</h1>
          <span className="text-zinc-600 text-sm">{filteredItems.length} photos</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto max-w-full" style={{ scrollbarWidth: "none" }}>
          {EVENT_TYPES.slice(0, 8).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleFilterChange(type)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150"
              style={{
                background: filterEvent === type ? "white" : "rgba(255,255,255,0.06)",
                color: filterEvent === type ? "#0a0a0a" : "rgba(255,255,255,0.4)",
                border: filterEvent === type ? "none" : "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={gridWrapRef}
        className="w-full"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div
          className="grid gallery-grid"
          style={{
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "2px",
          }}
        >
          {filteredItems.map((item, index) => (
            <motion.div
              key={`${item.id}-${index}`}
              className="relative overflow-hidden group cursor-pointer"
              style={{
                aspectRatio:
                  item.aspectRatio === "portrait" ? "3/4" : item.aspectRatio === "square" ? "1/1" : "4/3",
                gridColumn: index % 11 === 5 ? "span 2" : "span 1",
              }}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1, transition: { duration: 0.4, delay: (index % 5) * 0.05 } }}
              onClick={() => handleItemClick(index)}
            >
              <div
                className="absolute top-0 left-0 right-0 z-10 px-3 pt-2 pb-8"
                style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)" }}
              >
                <p className="text-white text-[10px] font-bold uppercase tracking-widest leading-tight select-none">
                  {item.label}
                </p>
              </div>

              <img
                src={item.thumb}
                alt={item.label}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
                draggable={false}
                loading="lazy"
              />

              <div className="absolute inset-0 bg-violet-600/0 group-hover:bg-violet-600/20 transition-colors duration-300" />

              <div
                className="absolute bottom-0 left-0 right-0 px-3 py-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)" }}
              >
                <p className="text-white/80 text-[9px] uppercase tracking-widest">
                  {item.event} · {item.date}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div ref={loaderRef} className="py-8 flex justify-center">
          <div className="flex items-center gap-2 text-zinc-700 text-xs uppercase tracking-widest">
            <div className="w-4 h-4 border-2 border-zinc-800 border-t-violet-600 rounded-full animate-spin" />
            Loading more
          </div>
        </div>
      </div>
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && filteredItems[lightboxIndex] && (
          <Lightbox
            item={filteredItems[lightboxIndex]}
            onClose={closeLightbox}
            onPrev={prevLight}
            onNext={nextLight}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
