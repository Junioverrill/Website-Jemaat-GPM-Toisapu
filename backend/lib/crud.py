"""Router factory for simple content collections: public reads, admin-only writes."""

from collections.abc import Awaitable, Callable

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from pydantic import BaseModel

from lib.auth import require_admin
from lib.dates import today_iso
from lib.db import db

# (event: "create" | "update" | "delete", saved document) — run as a background task after the write.
OnChange = Callable[[str, dict], Awaitable[None]]


def crud_router(
    *,
    path: str,
    collection: str,
    model: type[BaseModel],
    payload: type[BaseModel],
    sort: list[tuple[str, int]],
    on_change: OnChange | None = None,
) -> APIRouter:
    router = APIRouter(tags=[collection])
    admin = [Depends(require_admin)]

    def notify(tasks: BackgroundTasks, event: str, doc: dict) -> None:
        if on_change:
            tasks.add_task(on_change, event, doc)

    @router.get(path, response_model=list[model])
    async def list_items(
        kategori: str | None = None,
        upcoming: bool = False,
        limit: int = Query(200, ge=1, le=500),
    ):
        query: dict = {}
        if kategori:
            query["kategori"] = kategori
        sort_spec = sort
        if upcoming:
            query["tanggal"] = {"$gte": today_iso()}
            sort_spec = [("tanggal", 1), ("jam", 1)]
        return await db[collection].find(query, {"_id": 0}).sort(sort_spec).limit(limit).to_list(limit)

    @router.get(path + "/{item_id}", response_model=model)
    async def get_item(item_id: str):
        doc = await db[collection].find_one({"id": item_id}, {"_id": 0})
        if not doc:
            raise HTTPException(status_code=404, detail="Data tidak ditemukan")
        return doc

    @router.post(path, response_model=model, status_code=201, dependencies=admin)
    async def create_item(body: payload, tasks: BackgroundTasks):  # type: ignore[valid-type]
        obj = model(**body.model_dump())
        await db[collection].insert_one(obj.model_dump())
        notify(tasks, "create", obj.model_dump())
        return obj

    @router.put(path + "/{item_id}", response_model=model, dependencies=admin)
    async def update_item(item_id: str, body: payload, tasks: BackgroundTasks):  # type: ignore[valid-type]
        res = await db[collection].update_one({"id": item_id}, {"$set": body.model_dump()})
        if res.matched_count == 0:
            raise HTTPException(status_code=404, detail="Data tidak ditemukan")
        obj = model(id=item_id, **body.model_dump())
        notify(tasks, "update", obj.model_dump())
        return obj

    @router.delete(path + "/{item_id}", status_code=204, dependencies=admin)
    async def delete_item(item_id: str, tasks: BackgroundTasks):
        doc = await db[collection].find_one_and_delete({"id": item_id}, {"_id": 0})
        if not doc:
            raise HTTPException(status_code=404, detail="Data tidak ditemukan")
        notify(tasks, "delete", doc)

    return router
