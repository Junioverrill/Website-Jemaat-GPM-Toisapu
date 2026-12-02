// Hand-written mirrors of backend/models/*.py — keep in sync with the Pydantic models.

export interface Profile {
  nama: string;
  tagline: string;
  klasis: string;
  sejarah: string;
  visi: string;
  misi: string[];
  ayat_tema: string;
  alamat: string;
  telepon: string;
  email: string;
  jam_kantor: string;
  foto_url: string;
}

export interface PengurusIn {
  nama: string;
  jabatan: string;
  tingkat: number;
  urutan: number;
  foto_url: string;
  keterangan: string;
}
export interface Pengurus extends PengurusIn {
  id: string;
}

export interface JadwalIn {
  judul: string;
  kategori: string;
  sub_kategori: string;
  sektor: string;
  jenjang: string;
  tanggal: string;
  jam: string;
  tempat: string;
  pelayan: string;
  keterangan: string;
}
export interface Jadwal extends JadwalIn {
  id: string;
}

export interface WartaIn {
  judul: string;
  tanggal: string;
  ringkasan: string;
  isi: string;
  pdf_url: string;
  pdf_nama: string;
}
export interface Warta extends WartaIn {
  id: string;
}

export interface BeritaIn {
  judul: string;
  tanggal: string;
  kategori: string;
  ringkasan: string;
  isi: string;
  foto_url: string;
  foto_urls?: string[];
}
export interface Berita extends BeritaIn {
  id: string;
}

export interface FileOut {
  id: string;
  url: string;
  filename: string;
  content_type: string;
  size: number;
}

export interface SektorDataIn {
  sektor: string;
  kk: number;
  laki: number;
  perempuan: number;
  baptis: number;
  sidi: number;
  anak: number;
  remaja: number;
  pemuda: number;
  dewasa: number;
  lansia: number;
}
export interface SektorData extends SektorDataIn {
  diperbarui: string | null;
}
export interface SektorDataSave {
  items: SektorDataIn[];
}

export interface SektorStat {
  sektor: string;
  kk: number;
  jiwa: number;
  laki: number;
  perempuan: number;
}
export interface AgeStat {
  kelompok: string;
  jumlah: number;
}
export interface Stats {
  total_jiwa: number;
  total_kk: number;
  laki: number;
  perempuan: number;
  baptis: number;
  sidi: number;
  sektor: SektorStat[];
  usia: AgeStat[];
  diperbarui: string | null;
}

export interface RecipientIn {
  nama: string;
  phone: string;
  apikey: string;
  enabled: boolean;
}
export interface Recipient {
  id: string;
  nama: string;
  phone: string;
  enabled: boolean;
  last_ok: boolean | null;
  last_at: string | null;
  last_info: string;
}
export interface TestResult {
  ok: boolean;
  pesan: string;
}
export interface WaLog {
  id: string;
  waktu: string;
  event: string;
  judul: string;
  penerima: string;
  ok: boolean;
  info: string;
}

export interface AdminOut {
  id: string;
  email: string;
  nama: string;
}

export interface ChangePasswordIn {
  password_lama: string;
  password_baru: string;
}
