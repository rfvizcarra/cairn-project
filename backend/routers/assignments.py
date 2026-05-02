import os
from openai import APITimeoutError
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from backend.auth.middleware import get_current_user
from backend.db.supabase_client import get_supabase
from backend.models.schemas import AssignmentUpdate, AssignmentOut
from backend.services.ai_planner import generate_plan
from backend.services.file_parser import extract_text

router = APIRouter(prefix="/api/assignments", tags=["assignments"])

ALLOWED_TYPES = {
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def _check_found(data, assignment_id: str):
    if not data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"Assignment {assignment_id} not found")
    return data[0]


async def _run_plan_generation(
    assignment: dict,
    user_id: str,
    replace_ai: bool = False,
    brief_text: str | None = None,
):
    supabase = get_supabase()

    if replace_ai:
        supabase.table("tasks") \
            .delete() \
            .eq("assignment_id", assignment["id"]) \
            .eq("is_ai_generated", True) \
            .execute()

    try:
        tasks = await generate_plan(
            title=assignment["title"],
            subject=assignment["subject"],
            due_date=assignment["due_date"],
            description=assignment.get("description"),
            brief_text=brief_text,
        )
    except APITimeoutError:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="AI plan generation timed out. You can add tasks manually.",
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="AI plan generation failed. You can add tasks manually.",
        )

    rows = [
        {
            "assignment_id": assignment["id"],
            "user_id": user_id,
            "title": t["title"],
            "description": t.get("description"),
            "start_date": t.get("start_date"),
            "due_date": t["due_date"],
            "sort_order": t["sort_order"],
            "is_ai_generated": True,
        }
        for t in tasks
    ]
    supabase.table("tasks").insert(rows).execute()
    return tasks


@router.get("")
async def list_assignments(user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    assignments = (
        supabase.table("assignments")
        .select("*")
        .eq("user_id", user["id"])
        .order("due_date", desc=False)
        .execute()
    ).data

    if not assignments:
        return []

    # Attach task counts in one query
    ids = [a["id"] for a in assignments]
    tasks = (
        supabase.table("tasks")
        .select("assignment_id, is_completed")
        .in_("assignment_id", ids)
        .execute()
    ).data

    counts: dict[str, dict] = {a["id"]: {"total": 0, "done": 0} for a in assignments}
    for t in tasks:
        counts[t["assignment_id"]]["total"] += 1
        if t["is_completed"]:
            counts[t["assignment_id"]]["done"] += 1

    return [
        {**a, "total_tasks": counts[a["id"]]["total"], "completed_tasks": counts[a["id"]]["done"]}
        for a in assignments
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_assignment(
    title: str = Form(...),
    subject: str = Form(...),
    start_date: str = Form(...),
    due_date: str = Form(...),
    description: str = Form(""),
    brief: UploadFile | None = File(None),
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()

    row = {
        "user_id": user["id"],
        "title": title,
        "subject": subject,
        "start_date": start_date,
        "due_date": due_date,
        "description": description or None,
    }
    result = supabase.table("assignments").insert(row).execute()
    assignment = result.data[0]

    brief_text: str | None = None

    # Handle optional file upload
    if brief and brief.filename:
        file_bytes = await brief.read()

        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="File exceeds 10 MB limit")
        if brief.content_type not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail="Unsupported file type")

        ext = os.path.splitext(brief.filename)[1]
        storage_path = f"{user['id']}/{assignment['id']}/brief{ext}"
        supabase.storage.from_("assignment-briefs").upload(
            storage_path, file_bytes, {"content-type": brief.content_type}
        )
        public_url = supabase.storage.from_("assignment-briefs").get_public_url(storage_path)
        supabase.table("assignments") \
            .update({"brief_url": public_url}) \
            .eq("id", assignment["id"]) \
            .execute()
        assignment["brief_url"] = public_url

        brief_text = extract_text(file_bytes, brief.filename)

    try:
        tasks = await _run_plan_generation(assignment, user["id"], brief_text=brief_text)
    except HTTPException as e:
        return {**assignment, "tasks": [], "ai_warning": e.detail}

    return {**assignment, "tasks": tasks}


@router.get("/{assignment_id}")
async def get_assignment(
    assignment_id: str,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    a_result = (
        supabase.table("assignments")
        .select("*")
        .eq("id", assignment_id)
        .eq("user_id", user["id"])
        .execute()
    )
    assignment = _check_found(a_result.data, assignment_id)
    t_result = (
        supabase.table("tasks")
        .select("*")
        .eq("assignment_id", assignment_id)
        .order("sort_order", desc=False)
        .execute()
    )
    return {**assignment, "tasks": t_result.data}


@router.put("/{assignment_id}", response_model=AssignmentOut)
async def update_assignment(
    assignment_id: str,
    payload: AssignmentUpdate,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    existing = (
        supabase.table("assignments")
        .select("id")
        .eq("id", assignment_id)
        .eq("user_id", user["id"])
        .execute()
    )
    _check_found(existing.data, assignment_id)
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "due_date" in updates:
        updates["due_date"] = str(updates["due_date"])
    if "start_date" in updates:
        updates["start_date"] = str(updates["start_date"])
    result = (
        supabase.table("assignments")
        .update(updates)
        .eq("id", assignment_id)
        .execute()
    )
    return result.data[0]


@router.delete("/{assignment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_assignment(
    assignment_id: str,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    existing = (
        supabase.table("assignments")
        .select("id, brief_url")
        .eq("id", assignment_id)
        .eq("user_id", user["id"])
        .execute()
    )
    assignment = _check_found(existing.data, assignment_id)
    if assignment.get("brief_url"):
        path = f"{user['id']}/{assignment_id}"
        supabase.storage.from_("assignment-briefs").remove([path])
    supabase.table("assignments").delete().eq("id", assignment_id).execute()


@router.post("/{assignment_id}/upload-brief")
async def upload_brief(
    assignment_id: str,
    brief: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    existing = (
        supabase.table("assignments")
        .select("id")
        .eq("id", assignment_id)
        .eq("user_id", user["id"])
        .execute()
    )
    _check_found(existing.data, assignment_id)

    file_bytes = await brief.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds 10 MB limit")
    if brief.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    ext = os.path.splitext(brief.filename)[1]
    storage_path = f"{user['id']}/{assignment_id}/brief{ext}"
    supabase.storage.from_("assignment-briefs").upload(
        storage_path, file_bytes, {"content-type": brief.content_type}
    )
    public_url = supabase.storage.from_("assignment-briefs").get_public_url(storage_path)
    supabase.table("assignments") \
        .update({"brief_url": public_url}) \
        .eq("id", assignment_id) \
        .execute()

    return {"brief_url": public_url}


@router.post("/{assignment_id}/generate-plan")
async def regenerate_plan(
    assignment_id: str,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()
    a_result = (
        supabase.table("assignments")
        .select("*")
        .eq("id", assignment_id)
        .eq("user_id", user["id"])
        .execute()
    )
    assignment = _check_found(a_result.data, assignment_id)

    # Re-extract brief text if a file exists
    brief_text: str | None = None
    if assignment.get("brief_url"):
        import httpx
        try:
            async with httpx.AsyncClient() as client:
                resp = await client.get(assignment["brief_url"], timeout=10)
            if resp.status_code == 200:
                filename = assignment["brief_url"].split("/")[-1]
                brief_text = extract_text(resp.content, filename)
        except Exception:
            pass

    tasks = await _run_plan_generation(assignment, user["id"], replace_ai=True, brief_text=brief_text)
    return {"tasks": tasks}
