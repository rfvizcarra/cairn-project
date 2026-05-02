from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, UUID4
from datetime import date, datetime
from typing import Optional
from backend.auth.middleware import get_current_user
from backend.db.supabase_client import get_supabase

router = APIRouter(prefix="/api/exams", tags=["exams"])


class ExamCreate(BaseModel):
    title: str
    subject: str
    exam_date: date
    description: Optional[str] = None
    location: Optional[str] = None


class ExamUpdate(BaseModel):
    title: Optional[str] = None
    subject: Optional[str] = None
    exam_date: Optional[date] = None
    description: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None


class ExamOut(BaseModel):
    id: UUID4
    user_id: UUID4
    title: str
    subject: str
    description: Optional[str]
    exam_date: date
    location: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime


def _check_found(data, exam_id: str):
    if not data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"Exam {exam_id} not found")
    return data[0]


@router.get("", response_model=list[ExamOut])
async def list_exams(user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    result = (
        supabase.table("exams")
        .select("*")
        .eq("user_id", user["id"])
        .order("exam_date", desc=False)
        .execute()
    )
    return result.data


@router.post("", response_model=ExamOut, status_code=status.HTTP_201_CREATED)
async def create_exam(
    payload: ExamCreate,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    row = payload.model_dump()
    row["user_id"] = user["id"]
    row["exam_date"] = str(row["exam_date"])
    result = supabase.table("exams").insert(row).execute()
    return result.data[0]


@router.get("/{exam_id}", response_model=ExamOut)
async def get_exam(exam_id: str, user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    result = (
        supabase.table("exams")
        .select("*")
        .eq("id", exam_id)
        .eq("user_id", user["id"])
        .execute()
    )
    return _check_found(result.data, exam_id)


@router.put("/{exam_id}", response_model=ExamOut)
async def update_exam(
    exam_id: str,
    payload: ExamUpdate,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    existing = (
        supabase.table("exams")
        .select("id")
        .eq("id", exam_id)
        .eq("user_id", user["id"])
        .execute()
    )
    _check_found(existing.data, exam_id)
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "exam_date" in updates:
        updates["exam_date"] = str(updates["exam_date"])
    result = supabase.table("exams").update(updates).eq("id", exam_id).execute()
    return result.data[0]


@router.delete("/{exam_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_exam(exam_id: str, user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    existing = (
        supabase.table("exams")
        .select("id")
        .eq("id", exam_id)
        .eq("user_id", user["id"])
        .execute()
    )
    _check_found(existing.data, exam_id)
    supabase.table("exams").delete().eq("id", exam_id).execute()
