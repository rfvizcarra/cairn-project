import resend
from datetime import date, timedelta
from backend.config import settings
from backend.db.supabase_client import get_supabase

resend.api_key = settings.resend_api_key


def _build_html(today_tasks: list, tomorrow_tasks: list, app_url: str) -> str:
    def task_rows(tasks: list) -> str:
        if not tasks:
            return "<p style='color:#6b7280;font-size:14px;'>No tasks due.</p>"
        items = "".join(
            f"<li style='margin-bottom:6px;font-size:14px;'>"
            f"<strong>{t['title']}</strong> &mdash; {t['assignment_title']}"
            f"</li>"
            for t in tasks
        )
        return f"<ul style='padding-left:20px;'>{items}</ul>"

    return f"""
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;">
      <h2 style="color:#0ea5e9;margin-bottom:4px;">Cairn</h2>
      <p style="color:#6b7280;font-size:13px;margin-top:0;">Your daily task digest</p>

      <h3 style="margin-top:24px;margin-bottom:8px;">Due today</h3>
      {task_rows(today_tasks)}

      <h3 style="margin-top:24px;margin-bottom:8px;">Due tomorrow</h3>
      {task_rows(tomorrow_tasks)}

      <div style="margin-top:32px;">
        <a href="{app_url}/dashboard"
           style="background:#0ea5e9;color:#fff;padding:10px 20px;border-radius:6px;
                  text-decoration:none;font-size:14px;font-weight:600;">
          Open Cairn
        </a>
      </div>

      <p style="margin-top:32px;font-size:12px;color:#9ca3af;">
        You're receiving this because you have daily digest enabled.
        Visit <a href="{app_url}/settings">settings</a> to turn it off.
      </p>
    </div>
    """


def _build_text(today_tasks: list, tomorrow_tasks: list, app_url: str) -> str:
    def task_lines(tasks: list) -> str:
        if not tasks:
            return "  No tasks due.\n"
        return "".join(f"  - {t['title']} ({t['assignment_title']})\n" for t in tasks)

    return (
        "Cairn — Daily Digest\n\n"
        "DUE TODAY:\n" + task_lines(today_tasks) +
        "\nDUE TOMORROW:\n" + task_lines(tomorrow_tasks) +
        f"\nOpen the app: {app_url}/dashboard\n"
    )


def send_daily_digests() -> None:
    """Called by APScheduler once per day."""
    supabase = get_supabase()
    today = date.today().isoformat()
    tomorrow = (date.today() + timedelta(days=1)).isoformat()

    # Users who have opted in
    prefs = (
        supabase.table("user_preferences")
        .select("user_id")
        .eq("email_digest", True)
        .execute()
    )
    if not prefs.data:
        return

    user_ids = [p["user_id"] for p in prefs.data]

    # Fetch tasks due today and tomorrow for opted-in users
    tasks_result = (
        supabase.table("tasks")
        .select("user_id, title, due_date, assignment_id, assignments(title)")
        .in_("user_id", user_ids)
        .in_("due_date", [today, tomorrow])
        .eq("is_completed", False)
        .execute()
    )

    # Group by user
    by_user: dict[str, dict] = {uid: {"today": [], "tomorrow": []} for uid in user_ids}
    for t in tasks_result.data:
        assignment_title = (t.get("assignments") or {}).get("title", "")
        entry = {"title": t["title"], "assignment_title": assignment_title}
        bucket = "today" if t["due_date"] == today else "tomorrow"
        by_user[t["user_id"]][bucket].append(entry)

    for user_id, buckets in by_user.items():
        if not buckets["today"] and not buckets["tomorrow"]:
            continue  # nothing to report — skip silently

        # Fetch user email via admin API
        user_resp = supabase.auth.admin.get_user_by_id(user_id)
        email = getattr(user_resp.user, "email", None)
        if not email:
            continue

        html = _build_html(buckets["today"], buckets["tomorrow"], settings.app_base_url)
        text = _build_text(buckets["today"], buckets["tomorrow"], settings.app_base_url)

        resend.Emails.send({
            "from": settings.digest_from_email,
            "to": email,
            "subject": "📚 Cairn — Your tasks for today and tomorrow",
            "html": html,
            "text": text,
        })
