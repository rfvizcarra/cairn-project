from datetime import date, datetime, time
from typing import Optional
from pydantic import BaseModel, UUID4


# ── Assignments ──────────────────────────────────────────────

class AssignmentCreate(BaseModel):
    title: str
    subject: str
    start_date: date
    due_date: date
    description: Optional[str] = None


class AssignmentUpdate(BaseModel):
    title: Optional[str] = None
    subject: Optional[str] = None
    start_date: Optional[date] = None
    due_date: Optional[date] = None
    description: Optional[str] = None
    status: Optional[str] = None


class AssignmentOut(BaseModel):
    id: UUID4
    user_id: UUID4
    title: str
    subject: str
    description: Optional[str]
    start_date: Optional[date]
    due_date: date
    brief_url: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime


# ── Tasks ────────────────────────────────────────────────────

class TaskCreate(BaseModel):
    title: str
    due_date: date
    start_date: Optional[date] = None
    description: Optional[str] = None
    sort_order: int = 0


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[date] = None
    due_date: Optional[date] = None
    is_completed: Optional[bool] = None
    sort_order: Optional[int] = None


class TaskReorderItem(BaseModel):
    id: UUID4
    sort_order: int


class TaskOut(BaseModel):
    id: UUID4
    assignment_id: UUID4
    user_id: UUID4
    title: str
    description: Optional[str]
    start_date: Optional[date]
    due_date: date
    is_completed: bool
    is_ai_generated: bool
    sort_order: int
    created_at: datetime
    updated_at: datetime


# ── User Preferences ─────────────────────────────────────────

class PreferencesUpdate(BaseModel):
    email_digest: Optional[bool] = None
    digest_time: Optional[time] = None


class PreferencesOut(BaseModel):
    user_id: UUID4
    email_digest: bool
    digest_time: time
    updated_at: datetime
