"""Single-admin auth: PBKDF2 password hash + JWT in an httpOnly cookie."""

import hashlib
import hmac
import os
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import HTTPException, Request

from lib.db import db

COOKIE_NAME = "gpm_session"
TOKEN_DAYS = 7


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 200_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    salt = stored.split("$", 1)[0]
    return hmac.compare_digest(hash_password(password, salt), stored)


def create_token(admin_id: str) -> str:
    exp = datetime.now(timezone.utc) + timedelta(days=TOKEN_DAYS)
    return jwt.encode({"sub": admin_id, "exp": exp}, os.environ["JWT_SECRET"], algorithm="HS256")


async def require_admin(request: Request) -> dict:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(status_code=401, detail="Silakan login terlebih dahulu")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Sesi tidak valid")
    admin = await db.admins.find_one({"id": payload.get("sub")}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Sesi tidak valid")
    return admin


async def ensure_admin() -> None:
    """Idempotent: creates the single admin from ADMIN_EMAIL / ADMIN_PASSWORD. Until the admin changes the
    password in the panel, the .env password stays authoritative; after that the panel password wins."""
    email = os.environ["ADMIN_EMAIL"].strip().lower()
    password = os.environ["ADMIN_PASSWORD"]
    existing = await db.admins.find_one({"email": email})
    if not existing:
        await db.admins.insert_one(
            {
                "id": str(uuid.uuid4()),
                "email": email,
                "nama": "Admin Jemaat",
                "password_hash": hash_password(password),
                "password_changed": False,
            }
        )
    elif not existing.get("password_changed") and not verify_password(password, existing["password_hash"]):
        await db.admins.update_one({"email": email}, {"$set": {"password_hash": hash_password(password)}})
