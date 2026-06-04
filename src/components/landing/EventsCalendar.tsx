import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { events as mockEvents } from "@/mocks/events";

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
      <h3 className="text-center font-bold text-zinc-900 text-xl mb-6 font-display">{MONTH_NAMES[month]}</h3>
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
              onClick={() => hasEvent && onSelectDate(isSelected ? "" : dateStr)}
              disabled={!hasEvent}
              whileHover={hasEvent ? { scale: 1.1 } : {}}
              whileTap={hasEvent ? { scale: 0.95 } : {}}
              className={`
                aspect-square flex items-center justify-center rounded-xl text-sm font-semibold transition-all duration-150
                ${!hasEvent ? "text-zinc-300 cursor-default" : ""}
                ${hasEvent && !isSelected && !isToday ? "text-zinc-900 font-black hover:bg-violet-50 cursor-pointer" : ""}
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

export function EventsCalendar() {
  const now = new Date();
  const [selectedDate, setSelectedDate] = useState("");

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

  return (
    <section id="events-agenda" className="scroll-mt-24 border-t border-zinc-100 bg-white px-4 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-2 rounded-full bg-violet-500" />
                <span className="text-violet-500 text-sm font-semibold uppercase tracking-widest">Events</span>
              </div>
              <h2
                className="font-black text-zinc-900 font-display"
                style={{ fontSize: "clamp(32px, 5vw, 64px)", lineHeight: 1 }}
              >
                Agenda
              </h2>
            </div>
            <Link
              to="/app/events"
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border-2 border-zinc-900 text-zinc-900 font-semibold hover:bg-zinc-900 hover:text-white transition-all duration-200 w-fit"
            >
              All Events
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <p className="mt-4 text-sm text-zinc-500">
            Click a bold date to see what&apos;s happening.{" "}
            <span className="text-violet-500">Purple ring = today.</span>
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 border-b border-zinc-100 pb-12 mb-12 overflow-x-auto">
          {months.map(({ year, month }) => (
            <CalendarMonth
              key={`${year}-${month}`}
              year={year}
              month={month}
              eventDates={eventDates}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          ))}
        </div>

        <div className="mb-10">
          <h3 className="mb-6 font-display text-xl font-bold text-zinc-900">Upcoming</h3>
          <div className="space-y-1">
            {upcomingList.map((ev) => {
              const d = new Date(ev.date);
              const dateStr = d.toISOString().slice(0, 10);
              return (
                <Link
                  key={ev.id}
                  to="/app/events"
                  onClick={() => setSelectedDate(dateStr)}
                  className="group flex items-start gap-4 rounded-xl border-b border-zinc-100 px-4 py-5 transition-colors duration-150 hover:bg-zinc-50 md:gap-6"
                >
                  <div className="w-16 flex-shrink-0 text-center md:w-20">
                    <div className="font-display text-4xl font-black leading-none text-zinc-900 md:text-5xl">
                      {d.getDate()}
                    </div>
                    <div className="mt-1 text-sm font-medium uppercase text-zinc-400">
                      {MONTH_NAMES[d.getMonth()].slice(0, 3)}
                    </div>
                  </div>
                  <div className="h-20 w-28 flex-shrink-0 overflow-hidden rounded-xl md:w-32">
                    <img
                      src={
                        ev.category === "Demo Day"
                          ? "/images/platform/demo-day.jpg"
                          : ev.category === "Hackathon"
                            ? "/images/platform/hackathon.jpg"
                            : "/images/platform/team-collab.jpg"
                      }
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="mb-2 inline-block rounded bg-violet-100 px-2 py-0.5 text-xs font-bold uppercase text-violet-700">
                      {ev.category}
                    </span>
                    <h4 className="truncate font-display text-base font-bold text-zinc-900 md:text-lg">{ev.title}</h4>
                    <p className="mt-1 text-sm text-zinc-500">
                      {ev.location} · {ev.duration}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <AnimatePresence>
          {selectedDate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto", transition: { duration: 0.4, ease: "easeOut" } }}
              exit={{ opacity: 0, height: 0, transition: { duration: 0.3 } }}
              className="overflow-hidden"
            >
              <div className="flex items-center justify-between py-4 px-5 rounded-xl bg-zinc-900 mb-6">
                <h3 className="text-white font-bold text-lg font-display">
                  {selectedDateFormatted?.weekday}, {selectedDateFormatted?.day} {selectedDateFormatted?.month}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedDate("")}
                  className="text-zinc-400 hover:text-white transition-colors"
                  aria-label="Close event list"
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {DEMO_EVENTS.map((ev, i) => (
                <Link
                  key={i}
                  to="/app/events"
                  className="flex items-start gap-4 md:gap-6 py-6 border-b border-zinc-100 group hover:bg-zinc-50 px-4 rounded-xl transition-colors duration-150"
                >
                  <div className="flex-shrink-0 w-16 md:w-20 text-center">
                    <div className="font-black text-4xl md:text-5xl text-zinc-900 leading-none font-display">
                      {selectedDateFormatted?.day}
                    </div>
                    <div className="text-zinc-400 text-sm font-medium uppercase mt-1">
                      {selectedDateFormatted?.weekday?.slice(0, 3)}
                    </div>
                  </div>
                  <div className="flex-shrink-0 w-28 md:w-32 h-20 rounded-xl overflow-hidden">
                    <img
                      src={ev.img}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-bold uppercase mb-2 ${
                        ev.cat === "DEMO DAY" ? "bg-violet-100 text-violet-700" : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {ev.cat}
                    </span>
                    <h4 className="font-bold text-zinc-900 mb-1 text-base md:text-lg truncate font-display">{ev.title}</h4>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-zinc-500 text-sm">
                      <span>{ev.venue}</span>
                      <span>{ev.time}</span>
                    </div>
                  </div>
                  <div className="hidden sm:flex flex-shrink-0 w-8 h-8 rounded-full bg-zinc-100 group-hover:bg-violet-600 items-center justify-center transition-colors duration-200">
                    <svg width="14" height="14" fill="none" stroke="currentColor" className="text-zinc-400 group-hover:text-white" viewBox="0 0 24 24" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}

              <div className="mt-4 text-center">
                <Link to="/app/events" className="text-violet-600 font-semibold hover:text-violet-700 text-sm">
                  View all upcoming events →
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
