"""Uploads (photos, PDF warta) stored in Mongo so they persist across deploys."""

import uuid
from datetime import datetime, timezone

from bson import Binary
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile

from lib.auth import require_admin
from lib.db import db
from models.content import FileOut

router = APIRouter(tags=["files"])

ALLOWED = {"image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"}
MAX_BYTES = 10 * 1024 * 1024


@router.post("/files", response_model=FileOut, status_code=201, dependencies=[Depends(require_admin)])
async def upload_file(file: UploadFile = File(...)):
    content_type = file.content_type or ""
    if content_type not in ALLOWED:
        raise HTTPException(status_code=400, detail="Format file tidak didukung (gunakan JPG, PNG, WEBP, GIF, atau PDF)")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="Ukuran file maksimal 10 MB")
    file_id = str(uuid.uuid4())
    filename = file.filename or "file"
    await db.files.insert_one(
        {
            "id": file_id,
            "filename": filename,
            "content_type": content_type,
            "size": len(data),
            "data": Binary(data),
            "created_at": datetime.now(timezone.utc),
        }
    )
    return FileOut(id=file_id, url=f"/api/files/{file_id}", filename=filename, content_type=content_type, size=len(data))


@router.get("/files/{file_id}")
async def get_file(file_id: str):
    doc = await db.files.find_one({"id": file_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="File tidak ditemukan")
    safe_name = doc["filename"].replace('"', "")
    return Response(
        content=bytes(doc["data"]),
        media_type=doc["content_type"],
        headers={
            "Cache-Control": "public, max-age=31536000, immutable",
            "Content-Disposition": f'inline; filename="{safe_name}"',
        },
    )
