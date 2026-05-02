from fastapi import APIRouter, Depends
from backend.auth.middleware import get_current_user
from backend.db.supabase_client import get_supabase
from backend.models.schemas import PreferencesUpdate, PreferencesOut

router = APIRouter(prefix="/api/preferences", tags=["preferences"])


@router.get("", response_model=PreferencesOut)
async def get_preferences(user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    result = (
        supabase.table("user_preferences")
        .select("*")
        .eq("user_id", user["id"])
        .execute()
    )

    if result.data:
        return result.data[0]

    # Create default row if the trigger didn't fire (e.g. existing users)
    inserted = (
        supabase.table("user_preferences")
        .insert({"user_id": user["id"]})
        .execute()
    )
    return inserted.data[0]


@router.put("", response_model=PreferencesOut)
async def update_preferences(
    payload: PreferencesUpdate,
    user: dict = Depends(get_current_user),
):
    supabase = get_supabase()

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "digest_time" in updates:
        updates["digest_time"] = str(updates["digest_time"])

    # Upsert in case the row doesn't exist yet
    result = (
        supabase.table("user_preferences")
        .upsert({"user_id": user["id"], **updates})
        .execute()
    )
    return result.data[0]
