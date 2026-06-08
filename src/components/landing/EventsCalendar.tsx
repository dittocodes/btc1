import { useState, useMemo, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { events as mockEvents, type Event } from "@/mocks/events";
import { SECTION_SCROLL_OFFSET } from "@/lib/scrollToSection";

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface CalendarMonthProps {
  year: number;
  month: number;
  eventDates: Set<string>;
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

function CalendarMonth({ year, month, eventDates, selectedDate, onSelectDate }: CalendarMonthProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = (getFirstDayOfMonth(year, month) + 6) % 7;
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1,
  );

  return (
    <div className="flex-1 min-w-0">
      <h3 className="mb-4 text-center font-display text-xl font-bold text-zinc-900 md:mb-6">
        {MONTH_NAMES[month]}
      </h3>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-zinc-400 uppercase py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const hasEvent = eventDates.has(dateStr);
          const isSelected = selectedDate === dateStr;
          const isToday = new Date().toISOString().slice(0, 10) === dateStr;

          return (
            <motion.button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(isSelected ? "" : dateStr)}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className={`
                flex aspect-square min-h-[clamp(38px,11vw,44px)] min-w-[clamp(38px,11vw,44px)] items-center justify-center rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer
                ${!hasEvent && !isSelected && !isToday ? "text-zinc-300 hover:bg-zinc-50" : ""}
                ${hasEvent && !isSelected && !isToday ? "text-zinc-900 font-black hover:bg-violet-50" : ""}
                ${isSelected ? "bg-zinc-900 text-white shadow-lg" : ""}
                ${isToday && !isSelected ? "ring-2 ring-violet-500 text-violet-600" : ""}
              `}
            >
              {day}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

const DEMO_EVENTS = [
  {
    cat: "WORKSHOP",
    title: "Building AI Agents with LangGraph",
    venue: "WeWork Indiranagar, BLR",
    time: "10:00 AM",
    img: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=300&h=200&fit=crop",
  },
  {
    cat: "DEMO DAY",
    title: "BTC Demo Day #8 — Startup Pitches",
    venue: "91Springboard Koramangala",
    time: "6:30 PM",
    img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=300&h=200&fit=crop",
  },
];

function toDateKey(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

function eventCover(ev: Event) {
  if (ev.category === "Demo Day") return "/images/platform/demo-day.jpg";
  if (ev.category === "Hackathon") return "/images/platform/hackathon.jpg";
  return "/images/platform/team-collab.jpg";
}

function scrollToUpcomingEl(el: HTMLElement | null) {
  if (!el) return;
  const lenis = window.__btcLenis;
  if (lenis) {
    lenis.scrollTo(el, { offset: -SECTION_SCROLL_OFFSET, duration: 1.1 });
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY - SECTION_SCROLL_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

export function EventsCalendar() {
  const now = new Date();
  const [selectedDate, setSelectedDate] = useState("");
  const [monthIndex, setMonthIndex] = useState(0);
  const upcomingRef = useRef<HTMLDivElement>(null);

  const months = useMemo(() => {
    const y = now.getFullYear();
    const m = now.getMonth();
    return [
      { year: y, month: m },
      { year: m >= 11 ? y + 1 : y, month: (m + 1) % 12 },
      { year: m >= 10 ? y + 1 : y, month: (m + 2) % 12 },
    ];
  }, []);

  const eventDates = useMemo(() => {
    const dates = new Set<string>();
    mockEvents.forEach((e) => {
      const d = new Date(e.date);
      if (!isNaN(d.getTime())) dates.add(d.toISOString().slice(0, 10));
    });
    months.forEach(({ year, month }) => {
      const daysInMonth = getDaysInMonth(year, month);
      [6, 14, 21, 28].forEach((day) => {
        if (day <= daysInMonth) {
          dates.add(`${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
        }
      });
    });
    return dates;
  }, [months]);

  const upcomingList = useMemo(() => {
    const sorted = [...mockEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const future = sorted.filter((e) => new Date(e.date) >= today);
    return (future.length > 0 ? future : sorted).slice(0, 3);
  }, []);

  const selectedDateFormatted = useMemo(() => {
    if (!selectedDate) return null;
    const d = new Date(selectedDate + "T00:00:00");
    return {
      day: d.getDate(),
      month: MONTH_NAMES[d.getMonth()],
      weekday: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()],
    };
  }, [selectedDate]);

  const selectedDayEvents = useMemo((): { kind: "mock"; items: Event[] } | { kind: "demo" } | { kind: "empty" } => {
    if (!selectedDate) return { kind: "empty" };
    const matching = mockEvents.filter((e) => toDateKey(e.date) === selectedDate);
    if (matching.length > 0) return { kind: "mock", items: matching };
    if (eventDates.has(selectedDate)) return { kind: "demo" };
    return { kind: "empty" };
  }, [selectedDate, eventDates]);

  const handleSelectDate = useCallback((dateStr: string) => {
    setSelectedDate(dateStr);
    if (dateStr) {
      requestAnimationFrame(() => {
        setTimeout(() => scrollToUpcomingEl(upcomingRef.current), 80);
      });
    }
  }, []);

  const showingSelected = Boolean(selectedDate);

  return (
    <section id="events-agenda" className="scroll-mt-24 border-t border-zinc-100 bg-white px-4 py-12 md:py-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="flex flex-col gap-4 max-md:gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-violet-500" />
                <span className="text-xs font-semibold uppercase tracking-widest text-violet-500 md:text-sm">
                  Events
                </span>
              </div>
              <h2 className="font-display text-4xl font-black leading-none text-zinc-900 md:text-[clamp(32px,5vw,64px)]">
                Agenda
              </h2>
            </div>
            <Link
              to="/register"
              className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-zinc-900 px-5 py-3 font-semibold text-zinc-900 transition-all duration-200 hover:bg-zinc-900 hover:text-white max-md:mt-2 md:w-fit md:rounded-xl md:py-2.5"
            >
              All Events
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <p className="mt-2 text-xs text-zinc-500 md:mt-4 md:text-sm">
            Click any date to jump to its events below.{" "}
            <span className="text-violet-500">Bold dates have scheduled events. Purple ring = today.</span>
          </p>
        </div>

        <div className="mb-12 hidden flex-col gap-8 border-b border-zinc-100 pb-12 md:flex lg:flex-row lg:gap-12">
          {months.map(({ year, month }) => (
            <CalendarMonth
              key={`${year}-${month}`}
              year={year}
              month={month}
              eventDates={eventDates}
              selectedDate={selectedDate}
              onSelectDate={handleSelectDate}
            />
          ))}
        </div>

        <div className="mb-12 border-b border-zinc-100 pb-12 md:hidden">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMonthIndex((i) => Math.max(0, i - 1))}
              disabled={monthIndex === 0}
              className="landing-tap flex items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 disabled:opacity-30"
              aria-label="Previous month"
            >
              <CaretLeft size={20} />
            </button>
            <div className="flex gap-2">
              {months.map(({ year, month }, i) => (
                <button
                  key={`${year}-${month}`}
                  type="button"
                  onClick={() => setMonthIndex(i)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    monthIndex === i
                      ? "bg-zinc-900 text-white"
                      : "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {MONTH_NAMES[month].slice(0, 3)}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMonthIndex((i) => Math.min(months.length - 1, i + 1))}
              disabled={monthIndex === months.length - 1}
              className="landing-tap flex items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 disabled:opacity-30"
              aria-label="Next month"
            >
              <CaretRight size={20} />
            </button>
          </div>
          <CalendarMonth
            year={months[monthIndex].year}
            month={months[monthIndex].month}
            eventDates={eventDates}
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
          />
        </div>

        <div id="events-upcoming" ref={upcomingRef} className="mb-10 scroll-mt-28">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            {showingSelected && selectedDateFormatted ? (
              <>
                <h3 className="font-display text-xl font-bold text-zinc-900">
                  {selectedDateFormatted.weekday}, {selectedDateFormatted.day} {selectedDateFormatted.month}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedDate("")}
                  className="text-sm font-semibold text-violet-600 hover:text-violet-700"
                >
                  Show all upcoming
                </button>
              </>
            ) : (
              <h3 className="font-display text-xl font-bold text-zinc-900">Upcoming</h3>
            )}
          </div>

          <motion.div
            key={selectedDate || "upcoming-default"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="space-y-1"
          >
            {showingSelected && selectedDayEvents.kind === "empty" && (
              <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-500">
                Nothing scheduled on this date yet.
              </p>
            )}

            {showingSelected &&
              selectedDayEvents.kind === "mock" &&
              selectedDayEvents.items.map((ev) => {
                const d = new Date(ev.date);
                return (
                  <Link
                    key={ev.id}
                    to="/register"
                    className="group flex flex-col items-start gap-3 rounded-xl border-b border-zinc-100 px-4 py-5 transition-colors duration-150 hover:bg-zinc-50 max-md:w-full md:flex-row md:gap-6"
                  >
                    <div className="w-full flex-shrink-0 text-left md:w-20 md:text-center">
                      <div className="font-display text-5xl font-black leading-none text-zinc-900 md:text-5xl">
                        {d.getDate()}
                      </div>
                      <div className="mt-1 text-xs font-medium uppercase text-zinc-400 md:text-sm">
                        {MONTH_NAMES[d.getMonth()].slice(0, 3)}
                      </div>
                    </div>
                    <div className="h-40 w-full flex-shrink-0 overflow-hidden rounded-xl md:h-20 md:w-32">
                      <img
                        src={eventCover(ev)}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="mb-2 inline-block rounded bg-violet-100 px-2 py-0.5 text-xs font-bold uppercase text-violet-700">
                        {ev.category}
                      </span>
                      <h4 className="font-display text-base font-bold text-zinc-900 md:truncate md:text-lg">{ev.title}</h4>
                      <p className="mt-1 text-xs text-zinc-500 md:text-sm">
                        {ev.location} · {ev.duration}
                      </p>
                    </div>
                  </Link>
                );
              })}

            {showingSelected &&
              selectedDayEvents.kind === "demo" &&
              DEMO_EVENTS.map((ev, i) => (
                <Link
                  key={i}
                  to="/register"
                  className="group flex flex-col items-start gap-3 rounded-xl border-b border-zinc-100 px-4 py-5 transition-colors duration-150 hover:bg-zinc-50 max-md:w-full md:flex-row md:gap-6"
                >
                  <div className="w-full flex-shrink-0 text-left md:w-20 md:text-center">
                    <div className="font-display text-5xl font-black leading-none text-zinc-900">
                      {selectedDateFormatted?.day}
                    </div>
                    <div className="mt-1 text-xs font-medium uppercase text-zinc-400 md:text-sm">
                      {selectedDateFormatted?.month.slice(0, 3)}
                    </div>
                  </div>
                  <div className="h-40 w-full flex-shrink-0 overflow-hidden rounded-xl md:h-20 md:w-32">
                    <img
                      src={ev.img}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`mb-2 inline-block rounded px-2 py-0.5 text-xs font-bold uppercase ${
                        ev.cat === "DEMO DAY" ? "bg-violet-100 text-violet-700" : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {ev.cat}
                    </span>
                    <h4 className="font-display text-base font-bold text-zinc-900 md:truncate md:text-lg">{ev.title}</h4>
                    <p className="mt-1 text-xs text-zinc-500 md:text-sm">
                      {ev.venue} · {ev.time}
                    </p>
                  </div>
                </Link>
              ))}

            {!showingSelected &&
              upcomingList.map((ev) => {
                const d = new Date(ev.date);
                return (
                  <Link
                    key={ev.id}
                    to="/register"
                    className="group flex flex-col items-start gap-3 rounded-xl border-b border-zinc-100 px-4 py-5 transition-colors duration-150 hover:bg-zinc-50 max-md:w-full md:flex-row md:gap-6"
                  >
                    <div className="w-full flex-shrink-0 text-left md:w-20 md:text-center">
                      <div className="font-display text-5xl font-black leading-none text-zinc-900 md:text-5xl">
                        {d.getDate()}
                      </div>
                      <div className="mt-1 text-xs font-medium uppercase text-zinc-400 md:text-sm">
                        {MONTH_NAMES[d.getMonth()].slice(0, 3)}
                      </div>
                    </div>
                    <div className="h-40 w-full flex-shrink-0 overflow-hidden rounded-xl md:h-20 md:w-32">
                      <img
                        src={eventCover(ev)}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="mb-2 inline-block rounded bg-violet-100 px-2 py-0.5 text-xs font-bold uppercase text-violet-700">
                        {ev.category}
                      </span>
                      <h4 className="font-display text-base font-bold text-zinc-900 md:truncate md:text-lg">{ev.title}</h4>
                      <p className="mt-1 text-xs text-zinc-500 md:text-sm">
                        {ev.location} · {ev.duration}
                      </p>
                    </div>
                  </Link>
                );
              })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
