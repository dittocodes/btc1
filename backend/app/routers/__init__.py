from fastapi import APIRouter

from app.routers.admin import router as admin_router
from app.routers.auth import router as auth_router
from app.routers.registration import router as registration_router
from app.routers.cofounder import router as cofounder_router
from app.routers.events import router as events_router
from app.routers.forum import router as forum_router
from app.routers.fund import router as fund_router
from app.routers.marketplace import router as marketplace_router
from app.routers.mentorship import router as mentorship_router
from app.routers.messages import router as messages_router
from app.routers.notifications import router as notifications_router
from app.routers.search import router as search_router
from app.routers.community import router as community_router
from app.routers.mentor_availability import router as mentor_availability_router
from app.routers.mentorship_bookings import router as mentorship_bookings_router
from app.routers.payments import router as payments_router
from app.routers.talent import router as talent_router
from app.routers.users import router as users_router

api_router = APIRouter(prefix="/api")
api_router.include_router(auth_router)
api_router.include_router(registration_router)
api_router.include_router(users_router)
api_router.include_router(talent_router)
api_router.include_router(events_router)
api_router.include_router(forum_router)
api_router.include_router(fund_router)
api_router.include_router(mentorship_router)
api_router.include_router(cofounder_router)
api_router.include_router(marketplace_router)
api_router.include_router(messages_router)
api_router.include_router(notifications_router)
api_router.include_router(admin_router)
api_router.include_router(search_router)
api_router.include_router(community_router)
api_router.include_router(mentor_availability_router)
api_router.include_router(mentorship_bookings_router)
api_router.include_router(payments_router)
