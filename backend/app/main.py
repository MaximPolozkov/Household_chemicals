from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import settings
from .database import Base, SessionLocal, engine
from .routers import admin, catalog, orders
from .schema import ensure_schema
from .seeding import seed_catalog


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    ensure_schema(engine)
    db = SessionLocal()
    try:
        seed_catalog(db)
    finally:
        db.close()
    yield


fastapi_app = FastAPI(
    title="Бытовая химия в Кемерово — API",
    version="1.0.0",
    lifespan=lifespan,
)

fastapi_app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

fastapi_app.include_router(catalog.router)
fastapi_app.include_router(orders.router)
fastapi_app.include_router(admin.router)

upload_dir = Path(settings.UPLOAD_DIR)
upload_dir.mkdir(parents=True, exist_ok=True)
fastapi_app.mount("/uploads", StaticFiles(directory=str(upload_dir)), name="uploads")


@fastapi_app.get("/api/health")
def health():
    return {"status": "ok"}
