from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routers import assignments, tasks, dashboard, calendar, preferences
from backend.routers import exams
from backend.services.scheduler import start_scheduler, stop_scheduler
from backend.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    start_scheduler()
    yield
    stop_scheduler()


app = FastAPI(title="Cairn API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(assignments.router)
app.include_router(tasks.router)
app.include_router(dashboard.router)
app.include_router(calendar.router)
app.include_router(preferences.router)
app.include_router(exams.router)


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "cairn-api"}
