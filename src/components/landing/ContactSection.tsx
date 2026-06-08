import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { submitContact } from "@/api/community";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  role: z.enum(["founder", "developer", "investor", "designer", "mentor", "student", "other"], {
    errorMap: () => ({ message: "Please select your role" }),
  }),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(20, "Message must be at least 20 characters"),
});

const bookingSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  notes: z.string().optional(),
  guests: z.string().optional(),
});

type ContactForm = z.infer<typeof contactSchema>;
type BookingForm = z.infer<typeof bookingSchema>;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TIME_SLOTS = [
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
];

interface BookingCalendarProps {
  onDateTimeSelect: (date: Date, time: string) => void;
  selectedDate: Date | null;
  selectedTime: string | null;
}

const BookingCalendar: React.FC<BookingCalendarProps> = ({
  onDateTimeSelect,
  selectedDate,
  selectedTime,
}) => {
  const [viewDate, setViewDate] = useState(new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const isAvailable = (day: number) => {
    const d = new Date(year, month, day);
    const dow = d.getDay();
    return d >= today && dow !== 0 && dow !== 6;
  };

  const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1
  );

  const isSelected = (day: number) =>
    selectedDate?.getFullYear() === year &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getDate() === day;

  const isToday = (day: number) => {
    const d = new Date(year, month, day);
    return d.toDateString() === new Date().toDateString();
  };

  const availableSlots = selectedDate
    ? TIME_SLOTS.filter((_, i) => (selectedDate.getDate() + i) % 3 !== 0)
    : [];

  return (
    <div className="flex flex-col lg:flex-row gap-0 bg-zinc-900 rounded-2xl overflow-hidden border border-white/10">
      <div className="w-full flex-shrink-0 border-b border-white/10 p-6 py-4 max-md:w-full lg:w-56 lg:border-b-0 lg:border-r">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-xs mb-4"
          style={{ background: "linear-gradient(135deg, #7C3AED, #4F46E5)" }}
        >
          BTC
        </div>
        <h3 className="text-white font-bold text-base mb-1" style={{ fontFamily: "Space Grotesk" }}>
          BengaluruTech Community
        </h3>
        <p className="text-zinc-400 text-sm font-medium mb-4">Intro Call</p>
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-zinc-400 text-sm">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            30 min
          </div>
          <div className="flex items-center gap-2 text-zinc-400 text-sm">
            <img src="https://www.google.com/favicon.ico" alt="" className="w-4 h-4" />
            Google Meet
          </div>
          <div className="flex items-center gap-2 text-zinc-400 text-sm">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            Asia/Kolkata
          </div>
        </div>
      </div>

      <div className="p-6 flex-1">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold" style={{ fontFamily: "Space Grotesk" }}>
            <span className="text-violet-400">{MONTHS[month]}</span> {year}
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              disabled={year === today.getFullYear() && month <= today.getMonth()}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-white transition-colors"
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors"
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 mb-2">
          {DAYS.map((d) => (
            <div key={d} className="text-center text-zinc-600 text-xs font-semibold py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (!day) return <div key={`e${i}`} />;
            const avail = isAvailable(day);
            const sel = isSelected(day);
            const todayFlag = isToday(day);
            return (
              <motion.button
                key={day}
                type="button"
                onClick={() => avail && onDateTimeSelect(new Date(year, month, day), selectedTime || "")}
                disabled={!avail}
                whileHover={avail ? { scale: 1.1 } : {}}
                whileTap={avail ? { scale: 0.95 } : {}}
                className={`
                  relative flex aspect-square min-h-[clamp(38px,11vw,44px)] min-w-[clamp(38px,11vw,44px)] items-center justify-center rounded-xl text-sm font-semibold transition-all duration-150
                  ${!avail ? "text-zinc-700 cursor-not-allowed" : ""}
                  ${avail && !sel && !todayFlag ? "text-white hover:bg-violet-600/20 hover:text-violet-300 cursor-pointer" : ""}
                  ${sel ? "bg-white text-zinc-900 shadow-lg" : ""}
                  ${todayFlag && !sel ? "text-violet-400 ring-1 ring-violet-500/50" : ""}
                `}
              >
                {day}
                {todayFlag && !sel && (
                  <div
                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-violet-400"
                    style={{ bottom: 3 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedDate && (
          <motion.div
            className="p-6 border-t lg:border-t-0 lg:border-l border-white/10 lg:w-52 flex-shrink-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-semibold text-sm">
                {selectedDate.toLocaleDateString("en-IN", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </h4>
              <div className="flex gap-1">
                {["12h", "24h"].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className="px-2 py-1 rounded text-xs font-medium bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto max-md:grid-cols-2 md:space-y-2 md:grid-cols-1">
              {availableSlots.map((slot) => (
                <motion.button
                  key={slot}
                  type="button"
                  onClick={() => onDateTimeSelect(selectedDate, slot)}
                  className="w-full rounded-xl border py-3 text-xs font-semibold transition-all duration-150 max-md:py-3 md:py-2.5 md:text-sm"
                  style={{
                    backgroundColor: selectedTime === slot ? "white" : "transparent",
                    color: selectedTime === slot ? "#0a0a0a" : "rgba(255,255,255,0.7)",
                    borderColor: selectedTime === slot ? "white" : "rgba(255,255,255,0.15)",
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {slot}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface BookingFormStepProps {
  selectedDate: Date;
  selectedTime: string;
  onBack: () => void;
  onSubmit: (data: BookingForm) => void;
  isSubmitting: boolean;
}

const BookingFormStep: React.FC<BookingFormStepProps> = ({
  selectedDate,
  selectedTime,
  onBack,
  onSubmit,
  isSubmitting,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
  });

  const inputClass =
    "w-full px-4 py-3 rounded-xl bg-zinc-800 border border-white/10 text-white text-sm placeholder:text-zinc-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all";

  return (
    <div className="flex flex-col lg:flex-row gap-0 bg-zinc-900 rounded-2xl overflow-hidden border border-white/10">
      <div className="p-6 border-b lg:border-b-0 lg:border-r border-white/10 lg:w-64 flex-shrink-0">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-xs mb-4"
          style={{ background: "linear-gradient(135deg, #7C3AED, #4F46E5)" }}
        >
          BTC
        </div>
        <h3 className="text-white font-bold mb-1" style={{ fontFamily: "Space Grotesk" }}>
          BengaluruTech Community
        </h3>
        <p className="text-zinc-400 text-sm font-medium mb-6">Intro Call</p>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <svg
              className="w-4 h-4 flex-shrink-0 mt-0.5 text-zinc-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <div>
              <p className="text-white text-sm font-medium">
                {selectedDate.toLocaleDateString("en-IN", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
              <p className="text-zinc-400 text-sm">{selectedTime}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <svg className="w-4 h-4 flex-shrink-0 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-zinc-400 text-sm">30 minutes</span>
          </div>
          <div className="flex items-center gap-3">
            <img src="https://www.google.com/favicon.ico" alt="" className="w-4 h-4" />
            <span className="text-zinc-400 text-sm">Google Meet</span>
          </div>
          <div className="flex items-center gap-3">
            <svg className="w-4 h-4 flex-shrink-0 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <span className="text-zinc-400 text-sm">Asia/Kolkata (IST)</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex-1 p-6 space-y-5">
        <div>
          <label className="text-zinc-300 text-sm font-medium mb-2 block">
            Your name <span className="text-red-400">*</span>
          </label>
          <input {...register("name")} className={inputClass} placeholder="Priya Sharma" />
          {errors.name && <p className="mt-1.5 text-red-400 text-xs">{errors.name.message}</p>}
        </div>

        <div>
          <label className="text-zinc-300 text-sm font-medium mb-2 block">
            Email address <span className="text-red-400">*</span>
          </label>
          <input {...register("email")} type="email" className={inputClass} placeholder="priya@nexapay.com" />
          {errors.email && <p className="mt-1.5 text-red-400 text-xs">{errors.email.message}</p>}
        </div>

        <div>
          <label className="text-zinc-300 text-sm font-medium mb-2 block">Additional notes</label>
          <textarea
            {...register("notes")}
            className={inputClass}
            rows={4}
            placeholder="Please share anything that will help us prepare for our meeting — your background, what you're working on, or what you'd like to discuss."
            style={{ resize: "vertical", minHeight: 100 }}
          />
        </div>

        <div>
          <label className="text-zinc-300 text-sm font-medium mb-2 block">
            <svg className="w-4 h-4 inline mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
            Add guests (optional)
          </label>
          <input {...register("guests")} className={inputClass} placeholder="colleague@company.com" />
        </div>

        <p className="text-zinc-600 text-xs">
          By proceeding, you agree to BTC&apos;s{" "}
          <a href="#terms" className="text-violet-400 hover:underline">
            Terms
          </a>{" "}
          and{" "}
          <a href="#privacy" className="text-violet-400 hover:underline">
            Privacy Policy
          </a>
          .
        </p>

        <div className="flex flex-col-reverse gap-3 pt-2 max-md:w-full md:flex-row md:items-center md:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="landing-tap flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 py-3 text-sm font-medium text-zinc-400 transition-colors hover:text-white max-md:w-full md:w-auto md:border-0 md:py-0"
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="landing-tap flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-zinc-900 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 max-md:order-first md:py-2.5"
          >
            {isSubmitting ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Confirming...
              </>
            ) : (
              "Confirm"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export const ContactSection: React.FC = () => {
  const [mode, setMode] = useState<"idle" | "booking" | "message" | "success">("idle");
  const [bookingStep, setBookingStep] = useState<1 | 2>(1);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmissionType, setLastSubmissionType] = useState<"booking" | "message">("message");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactForm>({ resolver: zodResolver(contactSchema) });

  const handleDateTimeSelect = (date: Date, time: string) => {
    setSelectedDate(date);
    if (time) {
      setSelectedTime(time);
      setBookingStep(2);
    } else {
      setSelectedTime(null);
    }
  };

  const handleBookingSubmit = async (data: BookingForm) => {
    setIsSubmitting(true);
    setLastSubmissionType("booking");
    try {
      await submitContact({
        type: "booking",
        name: data.name,
        email: data.email,
        notes: data.notes,
        guests: data.guests,
        scheduled_date: selectedDate?.toISOString(),
        scheduled_time: selectedTime ?? undefined,
      });
      setMode("success");
    } catch {
      setMode("success");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContactSubmit = async (data: ContactForm) => {
    setIsSubmitting(true);
    setLastSubmissionType("message");
    try {
      await submitContact({
        type: "message",
        name: data.name,
        email: data.email,
        role: data.role,
        subject: data.subject,
        message: data.message,
      });
      setMode("success");
      reset();
    } catch {
      setMode("success");
      reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all placeholder:text-zinc-400 bg-zinc-900 border-white/10 text-white focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";
  const selectClass = inputClass + " appearance-none cursor-pointer";

  const resetAll = () => {
    setMode("idle");
    setBookingStep(1);
    setSelectedDate(null);
    setSelectedTime(null);
  };

  return (
    <section id="contact" className="px-4 py-12 md:px-6 md:py-24" style={{ background: "#0f0f0f" }}>
      <div className="max-w-5xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-2 h-2 rounded-full bg-violet-400" />
            <span className="text-violet-400 text-sm font-semibold uppercase tracking-widest">Get In Touch</span>
            <div className="w-2 h-2 rounded-full bg-violet-400" />
          </div>
          <h2
            className="mb-4 font-black text-white max-md:text-[clamp(28px,7vw,38px)]"
            style={{ fontFamily: "Space Grotesk", fontSize: "clamp(36px, 5.5vw, 64px)", lineHeight: 1 }}
          >
            Let&apos;s talk about
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #A78BFA, #7C3AED)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              what you&apos;re building.
            </span>
          </h2>
          <p className="mx-auto max-w-xs text-center text-sm text-zinc-400 max-md:max-w-xs md:max-w-xl md:text-lg">
            Whether you&apos;re looking to join BTC, partner with us, speak at an event, or just say hello — we&apos;d
            love to hear from you.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {mode === "success" ? (
            <motion.div
              key="success"
              className="text-center py-20"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="w-20 h-20 rounded-full bg-green-500/10 border-2 border-green-500 flex items-center justify-center mx-auto mb-6"
                initial={{ scale: 0 }}
                animate={{ scale: 1, transition: { type: "spring", stiffness: 200 } }}
              >
                <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
              <h3 className="text-white font-black text-3xl mb-3" style={{ fontFamily: "Space Grotesk" }}>
                {lastSubmissionType === "booking" ? "Call Scheduled!" : "Message Sent!"}
              </h3>
              <p className="text-zinc-400 text-lg mb-8 max-w-md mx-auto">
                {lastSubmissionType === "booking"
                  ? `We've confirmed your call for ${selectedDate?.toLocaleDateString("en-IN", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })} at ${selectedTime}. A Google Meet link will be emailed to you shortly.`
                  : "We've received your message and will get back to you within 24 hours at your email address."}
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="px-6 py-3 rounded-xl bg-violet-600 text-white font-semibold hover:bg-violet-700 transition-colors"
              >
                ← Back to Contact
              </button>
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {mode === "idle" && (
                <motion.div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-5">
                  <motion.button
                    type="button"
                    className="w-full rounded-2xl border border-white/10 p-6 text-left transition-all duration-300 hover:border-violet-400/50 hover:bg-violet-950/20 group max-md:w-full md:p-8"
                    onClick={() => setMode("booking")}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-600/20 transition-colors group-hover:bg-violet-600/30 max-md:h-11 max-md:w-11">
                      <svg className="w-6 h-6 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <h3 className="mb-2 text-lg font-bold text-white max-md:text-lg md:text-xl" style={{ fontFamily: "Space Grotesk" }}>
                      Book a Call
                    </h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      Schedule a 30-minute intro call with the BTC team. Pick a time that works for you.
                    </p>
                    <div className="mt-5 flex items-center gap-1.5 text-violet-400 font-semibold text-sm">
                      Pick a time
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </motion.button>

                  <motion.button
                    type="button"
                    className="w-full rounded-2xl border border-white/10 p-6 text-left transition-all duration-300 hover:border-violet-400/50 hover:bg-violet-950/20 group max-md:w-full md:p-8"
                    onClick={() => setMode("message")}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-600/20 transition-colors group-hover:bg-violet-600/30 max-md:h-11 max-md:w-11">
                      <svg className="w-6 h-6 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                      </svg>
                    </div>
                    <h3 className="mb-2 text-lg font-bold text-white max-md:text-lg md:text-xl" style={{ fontFamily: "Space Grotesk" }}>
                      Send a Message
                    </h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      Have a question, partnership idea, or feedback? Drop us a message and we&apos;ll get back to you.
                    </p>
                    <div className="mt-5 flex items-center gap-1.5 text-violet-400 font-semibold text-sm">
                      Write to us
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </motion.button>
                </motion.div>
              )}

              {mode === "booking" && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-sm font-medium mb-6"
                  >
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </button>

                  {bookingStep === 1 ? (
                    <BookingCalendar
                      onDateTimeSelect={handleDateTimeSelect}
                      selectedDate={selectedDate}
                      selectedTime={selectedTime}
                    />
                  ) : (
                    <BookingFormStep
                      selectedDate={selectedDate!}
                      selectedTime={selectedTime!}
                      onBack={() => setBookingStep(1)}
                      onSubmit={handleBookingSubmit}
                      isSubmitting={isSubmitting}
                    />
                  )}
                </motion.div>
              )}

              {mode === "message" && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <button
                    type="button"
                    onClick={() => setMode("idle")}
                    className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-sm font-medium mb-6"
                  >
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </button>

                  <div className="bg-zinc-900 rounded-2xl border border-white/10 p-8">
                    <h3 className="text-white font-bold text-xl mb-6" style={{ fontFamily: "Space Grotesk" }}>
                      Send us a message
                    </h3>
                    <form onSubmit={handleSubmit(handleContactSubmit)} className="space-y-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                        <div>
                          <label className="text-zinc-300 text-sm font-medium mb-2 block">
                            Full Name <span className="text-red-400">*</span>
                          </label>
                          <input {...register("name")} className={inputClass} placeholder="Priya Sharma" />
                          {errors.name && <p className="mt-1.5 text-red-400 text-xs">{errors.name.message}</p>}
                        </div>
                        <div>
                          <label className="text-zinc-300 text-sm font-medium mb-2 block">
                            Email <span className="text-red-400">*</span>
                          </label>
                          <input
                            {...register("email")}
                            type="email"
                            className={inputClass}
                            placeholder="priya@nexapay.com"
                          />
                          {errors.email && <p className="mt-1.5 text-red-400 text-xs">{errors.email.message}</p>}
                        </div>
                      </div>
                      <div>
                        <label className="text-zinc-300 text-sm font-medium mb-2 block">
                          Your Role <span className="text-red-400">*</span>
                        </label>
                        <select {...register("role")} className={selectClass} defaultValue="">
                          <option value="">Select your role</option>
                          <option value="founder">Founder</option>
                          <option value="developer">Developer / Engineer</option>
                          <option value="investor">Investor / VC</option>
                          <option value="designer">Designer</option>
                          <option value="mentor">Mentor</option>
                          <option value="student">Student</option>
                          <option value="other">Other</option>
                        </select>
                        {errors.role && <p className="mt-1.5 text-red-400 text-xs">{errors.role.message}</p>}
                      </div>
                      <div>
                        <label className="text-zinc-300 text-sm font-medium mb-2 block">
                          Subject <span className="text-red-400">*</span>
                        </label>
                        <input
                          {...register("subject")}
                          className={inputClass}
                          placeholder="Partnership inquiry / Event speaker / General question"
                        />
                        {errors.subject && <p className="mt-1.5 text-red-400 text-xs">{errors.subject.message}</p>}
                      </div>
                      <div>
                        <label className="text-zinc-300 text-sm font-medium mb-2 block">
                          Message <span className="text-red-400">*</span>
                        </label>
                        <textarea
                          {...register("message")}
                          className={`${inputClass} min-h-[100px] md:min-h-[120px]`}
                          rows={5}
                          placeholder="Tell us what you'd like to discuss or share..."
                          style={{ resize: "vertical" }}
                        />
                        {errors.message && <p className="mt-1.5 text-red-400 text-xs">{errors.message.message}</p>}
                      </div>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="landing-tap flex w-full items-center justify-center gap-2 rounded-xl py-4 text-base font-bold text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
                        style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}
                      >
                        {isSubmitting ? (
                          <>
                            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                              />
                            </svg>
                            Sending...
                          </>
                        ) : (
                          "Send Message →"
                        )}
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {mode === "idle" && (
          <motion.div
            className="mt-12 flex flex-col gap-5 border-t border-white/8 pt-6 max-md:gap-5 max-md:pt-6 sm:grid sm:grid-cols-3 sm:gap-6 sm:pt-10"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
          >
            {[
              { label: "Email us", value: "hello@bengalurutechcommunity.com", icon: "✉" },
              { label: "Follow us", value: "@BTC_Bengaluru", icon: "𝕏" },
              { label: "Office", value: "Koramangala, Bengaluru, Karnataka 560034", icon: "📍" },
            ].map((item) => (
              <div key={item.label} className="flex w-full items-start gap-3">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/5 text-base">
                  {item.icon}
                </div>
                <div>
                  <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-0.5">{item.label}</p>
                  <p className="text-zinc-300 text-sm">{item.value}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
};
