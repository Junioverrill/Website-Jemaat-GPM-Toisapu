from fastapi import APIRouter, Depends, HTTPException, Response

from lib.auth import COOKIE_NAME, TOKEN_DAYS, create_token, hash_password, require_admin, verify_password
from lib.db import db
from models.auth import AdminOut, ChangePasswordIn, LoginIn

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=AdminOut)
async def login(body: LoginIn, response: Response):
    admin = await db.admins.find_one({"email": body.email.strip().lower()}, {"_id": 0})
    if not admin or not verify_password(body.password, admin["password_hash"]):
        raise HTTPException(status_code=401, detail="Email atau kata sandi salah")
    response.set_cookie(
        COOKIE_NAME,
        create_token(admin["id"]),
        httponly=True,
        samesite="lax",
        max_age=TOKEN_DAYS * 86400,
        path="/",
    )
    return AdminOut(**admin)


@router.get("/me", response_model=AdminOut)
async def me(admin: dict = Depends(require_admin)):
    return AdminOut(**admin)


@router.post("/logout", status_code=204)
async def logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/")


@router.post("/change-password", status_code=204)
async def change_password(body: ChangePasswordIn, admin: dict = Depends(require_admin)):
    if not verify_password(body.password_lama, admin["password_hash"]):
        raise HTTPException(status_code=400, detail="Kata sandi lama salah")
    if body.password_lama == body.password_baru:
        raise HTTPException(status_code=400, detail="Kata sandi baru harus berbeda dari kata sandi lama")
    await db.admins.update_one(
        {"id": admin["id"]},
        {"$set": {"password_hash": hash_password(body.password_baru), "password_changed": True}},
    )
