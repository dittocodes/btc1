from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str
    role: str = "founder"


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class SetPasswordRequest(BaseModel):
    token: str = Field(min_length=10)
    password: str = Field(min_length=8)


class UserLinksUpdate(BaseModel):
    linkedin: str | None = None
    github: str | None = None
    twitter: str | None = None
    website: str | None = None


class SkillUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    level: int = Field(default=70, ge=0, le=100)


class ProfileUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    title: str | None = Field(default=None, min_length=2, max_length=150)
    company: str | None = Field(default=None, max_length=150)
    bio: str | None = Field(default=None, min_length=0, max_length=2000)
    location: str | None = Field(default=None, max_length=200)
    openTo: list[str] | None = None
    skills: list[SkillUpdate] | None = None
    avatarUrl: str | None = Field(default=None, max_length=500)
    coverGradient: str | None = Field(default=None, max_length=500)
    links: UserLinksUpdate | None = None


class AvatarUploadResponse(BaseModel):
    avatarUrl: str


class GenericUpsertRequest(BaseModel):
    external_id: str
    title: str | None = None
    owner_id: str | None = None
    role_gate: str | None = None
    status: str | None = None
    score: int | None = None
    content: str | None = None
    payload: dict
    meta: dict = Field(default_factory=dict)
