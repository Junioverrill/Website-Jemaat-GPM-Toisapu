from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from lib.auth import require_admin
from lib.db import db
from models.statistik import (
    SEKTOR_LIST,
    USIA_FIELDS,
    AgeStat,
    SektorData,
    SektorDataSave,
    SektorStat,
    Stats,
)

router = APIRouter(tags=["statistik"])


async def _all_sektor() -> list[SektorData]:
    docs = {d["sektor"]: d for d in await db.sektor_data.find({}, {"_id": 0}).to_list(None)}
    names = SEKTOR_LIST + sorted(k for k in docs if k not in SEKTOR_LIST)
    return [SektorData(**docs.get(n, {"sektor": n})) for n in names]


@router.get("/stats", response_model=Stats)
async def get_stats():
    rows = await _all_sektor()
    stamps = [r.diperbarui for r in rows if r.diperbarui]
    return Stats(
        total_jiwa=sum(r.laki + r.perempuan for r in rows),
        total_kk=sum(r.kk for r in rows),
        laki=sum(r.laki for r in rows),
        perempuan=sum(r.perempuan for r in rows),
        baptis=sum(r.baptis for r in rows),
        sidi=sum(r.sidi for r in rows),
        sektor=[SektorStat(sektor=r.sektor, kk=r.kk, jiwa=r.laki + r.perempuan, laki=r.laki, perempuan=r.perempuan) for r in rows],
        usia=[AgeStat(kelompok=label, jumlah=sum(getattr(r, f) for r in rows)) for f, label in USIA_FIELDS],
        diperbarui=max(stamps) if stamps else None,
    )


@router.get("/sektor-data", response_model=list[SektorData], dependencies=[Depends(require_admin)])
async def get_sektor_data():
    return await _all_sektor()


@router.put("/sektor-data", response_model=list[SektorData], dependencies=[Depends(require_admin)])
async def save_sektor_data(body: SektorDataSave):
    for it in body.items:
        if it.sektor not in SEKTOR_LIST:
            raise HTTPException(status_code=400, detail=f"Sektor tidak dikenal: {it.sektor}")
        jiwa = it.laki + it.perempuan
        if it.baptis > jiwa or it.sidi > jiwa:
            raise HTTPException(status_code=400, detail=f"Sektor {it.sektor}: jumlah baptis/sidi melebihi jumlah jiwa")
        if sum(getattr(it, f) for f, _ in USIA_FIELDS) > jiwa:
            raise HTTPException(status_code=400, detail=f"Sektor {it.sektor}: total kelompok usia melebihi jumlah jiwa")
    now = datetime.now(timezone.utc).isoformat()
    for it in body.items:
        existing = await db.sektor_data.find_one({"sektor": it.sektor}, {"_id": 0})
        changed = not existing or any(existing.get(k) != v for k, v in it.model_dump().items())
        if changed:
            await db.sektor_data.update_one(
                {"sektor": it.sektor}, {"$set": {**it.model_dump(), "diperbarui": now}}, upsert=True
            )
    return await _all_sektor()
