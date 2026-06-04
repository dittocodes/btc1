import asyncio
import smtplib
from email.message import EmailMessage

from arq.connections import RedisSettings

from app.config import settings


def _send_email_sync(
    to_email: str,
    subject: str,
    text_body: str | None = None,
    html_body: str | None = None,
    from_email: str | None = None,
) -> None:
    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = from_email or settings.SMTP_FROM_EMAIL
    message["To"] = to_email

    plain = text_body or "This is a notification from Bengaluru Tech Community."
    message.set_content(plain)
    if html_body:
        message.add_alternative(html_body, subtype="html")

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20) as smtp:
        if settings.SMTP_USE_TLS:
            smtp.starttls()
        smtp.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
        smtp.send_message(message)


async def send_email(
    to_email: str,
    subject: str,
    text_body: str | None = None,
    html_body: str | None = None,
    from_email: str | None = None,
) -> None:
    if not to_email:
        raise ValueError("to_email is required")
    if not subject:
        raise ValueError("subject is required")
    await asyncio.to_thread(_send_email_sync, to_email, subject, text_body, html_body, from_email)


async def send_email_task(payload: dict) -> None:
    await send_email(
        to_email=payload.get("to_email", ""),
        subject=payload.get("subject", ""),
        text_body=payload.get("text_body"),
        html_body=payload.get("html_body"),
        from_email=payload.get("from_email"),
    )


async def matching_task(_: dict) -> None:
    return None


class WorkerSettings:
    functions = [send_email_task, matching_task]
    redis_settings = RedisSettings.from_dsn(settings.REDIS_URL)
