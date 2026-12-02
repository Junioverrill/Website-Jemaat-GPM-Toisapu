from pydantic import BaseModel, Field


class LoginIn(BaseModel):
    email: str = Field(min_length=3)
    password: str = Field(min_length=1)


class AdminOut(BaseModel):
    id: str
    email: str
    nama: str


class ChangePasswordIn(BaseModel):
    password_lama: str = Field(min_length=1)
    password_baru: str = Field(min_length=8, max_length=128)
