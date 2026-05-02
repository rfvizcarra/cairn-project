from datetime import date
from fastapi import APIRouter, Depends
from backend.auth.middleware import get_current_user
from backend.db.supabase_client import get_supabase

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("")
async def get_dashboard(user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    today = date.today().isoformat()

    # All active assignments with their tasks
    assignments_result = (
        supabase.table("assignments")
        .select("id, title, subject, due_date, status")
        .eq("user_id", user["id"])
        .neq("status", "archived")
        .order("due_date", desc=False)
        .execute()
    )
    assignments = assignments_result.data

    if not assignments:
        return {"assignment_progress": [], "upcoming_tasks": [], "overdue_tasks": []}

    assignment_ids = [a["id"] for a in assignments]

    tasks_result = (
        supabase.table("tasks")
        .select("id, assignment_id, title, due_date, is_completed")
        .in_("assignment_id", assignment_ids)
        .execute()
    )
    tasks = tasks_result.data

    # Group tasks by assignment
    tasks_by_assignment: dict[str, list] = {a["id"]: [] for a in assignments}
    for t in tasks:
        tasks_by_assignment[t["assignment_id"]].append(t)

    # Assignment progress
    assignment_progress = []
    for a in assignments:
        atasks = tasks_by_assignment[a["id"]]
        total = len(atasks)
        done = sum(1 for t in atasks if t["is_completed"])
        assignment_progress.append({
            "id": a["id"],
            "title": a["title"],
            "subject": a["subject"],
            "due_date": a["due_date"],
            "status": a["status"],
            "total_tasks": total,
            "completed_tasks": done,
            "percent": round((done / total) * 100) if total > 0 else 0,
        })

    # Upcoming: next 5 incomplete tasks sorted by due date
    incomplete = [t for t in tasks if not t["is_completed"] and t["due_date"] >= today]
    incomplete.sort(key=lambda t: t["due_date"])

    assignment_map = {a["id"]: a for a in assignments}
    upcoming_tasks = []
    for t in incomplete[:5]:
        a = assignment_map.get(t["assignment_id"], {})
        upcoming_tasks.append({
            **t,
            "assignment_title": a.get("title", ""),
            "assignment_id": t["assignment_id"],
        })

    # Overdue: incomplete tasks past their due date
    overdue = [t for t in tasks if not t["is_completed"] and t["due_date"] < today]
    overdue.sort(key=lambda t: t["due_date"])
    overdue_tasks = []
    for t in overdue:
        a = assignment_map.get(t["assignment_id"], {})
        overdue_tasks.append({
            **t,
            "assignment_title": a.get("title", ""),
            "assignment_id": t["assignment_id"],
        })

    # Upcoming exams (next 5, not yet completed)
    exams_result = (
        supabase.table("exams")
        .select("id, title, subject, exam_date, location, status")
        .eq("user_id", user["id"])
        .eq("status", "upcoming")
        .gte("exam_date", today)
        .order("exam_date", desc=False)
        .limit(5)
        .execute()
    )

    return {
        "assignment_progress": assignment_progress,
        "upcoming_tasks": upcoming_tasks,
        "overdue_tasks": overdue_tasks,
        "upcoming_exams": exams_result.data,
    }
