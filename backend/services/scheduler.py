from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from backend.config import settings

scheduler = BackgroundScheduler()


def start_scheduler() -> None:
    from backend.services.email_digest import send_daily_digests

    scheduler.add_job(
        send_daily_digests,
        trigger=CronTrigger(hour=settings.digest_schedule_hour, minute=0),
        id="daily_digest",
        replace_existing=True,
    )
    scheduler.start()


def stop_scheduler() -> None:
    if scheduler.running:
        scheduler.shutdown(wait=False)
