from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import classification, health, matching, predictions, recommendations
from app.core.config import settings
from app.models.model_loader import registry


@asynccontextmanager
async def lifespan(_app: FastAPI):
    registry.load_all()
    yield


app = FastAPI(
    title="PlacementAI Traditional ML Service",
    version="1.0.0",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.ALLOWED_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(classification.router)
app.include_router(matching.router)
app.include_router(recommendations.router)
app.include_router(predictions.router)
