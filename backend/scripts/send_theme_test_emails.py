import asyncio
from datetime import datetime

from app.tasks import send_email


TO_EMAIL = "dittomohan22@gmail.com"


def wrap_email(title: str, subtitle: str, content_html: str, cta_text: str, cta_link: str) -> str:
    return f"""
<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f4f2ff;font-family:Inter,Segoe UI,Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;">
      <tr>
        <td align="center">
          <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #ece9ff;">
            <tr>
              <td style="padding:28px 32px;background:linear-gradient(135deg,#7c3aed,#8b5cf6,#a78bfa);color:#ffffff;">
                <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;opacity:.9;">Bengaluru Tech Community</div>
                <h1 style="margin:10px 0 8px 0;font-size:30px;line-height:1.2;">{title}</h1>
                <p style="margin:0;font-size:15px;opacity:.95;">{subtitle}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;color:#1f1235;">
                {content_html}
                <div style="margin-top:24px;">
                  <a href="{cta_link}" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#8b5cf6);color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:600;">{cta_text}</a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;background:#faf9ff;color:#6b6180;font-size:12px;">
                Sent at {datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")} UTC · This is a test email template set.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
"""


def build_messages() -> list[dict]:
    return [
        {
            "subject": "Welcome to Bengaluru Tech Community",
            "title": "Welcome aboard",
            "subtitle": "Your profile is now part of Bengaluru's builder network.",
            "content": """
              <p style="margin:0 0 12px 0;">Hi Ditto,</p>
              <p style="margin:0 0 12px 0;">Thanks for joining. You can now explore talent, events, mentorship, fund, marketplace and forum modules.</p>
              <div style="padding:14px;border-radius:10px;background:#f5f1ff;border:1px solid #e7ddff;">
                <strong style="color:#5b21b6;">Starter checklist</strong>
                <ul style="margin:8px 0 0 18px;padding:0;">
                  <li>Complete profile</li>
                  <li>Join one event</li>
                  <li>Post your first thread</li>
                </ul>
              </div>
            """,
            "cta_text": "Open Dashboard",
            "cta_link": "http://localhost:8080/app",
        },
        {
            "subject": "Event RSVP Confirmed - Bengaluru Fintech Meetup",
            "title": "RSVP confirmed",
            "subtitle": "You're on the attendee list.",
            "content": """
              <p style="margin:0 0 12px 0;">Your seat is locked for <strong>Bengaluru Fintech Meetup</strong>.</p>
              <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
                <tr><td style="padding:8px 0;color:#6b6180;">Date & Time</td><td style="padding:8px 0;font-weight:600;">Wed, 29 Apr · 6:30 PM</td></tr>
                <tr><td style="padding:8px 0;color:#6b6180;">Location</td><td style="padding:8px 0;font-weight:600;">WeWork Galaxy, Residency Rd</td></tr>
              </table>
            """,
            "cta_text": "View Event",
            "cta_link": "http://localhost:8080/app/events/bengaluru-fintech-meetup",
        },
        {
            "subject": "New Talent Match - 94% Founding Engineer Fit",
            "title": "High match opportunity",
            "subtitle": "A new role matches your profile strongly.",
            "content": """
              <p style="margin:0 0 12px 0;">We found a high-signal role for you:</p>
              <div style="padding:14px;border-radius:10px;background:#f5f1ff;border:1px solid #e7ddff;">
                <div style="font-size:12px;text-transform:uppercase;color:#6d28d9;font-weight:700;">Talent Board</div>
                <div style="font-size:20px;font-weight:700;margin-top:6px;">Founding Backend Engineer</div>
                <div style="margin-top:6px;color:#4b5563;">NexaPay · Bengaluru/Remote · 94% match</div>
              </div>
            """,
            "cta_text": "Review Match",
            "cta_link": "http://localhost:8080/app/talent",
        },
        {
            "subject": "Mentorship Session Booked Successfully",
            "title": "Session booked",
            "subtitle": "Your mentorship booking is confirmed.",
            "content": """
              <p style="margin:0 0 12px 0;">Your session with <strong>Meera Iyer</strong> is confirmed.</p>
              <div style="padding:14px;border-radius:10px;background:#f5f1ff;border:1px solid #e7ddff;">
                <div><strong>Topic:</strong> Engineering leadership for 0→1 startups</div>
                <div style="margin-top:6px;"><strong>When:</strong> Friday, 4:00 PM IST</div>
                <div style="margin-top:6px;"><strong>Duration:</strong> 60 minutes</div>
              </div>
            """,
            "cta_text": "Open Booking",
            "cta_link": "http://localhost:8080/app/mentorship",
        },
        {
            "subject": "Weekly Community Digest - Top Signals",
            "title": "Your weekly digest",
            "subtitle": "Top updates from BTC this week.",
            "content": """
              <ul style="margin:0 0 0 18px;padding:0;">
                <li style="margin-bottom:8px;">3 new events published</li>
                <li style="margin-bottom:8px;">12 high-match talent opportunities</li>
                <li style="margin-bottom:8px;">5 new fund panels opened</li>
                <li style="margin-bottom:8px;">18 unread forum threads in your channels</li>
              </ul>
            """,
            "cta_text": "View All Updates",
            "cta_link": "http://localhost:8080/app",
        },
    ]


async def main() -> None:
    messages = build_messages()
    for i, item in enumerate(messages, start=1):
        html = wrap_email(
            title=item["title"],
            subtitle=item["subtitle"],
            content_html=item["content"],
            cta_text=item["cta_text"],
            cta_link=item["cta_link"],
        )
        await send_email(
            to_email=TO_EMAIL,
            subject=item["subject"],
            text_body=f"{item['title']} - {item['subtitle']}",
            html_body=html,
        )
        print(f"SENT_{i}: {item['subject']}")
        await asyncio.sleep(0.4)


if __name__ == "__main__":
    asyncio.run(main())
