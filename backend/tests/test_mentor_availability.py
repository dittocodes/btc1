from datetime import date, datetime

from app.mentor_availability import available_slots_for_date, parse_booking_datetime


def test_available_slots_respects_buffer():
    recurring = [{"day_of_week": 3, "start_time": "10:00", "end_time": "17:00"}]
    target = date(2026, 7, 15)  # Wednesday
    existing = [datetime(2026, 7, 15, 14, 0)]
    slots = available_slots_for_date(
        target_date=target,
        recurring_slots=recurring,
        existing_bookings=existing,
        session_minutes=60,
        buffer_minutes=15,
    )
    labels = {s["label"] for s in slots}
    assert "2:00 PM" not in labels
    assert "10:00 AM" in labels


def test_parse_booking_datetime_accepts_12h():
    dt = parse_booking_datetime("2026-07-15", "2:00 PM")
    assert dt.hour == 14
    assert dt.minute == 0
