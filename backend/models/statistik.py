from pydantic import BaseModel, Field

SEKTOR_LIST = ["Getsemani", "Nazareth", "Tiberias", "Syalom", "Tigris", "Damai"]

USIA_FIELDS = [
    ("anak", "Anak (0–12)"),
    ("remaja", "Remaja (13–17)"),
    ("pemuda", "Pemuda (18–35)"),
    ("dewasa", "Dewasa (36–59)"),
    ("lansia", "Lansia (60+)"),
]


class SektorDataIn(BaseModel):
    """Aggregate counts per sektor — no personal data is stored anywhere."""

    sektor: str
    kk: int = Field(default=0, ge=0)
    laki: int = Field(default=0, ge=0)
    perempuan: int = Field(default=0, ge=0)
    baptis: int = Field(default=0, ge=0)
    sidi: int = Field(default=0, ge=0)
    anak: int = Field(default=0, ge=0)
    remaja: int = Field(default=0, ge=0)
    pemuda: int = Field(default=0, ge=0)
    dewasa: int = Field(default=0, ge=0)
    lansia: int = Field(default=0, ge=0)


class SektorData(SektorDataIn):
    diperbarui: str | None = None  # ISO timestamp (UTC)


class SektorDataSave(BaseModel):
    items: list[SektorDataIn] = Field(min_length=1, max_length=50)


class SektorStat(BaseModel):
    sektor: str
    kk: int
    jiwa: int
    laki: int
    perempuan: int


class AgeStat(BaseModel):
    kelompok: str
    jumlah: int


class Stats(BaseModel):
    total_jiwa: int
    total_kk: int
    laki: int
    perempuan: int
    baptis: int
    sidi: int
    sektor: list[SektorStat]
    usia: list[AgeStat]
    diperbarui: str | None = None
