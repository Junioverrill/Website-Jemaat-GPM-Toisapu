import asyncio
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from lib.auth import ensure_admin  # noqa: E402
from lib.db import client, ensure_indexes  # noqa: E402
from lib.seed_data import seed_if_empty  # noqa: E402
from routers import auth, content, files, statistik  # noqa: E402

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


async def bootstrap() -> None:
    try:
        await ensure_indexes()
        await ensure_admin()
        await seed_if_empty()
    except Exception:  # never crash boot; the log names what failed
        logger.exception("bootstrap failed")


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.bootstrap_task = asyncio.create_task(bootstrap())
    yield
    client.close()


app = FastAPI(lifespan=lifespan)
api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"message": "GPM Toisapu API"}


api_router.include_router(auth.router)
api_router.include_router(content.router)
api_router.include_router(statistik.router)
api_router.include_router(files.router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the router in the main app — keep this the last statement.
app.include_router(api_router)
