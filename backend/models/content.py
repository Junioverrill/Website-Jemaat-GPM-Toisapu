import uuid

from pydantic import BaseModel, Field

DATE_PATTERN = r"^\d{4}-\d{2}-\d{2}$"
TIME_PATTERN = r"^\d{2}:\d{2}$"


def new_id() -> str:
    return str(uuid.uuid4())


class Profile(BaseModel):
    nama: str = "Jemaat GPM Toisapu"
    tagline: str = ""
    klasis: str = ""
    sejarah: str = ""
    visi: str = ""
    misi: list[str] = []
    ayat_tema: str = ""
    alamat: str = ""
    telepon: str = ""
    email: str = ""
    jam_kantor: str = ""
    foto_url: str = ""


class PengurusIn(BaseModel):
    nama: str = Field(min_length=1)
    jabatan: str = Field(min_length=1)
    tingkat: int = Field(default=3, ge=1, le=3)  # 1 = Ketua, 2 = Inti, 3 = Anggota
    urutan: int = 0
    foto_url: str = ""
    keterangan: str = ""


class Pengurus(PengurusIn):
    id: str = Field(default_factory=new_id)


class JadwalIn(BaseModel):
    judul: str = Field(min_length=1)
    kategori: str = Field(min_length=1)
    sub_kategori: str = ""  # Ibadah Anak (SMTPI): "Sekolah Minggu" | "Tunas"
    sektor: str = ""  # Ibadah Sektor & Tunas
    jenjang: str = ""  # Tunas
    tanggal: str = Field(pattern=DATE_PATTERN)
    jam: str = Field(pattern=TIME_PATTERN)
    tempat: str = ""
    pelayan: str = ""
    keterangan: str = ""


class Jadwal(JadwalIn):
    id: str = Field(default_factory=new_id)


class WartaIn(BaseModel):
    judul: str = Field(min_length=1)
    tanggal: str = Field(pattern=DATE_PATTERN)
    ringkasan: str = ""
    isi: str = ""
    pdf_url: str = ""
    pdf_nama: str = ""


class Warta(WartaIn):
    id: str = Field(default_factory=new_id)


class BeritaIn(BaseModel):
    judul: str = Field(min_length=1)
    tanggal: str = Field(pattern=DATE_PATTERN)
    kategori: str = Field(min_length=1)
    ringkasan: str = ""
    isi: str = ""
    foto_url: str = ""  # Kompatibilitas dengan berita lama
    foto_urls: list[str] = Field(default_factory=list)


class Berita(BeritaIn):
    id: str = Field(default_factory=new_id)


class FileOut(BaseModel):
    id: str
    url: str
    filename: str
    content_type: str
    size: int
