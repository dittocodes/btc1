"""Recurring mentor availability → bookable slots with buffer between sessions."""

from __future__ import annotations

import re
from datetime import date, datetime, time, timedelta

DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

_TIME_RE = re.compile(r"^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$", re.I)


def parse_clock(value: str) -> time:
    raw = value.strip()
    m = _TIME_RE.match(raw)
    if not m:
        raise ValueError(f"Invalid time: {value}")
    hour = int(m.group(1))
    minute = int(m.group(2))
    meridiem = (m.group(3) or "").upper()
    if meridiem == "PM" and hour < 12:
        hour += 12
    if meridiem == "AM" and hour == 12:
        hour = 0
    if hour > 23 or minute > 59:
        raise ValueError(f"Invalid time: {value}")
    return time(hour, minute)


def format_clock_12h(value: time) -> str:
    hour = value.hour
    minute = value.minute
    meridiem = "AM" if hour < 12 else "PM"
    display_hour = hour % 12 or 12
    return f"{display_hour}:{minute:02d} {meridiem}"


def format_clock_24h(value: time) -> str:
    return f"{value.hour:02d}:{value.minute:02d}"


def _minutes_since_midnight(value: time) -> int:
    return value.hour * 60 + value.minute


def _time_from_minutes(total: int) -> time:
    return time(total // 60, total % 60)


def availability_day_labels(slots: list[dict]) -> list[str]:
    days = sorted({int(s["day_of_week"]) for s in slots})
    return [DAY_LABELS[d] for d in days if 0 <= d <= 6]


def split_window_into_sessions(
    start: time,
    end: time,
    *,
    session_minutes: int,
    buffer_minutes: int,
) -> list[tuple[time, time]]:
    """Return session start times that fit inside [start, end] with buffer gaps."""
    if session_minutes <= 0:
        return []
    step = session_minutes + buffer_minutes
    start_m = _minutes_since_midnight(start)
    end_m = _minutes_since_midnight(end)
    sessions: list[tuple[time, time]] = []
    cursor = start_m
    while cursor + session_minutes <= end_m:
        session_start = _time_from_minutes(cursor)
        session_end = _time_from_minutes(cursor + session_minutes)
        sessions.append((session_start, session_end))
        cursor += step
    return sessions


def _booking_intervals(
    bookings: list[datetime],
    *,
    session_minutes: int,
    buffer_minutes: int,
) -> list[tuple[int, int]]:
    intervals: list[tuple[int, int]] = []
    for scheduled_at in bookings:
        start_m = scheduled_at.hour * 60 + scheduled_at.minute
        end_m = start_m + session_minutes + buffer_minutes
        intervals.append((start_m, end_m))
    return intervals


def _overlaps(candidate_start: int, candidate_end: int, blocked: list[tuple[int, int]]) -> bool:
    for block_start, block_end in blocked:
        if candidate_start < block_end and candidate_end > block_start:
            return True
    return False


def available_slots_for_date(
    *,
    target_date: date,
    recurring_slots: list[dict],
    existing_bookings: list[datetime],
    session_minutes: int = 60,
    buffer_minutes: int = 15,
) -> list[dict]:
    """Bookable sessions on a calendar day from weekly templates minus conflicts."""
    dow = target_date.weekday()
    # Python weekday: Mon=0 … Sun=6 — map to Sun=0 … Sat=6
    dow_sun0 = (dow + 1) % 7
    day_templates = [s for s in recurring_slots if int(s["day_of_week"]) == dow_sun0]
    if not day_templates:
        return []

    blocked = _booking_intervals(
        [b for b in existing_bookings if b.date() == target_date],
        session_minutes=session_minutes,
        buffer_minutes=buffer_minutes,
    )

    results: list[dict] = []
    seen: set[str] = set()
    for template in day_templates:
        start = parse_clock(str(template["start_time"]))
        end = parse_clock(str(template["end_time"]))
        for session_start, session_end in split_window_into_sessions(
            start, end, session_minutes=session_minutes, buffer_minutes=buffer_minutes
        ):
            start_m = _minutes_since_midnight(session_start)
            end_m = _minutes_since_midnight(session_end) + buffer_minutes
            if _overlaps(start_m, end_m, blocked):
                continue
            label = format_clock_12h(session_start)
            key = format_clock_24h(session_start)
            if key in seen:
                continue
            seen.add(key)
            results.append(
                {
                    "label": label,
                    "start": key,
                    "end": format_clock_24h(session_end),
                    "date": target_date.isoformat(),
                }
            )

    results.sort(key=lambda s: s["start"])
    return results


def parse_booking_datetime(date_str: str, slot_label: str) -> datetime:
    day = date.fromisoformat(date_str[:10])
    clock = parse_clock(slot_label)
    return datetime.combine(day, clock)
