import asyncio
from datetime import datetime

from sqlalchemy import select

from app.database import AsyncSessionLocal, engine
from app import models
from app.security import hash_password
from app.profile_service import sync_user_profile_row
from seeds.seed_data import SEED_DOMAIN_RECORDS, SEED_USERS, seed_password_for


async def seed_users() -> None:
    async with AsyncSessionLocal() as db:
        for u in SEED_USERS:
            payload = dict(u)
            user_id = payload.pop("id")
            slug = payload.pop("slug")
            email = payload.pop("email")
            name = payload.pop("name")
            role = payload.pop("role")
            payload["id"] = user_id
            payload["role"] = role
            pwd_hash = hash_password(seed_password_for(email, role))

            row = (await db.execute(select(models.User).where(models.User.id == user_id))).scalar_one_or_none()
            if row:
                row.slug = slug
                row.email = email
                row.name = name
                row.role = role
                row.status = "approved"
                row.password_hash = pwd_hash
                row.payload = payload
            else:
                row = models.User(
                    id=user_id,
                    slug=slug,
                    email=email,
                    name=name,
                    role=role,
                    status="approved",
                    password_hash=pwd_hash,
                    payload=payload,
                )
                db.add(row)
                await db.flush()
            await sync_user_profile_row(db, row, payload)
        await db.commit()


async def seed_domains() -> None:
    async with AsyncSessionLocal() as db:
        for domain, external_id, payload in SEED_DOMAIN_RECORDS:
            exists = (
                await db.execute(
                    select(models.JsonRecord).where(models.JsonRecord.domain == domain, models.JsonRecord.external_id == external_id)
                )
            ).scalar_one_or_none()
            if exists:
                continue
            db.add(
                models.JsonRecord(
                    domain=domain,
                    external_id=external_id,
                    title=payload.get("title"),
                    owner_id=payload.get("ownerId"),
                    payload=payload,
                    content=payload.get("description") or payload.get("body"),
                )
            )
        await db.commit()


async def seed_normalized_tables() -> None:
    async with AsyncSessionLocal() as db:
        if not (await db.execute(select(models.User).where(models.User.id == "u1"))).scalar_one_or_none():
            return

        # Identity/Profile
        if not (await db.execute(select(models.UserProfile).where(models.UserProfile.user_id == "u1"))).scalar_one_or_none():
            db.add(
                models.UserProfile(
                    user_id="u1",
                    company="NexaPay",
                    title="Founder & CEO",
                    avatar_url="https://i.pravatar.cc/150?u=priya-sharma",
                    location="Indiranagar, Bengaluru",
                    verified=True,
                )
            )
        if not (await db.execute(select(models.UserSkill).where(models.UserSkill.id == "usk-1"))).scalar_one_or_none():
            db.add(models.UserSkill(id="usk-1", user_id="u1", name="Fintech", level=5))
        if not (await db.execute(select(models.UserLink).where(models.UserLink.id == "ul-1"))).scalar_one_or_none():
            db.add(models.UserLink(id="ul-1", user_id="u1", platform="linkedin", url="https://linkedin.com/in/priya"))
        if not (await db.execute(select(models.UserOpenTo).where(models.UserOpenTo.id == "uo-1"))).scalar_one_or_none():
            db.add(models.UserOpenTo(id="uo-1", user_id="u1", value="Hiring"))
        if not (await db.execute(select(models.UserInterest).where(models.UserInterest.id == "ui-1"))).scalar_one_or_none():
            db.add(models.UserInterest(id="ui-1", user_id="u1", value="Payments"))
        if not (await db.execute(select(models.UserProject).where(models.UserProject.id == "up-1"))).scalar_one_or_none():
            db.add(models.UserProject(id="up-1", user_id="u1", name="NexaPay Core API"))
        if not (await db.execute(select(models.UserEndorsement).where(models.UserEndorsement.id == "ue-1"))).scalar_one_or_none():
            db.add(models.UserEndorsement(id="ue-1", user_id="u1", from_name="Rahul Verma", text="Strong execution speed."))

        # Talent
        if not (await db.execute(select(models.Listing).where(models.Listing.id == "lst-1"))).scalar_one_or_none():
            db.add(
                models.Listing(
                    id="lst-1",
                    creator_id="u1",
                    type="job",
                    title="Founding Backend Engineer",
                    company_name="NexaPay",
                    status="active",
                )
            )
        if not (await db.execute(select(models.ListingTag).where(models.ListingTag.id == "ltag-1"))).scalar_one_or_none():
            db.add(models.ListingTag(id="ltag-1", listing_id="lst-1", tag="python"))
        if not (await db.execute(select(models.Application).where(models.Application.id == "app-1"))).scalar_one_or_none():
            db.add(models.Application(id="app-1", listing_id="lst-1", applicant_id="u2", stage="shortlisted"))
        if not (await db.execute(select(models.SavedListing).where(models.SavedListing.id == "sl-1"))).scalar_one_or_none():
            db.add(models.SavedListing(id="sl-1", user_id="u2", listing_id="lst-1"))
        if not (
            await db.execute(select(models.ApplicationStageEvent).where(models.ApplicationStageEvent.id == "ase-1"))
        ).scalar_one_or_none():
            db.add(models.ApplicationStageEvent(id="ase-1", application_id="app-1", from_stage="new", to_stage="shortlisted"))

        # Events
        if not (await db.execute(select(models.Event).where(models.Event.id == "evt-1"))).scalar_one_or_none():
            db.add(
                models.Event(
                    id="evt-1",
                    host_id="u1",
                    title="Bengaluru Fintech Meetup",
                    slug="bengaluru-fintech-meetup",
                    category="meetup",
                    start_time=datetime.now(),
                    status="approved",
                )
            )
        if not (await db.execute(select(models.EventAttendee).where(models.EventAttendee.id == "ea-1"))).scalar_one_or_none():
            db.add(models.EventAttendee(id="ea-1", event_id="evt-1", user_id="u2", status="going"))
        if not (
            await db.execute(select(models.EventAgendaItem).where(models.EventAgendaItem.id == "eai-1"))
        ).scalar_one_or_none():
            db.add(models.EventAgendaItem(id="eai-1", event_id="evt-1", sort_order=1, title="Opening note"))
        if not (await db.execute(select(models.EventSpeaker).where(models.EventSpeaker.id == "esp-1"))).scalar_one_or_none():
            db.add(models.EventSpeaker(id="esp-1", event_id="evt-1", user_id="u1", name="Priya Sharma"))

        # Forum
        if not (await db.execute(select(models.Channel).where(models.Channel.id == "ch-1"))).scalar_one_or_none():
            db.add(models.Channel(id="ch-1", name="general", description="General community channel"))
        if not (
            await db.execute(select(models.ChannelAllowedRole).where(models.ChannelAllowedRole.id == "car-1"))
        ).scalar_one_or_none():
            db.add(models.ChannelAllowedRole(id="car-1", channel_id="ch-1", role="member"))
        if not (await db.execute(select(models.Thread).where(models.Thread.id == "thr-1"))).scalar_one_or_none():
            db.add(models.Thread(id="thr-1", channel_id="ch-1", author_id="u1", title="Welcome to BTC", body="Say hi!"))
        if not (await db.execute(select(models.Reply).where(models.Reply.id == "rep-1"))).scalar_one_or_none():
            db.add(models.Reply(id="rep-1", thread_id="thr-1", author_id="u2", body="Glad to be here."))
        if not (await db.execute(select(models.Vote).where(models.Vote.id == "v-1"))).scalar_one_or_none():
            db.add(models.Vote(id="v-1", user_id="u2", target_type="thread", target_id="thr-1", direction=1))
        if not (await db.execute(select(models.ThreadTag).where(models.ThreadTag.id == "tt-1"))).scalar_one_or_none():
            db.add(models.ThreadTag(id="tt-1", thread_id="thr-1", tag="intro"))

        # Fund
        if not (await db.execute(select(models.FundPanel).where(models.FundPanel.id == "fp-1"))).scalar_one_or_none():
            db.add(
                models.FundPanel(
                    id="fp-1",
                    founder_id="u1",
                    startup_name="NexaPay",
                    stage="seed",
                    status="active",
                )
            )
        if not (
            await db.execute(select(models.FundPanelHighlight).where(models.FundPanelHighlight.id == "fph-1"))
        ).scalar_one_or_none():
            db.add(models.FundPanelHighlight(id="fph-1", panel_id="fp-1", highlight="UPI reconciliation automation"))
        if not (await db.execute(select(models.FundNda).where(models.FundNda.id == "fnda-1"))).scalar_one_or_none():
            db.add(models.FundNda(id="fnda-1", panel_id="fp-1", investor_id="u7", signed_name="Admin BTC"))
        if not (
            await db.execute(select(models.FundDeckView).where(models.FundDeckView.id == "fdv-1"))
        ).scalar_one_or_none():
            db.add(models.FundDeckView(id="fdv-1", panel_id="fp-1", investor_id="u7", pages_viewed=12))
        if not (
            await db.execute(select(models.FundMeetingRequest).where(models.FundMeetingRequest.id == "fmr-1"))
        ).scalar_one_or_none():
            db.add(models.FundMeetingRequest(id="fmr-1", panel_id="fp-1", investor_id="u7", status="pending"))

        # Mentorship
        if not (await db.execute(select(models.Mentor).where(models.Mentor.user_id == "u2"))).scalar_one_or_none():
            db.add(models.Mentor(user_id="u2", rating="4.9", sessions=42, price_per_hour=1500))
        if not (await db.execute(select(models.Mentor).where(models.Mentor.user_id == "u5"))).scalar_one_or_none():
            db.add(
                models.Mentor(
                    user_id="u5",
                    rating="4.9",
                    sessions=184,
                    price_per_hour=2500,
                    response_time="< 4 hours",
                    bio="Ex-VP Eng at Flipkart. Will tell you the truth about your org chart.",
                )
            )
        if not (
            await db.execute(select(models.MentorExpertise).where(models.MentorExpertise.id == "me-1"))
        ).scalar_one_or_none():
            db.add(models.MentorExpertise(id="me-1", mentor_id="u2", value="Backend Architecture"))
        if not (
            await db.execute(select(models.MentorExpertise).where(models.MentorExpertise.id == "me-5"))
        ).scalar_one_or_none():
            db.add(models.MentorExpertise(id="me-5", mentor_id="u5", value="Eng Leadership"))
            db.add(models.MentorExpertise(id="me-5b", mentor_id="u5", value="Org Design"))
        if not (await db.execute(select(models.MentorSlot).where(models.MentorSlot.id == "ms-1"))).scalar_one_or_none():
            db.add(models.MentorSlot(id="ms-1", mentor_id="u2", day_of_week=2, start_time="18:00", end_time="19:00"))
        for slot_id, dow, start, end in [
            ("ms-5-mon", 1, "10:00", "17:00"),
            ("ms-5-wed", 3, "10:00", "17:00"),
            ("ms-5-fri", 5, "10:00", "17:00"),
        ]:
            if not (await db.execute(select(models.MentorSlot).where(models.MentorSlot.id == slot_id))).scalar_one_or_none():
                db.add(models.MentorSlot(id=slot_id, mentor_id="u5", day_of_week=dow, start_time=start, end_time=end))
        if not (
            await db.execute(select(models.MentorSessionType).where(models.MentorSessionType.id == "mst-1"))
        ).scalar_one_or_none():
            db.add(models.MentorSessionType(id="mst-1", mentor_id="u2", name="Career Guidance", duration_minutes=60, price=1500))
        if not (await db.execute(select(models.Booking).where(models.Booking.id == "bk-1"))).scalar_one_or_none():
            db.add(models.Booking(id="bk-1", mentor_id="u2", mentee_id="u1", session_type_id="mst-1", scheduled_at=datetime.now()))
        if not (
            await db.execute(select(models.BookingReview).where(models.BookingReview.id == "br-1"))
        ).scalar_one_or_none():
            db.add(models.BookingReview(id="br-1", booking_id="bk-1", rating=5, review_text="Very practical session."))

        # Cofounder
        if not (
            await db.execute(select(models.CofounderProfile).where(models.CofounderProfile.user_id == "u1"))
        ).scalar_one_or_none():
            db.add(models.CofounderProfile(user_id="u1", commitment="Full-time"))
        if not (
            await db.execute(
                select(models.CofounderProfileSkillOffered).where(models.CofounderProfileSkillOffered.id == "cso-1")
            )
        ).scalar_one_or_none():
            db.add(models.CofounderProfileSkillOffered(id="cso-1", user_id="u1", value="Product Strategy"))
        if not (
            await db.execute(
                select(models.CofounderProfileSkillNeeded).where(models.CofounderProfileSkillNeeded.id == "csn-1")
            )
        ).scalar_one_or_none():
            db.add(models.CofounderProfileSkillNeeded(id="csn-1", user_id="u1", value="Growth Marketing"))
        if not (
            await db.execute(select(models.CofounderMatch).where(models.CofounderMatch.id == "cm-1"))
        ).scalar_one_or_none():
            db.add(models.CofounderMatch(id="cm-1", user_a_id="u1", user_b_id="u2", score=94, status="discovered"))

        # Marketplace
        if not (await db.execute(select(models.Product).where(models.Product.id == "prd-1"))).scalar_one_or_none():
            db.add(models.Product(id="prd-1", seller_id="u2", name="GTM Template Pack", category="templates", status="active"))
        if not (
            await db.execute(select(models.ProductImage).where(models.ProductImage.id == "pi-1"))
        ).scalar_one_or_none():
            db.add(models.ProductImage(id="pi-1", product_id="prd-1", image_url="https://picsum.photos/seed/gtm/600/400"))
        if not (await db.execute(select(models.Order).where(models.Order.id == "ord-1"))).scalar_one_or_none():
            db.add(models.Order(id="ord-1", product_id="prd-1", buyer_id="u1", amount=4999, status="paid"))
        if not (
            await db.execute(select(models.ProductReview).where(models.ProductReview.id == "prv-1"))
        ).scalar_one_or_none():
            db.add(models.ProductReview(id="prv-1", product_id="prd-1", user_id="u1", rating=5, comment="Useful templates."))

        # Messaging & notifications
        if not (
            await db.execute(select(models.Conversation).where(models.Conversation.id == "conv-1"))
        ).scalar_one_or_none():
            db.add(models.Conversation(id="conv-1", context="mentorship"))
        if not (
            await db.execute(
                select(models.ConversationParticipant).where(models.ConversationParticipant.id == "cp-1")
            )
        ).scalar_one_or_none():
            db.add(models.ConversationParticipant(id="cp-1", conversation_id="conv-1", user_id="u1"))
        if not (
            await db.execute(
                select(models.ConversationParticipant).where(models.ConversationParticipant.id == "cp-2")
            )
        ).scalar_one_or_none():
            db.add(models.ConversationParticipant(id="cp-2", conversation_id="conv-1", user_id="u2"))
        if not (await db.execute(select(models.Message).where(models.Message.id == "msg-1"))).scalar_one_or_none():
            db.add(models.Message(id="msg-1", conversation_id="conv-1", sender_id="u1", body="Hello Rahul!"))
        if not (
            await db.execute(select(models.Notification).where(models.Notification.id == "noti-1"))
        ).scalar_one_or_none():
            db.add(models.Notification(id="noti-1", user_id="u2", type="system", title="Welcome", body="Welcome to BTC"))

        # Admin/moderation
        if not (
            await db.execute(select(models.ApprovalItem).where(models.ApprovalItem.id == "ai-1"))
        ).scalar_one_or_none():
            db.add(
                models.ApprovalItem(
                    id="ai-1",
                    type="registration",
                    target_id="u2",
                    submitted_by="u2",
                    status="pending",
                )
            )
        if not (
            await db.execute(select(models.ApprovalAction).where(models.ApprovalAction.id == "aa-1"))
        ).scalar_one_or_none():
            db.add(models.ApprovalAction(id="aa-1", approval_item_id="ai-1", action="created", actor_id="u7"))
        if not (await db.execute(select(models.AuditLog).where(models.AuditLog.id == "al-1"))).scalar_one_or_none():
            db.add(models.AuditLog(id="al-1", actor_id="u7", action="seed.normalized", target_table="users", target_id="u1"))

        await db.commit()


async def run() -> None:
    await seed_users()
    await seed_domains()
    await seed_normalized_tables()
    await engine.dispose()
    print("Seed complete.")


if __name__ == "__main__":
    asyncio.run(run())
