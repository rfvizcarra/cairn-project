import json
from datetime import date
from openai import OpenAI, APITimeoutError
from backend.config import settings

_client = OpenAI(api_key=settings.openai_api_key)

_SYSTEM = (
    "You are an academic planning assistant helping a university student break down "
    "an assignment into manageable tasks. Respond ONLY with a valid JSON array. "
    "No explanation, no markdown, no code fences."
)

_USER_TEMPLATE = """Today's date: {today}

Assignment details:
- Title: {title}
- Subject: {subject}
- Due date: {due_date} ({days_remaining} days from today)
- Description: {description}
{brief_section}
Generate a realistic step-by-step task plan to complete this assignment on time.

Rules:
- Create between 4 and 10 tasks
- Each task must have a clear, actionable title (max 80 chars)
- Each task must have a brief description (1-2 sentences)
- Each task must have a start_date and due_date, both between today ({today}) and the assignment due date ({due_date})
- start_date must be on or before due_date for each task
- Spread tasks logically — earlier tasks start and end earlier, later tasks start and end later
- Do not cluster all tasks on the last day
- The last task should always be "Final review and submission" with due_date on the assignment due date
- All dates MUST be in the future (on or after {today})
- Respond ONLY with a valid JSON array. No explanation, no markdown, no code fences.

JSON format:
[
  {{
    "title": "Task title",
    "description": "What to do in this task",
    "start_date": "YYYY-MM-DD",
    "due_date": "YYYY-MM-DD",
    "sort_order": 1
  }}
]"""


def _build_prompt(
    title: str,
    subject: str,
    due_date: str,
    description: str | None,
    brief_text: str | None,
) -> str:
    today = date.today()
    due = date.fromisoformat(due_date)
    days_remaining = max(0, (due - today).days)

    brief_section = (
        f"- Brief extract:\n{brief_text[:2000]}" if brief_text else ""
    )

    return _USER_TEMPLATE.format(
        today=today.isoformat(),
        title=title,
        subject=subject,
        due_date=due_date,
        days_remaining=days_remaining,
        description=description or "Not provided",
        brief_section=brief_section,
    )


def _call_openai(prompt: str) -> str:
    response = _client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": _SYSTEM},
            {"role": "user", "content": prompt},
        ],
        temperature=0.4,
        timeout=30,
    )
    return response.choices[0].message.content or ""


def _parse_tasks(raw: str) -> list[dict]:
    tasks = json.loads(raw.strip())
    if not isinstance(tasks, list):
        raise ValueError("Response is not a JSON array")
    for i, t in enumerate(tasks):
        if not all(k in t for k in ("title", "description", "due_date", "sort_order")):
            raise ValueError(f"Task {i} missing required fields")
        # Ensure start_date defaults to due_date if model omits it
        if "start_date" not in t:
            t["start_date"] = t["due_date"]
    return tasks


async def generate_plan(
    title: str,
    subject: str,
    due_date: str,
    description: str | None = None,
    brief_text: str | None = None,
) -> list[dict]:
    prompt = _build_prompt(title, subject, due_date, description, brief_text)

    for attempt in range(2):
        try:
            raw = _call_openai(prompt)
            return _parse_tasks(raw)
        except APITimeoutError:
            raise
        except (json.JSONDecodeError, ValueError):
            if attempt == 1:
                raise
