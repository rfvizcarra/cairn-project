from fastapi import APIRouter, Depends, Query
from backend.auth.middleware import get_current_user
from backend.db.supabase_client import get_supabase

router = APIRouter(prefix="/api/calendar", tags=["calendar"])


@router.get("")
async def get_calendar_events(
    start: str = Query(..., description="Start date YYYY-MM-DD"),
    end: str = Query(..., description="End date YYYY-MM-DD"),
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()

    assignments = (
        supabase.table("assignments")
        .select("id, title, subject, due_date, status")
        .eq("user_id", user["id"])
        .gte("due_date", start)
        .lte("due_date", end)
        .neq("status", "archived")
        .execute()
    )

    tasks = (
        supabase.table("tasks")
        .select("id, assignment_id, title, due_date, is_completed")
        .eq("user_id", user["id"])
        .gte("due_date", start)
        .lte("due_date", end)
        .execute()
    )

    exams = (
        supabase.table("exams")
        .select("id, title, subject, exam_date, status")
        .eq("user_id", user["id"])
        .gte("exam_date", start)
        .lte("exam_date", end)
        .execute()
    )

    events = []

    for a in assignments.data:
        events.append({
            "id": f"assignment-{a['id']}",
            "title": a["title"],
            "date": a["due_date"],
            "type": "assignment",
            "assignment_id": a["id"],
        })

    for t in tasks.data:
        events.append({
            "id": f"task-{t['id']}",
            "title": t["title"],
            "date": t["due_date"],
            "type": "task",
            "assignment_id": t["assignment_id"],
            "is_completed": t["is_completed"],
        })

    for e in exams.data:
        events.append({
            "id": f"exam-{e['id']}",
            "title": f"EXAM: {e['title']}",
            "date": e["exam_date"],
            "type": "exam",
            "exam_id": e["id"],
            "status": e["status"],
        })

    return events
