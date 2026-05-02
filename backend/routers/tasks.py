from fastapi import APIRouter, Depends, HTTPException, status
from backend.auth.middleware import get_current_user
from backend.db.supabase_client import get_supabase
from backend.models.schemas import TaskCreate, TaskUpdate, TaskOut, TaskReorderItem

router = APIRouter(tags=["tasks"])


def _verify_task_owner(supabase, task_id: str, user_id: str) -> dict:
    result = (
        supabase.table("tasks")
        .select("*")
        .eq("id", task_id)
        .eq("user_id", user_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"Task {task_id} not found")
    return result.data[0]


def _verify_assignment_owner(supabase, assignment_id: str, user_id: str):
    result = (
        supabase.table("assignments")
        .select("id")
        .eq("id", assignment_id)
        .eq("user_id", user_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"Assignment {assignment_id} not found")


@router.get("/api/assignments/{assignment_id}/tasks", response_model=list[TaskOut])
async def list_tasks(
    assignment_id: str,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    _verify_assignment_owner(supabase, assignment_id, user["id"])
    result = (
        supabase.table("tasks")
        .select("*")
        .eq("assignment_id", assignment_id)
        .order("sort_order", desc=False)
        .execute()
    )
    return result.data


@router.post("/api/assignments/{assignment_id}/tasks",
             response_model=TaskOut,
             status_code=status.HTTP_201_CREATED)
async def create_task(
    assignment_id: str,
    payload: TaskCreate,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    _verify_assignment_owner(supabase, assignment_id, user["id"])

    row = payload.model_dump()
    row["assignment_id"] = assignment_id
    row["user_id"] = user["id"]
    row["due_date"] = str(row["due_date"])
    if row.get("start_date"):
        row["start_date"] = str(row["start_date"])
    row["is_ai_generated"] = False

    result = supabase.table("tasks").insert(row).execute()
    return result.data[0]


@router.put("/api/tasks/{task_id}", response_model=TaskOut)
async def update_task(
    task_id: str,
    payload: TaskUpdate,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    _verify_task_owner(supabase, task_id, user["id"])

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "due_date" in updates:
        updates["due_date"] = str(updates["due_date"])
    if "start_date" in updates:
        updates["start_date"] = str(updates["start_date"])

    result = supabase.table("tasks").update(updates).eq("id", task_id).execute()
    return result.data[0]


@router.delete("/api/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: str,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    _verify_task_owner(supabase, task_id, user["id"])
    supabase.table("tasks").delete().eq("id", task_id).execute()


@router.patch("/api/tasks/reorder", status_code=status.HTTP_204_NO_CONTENT)
async def reorder_tasks(
    items: list[TaskReorderItem],
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    for item in items:
        supabase.table("tasks") \
            .update({"sort_order": item.sort_order}) \
            .eq("id", str(item.id)) \
            .eq("user_id", user["id"]) \
            .execute()
