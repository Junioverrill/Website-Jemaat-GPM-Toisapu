from fastapi import APIRouter, Depends

from lib.auth import require_admin
from lib.crud import crud_router
from lib.db import db
from models.content import (
    Berita,
    BeritaIn,
    Jadwal,
    JadwalIn,
    Pengurus,
    PengurusIn,
    Profile,
    Warta,
    WartaIn,
)

router = APIRouter()


@router.get("/profile", response_model=Profile, tags=["profile"])
async def get_profile():
    doc = await db.profile.find_one({"id": "main"}, {"_id": 0, "id": 0})
    return Profile(**(doc or {}))


@router.put("/profile", response_model=Profile, tags=["profile"], dependencies=[Depends(require_admin)])
async def update_profile(body: Profile):
    await db.profile.update_one({"id": "main"}, {"$set": body.model_dump()}, upsert=True)
    return body


router.include_router(
    crud_router(path="/pengurus", collection="pengurus", model=Pengurus, payload=PengurusIn,
                sort=[("tingkat", 1), ("urutan", 1)])
)
router.include_router(
    crud_router(path="/jadwal", collection="jadwal", model=Jadwal, payload=JadwalIn,
                sort=[("tanggal", -1), ("jam", -1)])
)
router.include_router(
    crud_router(path="/warta", collection="warta", model=Warta, payload=WartaIn, sort=[("tanggal", -1)])
)
router.include_router(
    crud_router(path="/berita", collection="berita", model=Berita, payload=BeritaIn, sort=[("tanggal", -1)])
)
