export const KATEGORI_SMTPI = "Ibadah Anak (SMTPI)";

export const KATEGORI_JADWAL = [
  "Ibadah Minggu",
  "Ibadah Sektor",
  "Ibadah Pemuda",
  KATEGORI_SMTPI,
  "Ibadah Katekisasi",
  "Ibadah Wadah Perempuan",
  "Ibadah Wadah Laki-laki",
  "Ibadah Khusus",
];

export const SMTPI_JENIS = [
  { value: "Sekolah Minggu", label: "Sekolah Minggu (gabungan di gereja)" },
  { value: "Tunas", label: "Tunas (per sektor & jenjang)" },
];

export const JENJANG_TUNAS = [
  { value: "AnBatita", label: "AnBatita (usia 1–3 tahun)" },
  { value: "Anak Indria / TK", label: "Anak Indria / TK (usia 4–6 tahun)" },
  { value: "Anak Kecil / AK", label: "Anak Kecil / AK (usia 7–9 tahun)" },
  { value: "Anak Tanggung / AT", label: "Anak Tanggung / AT (usia 10–12 tahun)" },
  { value: "Remaja / AR", label: "Remaja / AR (usia 13–15 tahun)" },
];

export const KATEGORI_BERITA = ["Ibadah", "Pelayanan", "Pemuda", "Sosial", "Pembangunan", "Pengumuman"];

export const SEKTOR_DEFAULT = ["Getsemani", "Nazareth", "Tiberias", "Syalom", "Tigris", "Damai"];

/** Jadwal categories that are held per sektor. */
export const KATEGORI_PER_SEKTOR = ["Ibadah Sektor", "Ibadah Wadah Perempuan", "Ibadah Wadah Laki-laki"];

export const USIA_FIELDS = [
  { key: "anak", label: "Anak", hint: "0–12" },
  { key: "remaja", label: "Remaja", hint: "13–17" },
  { key: "pemuda", label: "Pemuda", hint: "18–35" },
  { key: "dewasa", label: "Dewasa", hint: "36–59" },
  { key: "lansia", label: "Lansia", hint: "60+" },
] as const;

export const CALLMEBOT = {
  botNumber: "+34 623 78 64 49",
  waLink: "https://wa.me/34623786449?text=I%20allow%20callmebot%20to%20send%20me%20messages",
  activationText: "I allow callmebot to send me messages",
};

export const TINGKAT_LABEL: Record<string, string> = {
  "1": "Ketua Majelis",
  "2": "Pengurus Inti",
  "3": "Anggota PHMJ",
};

export const IMAGES = {
  // Photos supplied by the congregation
  dalamGereja: "https://customer-assets-m6fa6gv7.emergentagent.net/job_gereja-toisapu/artifacts/238f0966327bee58_Dalam_Gereja_1.webp",
  gedungToisapu: "https://customer-assets-m6fa6gv7.emergentagent.net/job_gereja-toisapu/artifacts/1210b5e60ae9174e_Gereja%20Toisapu.jpeg",
  persekutuan: "https://images.pexels.com/photos/35360219/pexels-photo-35360219.jpeg?auto=compress&cs=tinysrgb&w=1400",
};

export const NAV_LINKS = [
  { to: "/", label: "Beranda", testId: "nav-beranda-link" },
  { to: "/profil", label: "Profil", testId: "nav-profil-link" },
  { to: "/statistik", label: "Data Jemaat", testId: "nav-statistik-link" },
  { to: "/majelis", label: "Majelis", testId: "nav-majelis-link" },
  { to: "/jadwal", label: "Jadwal Ibadah", testId: "nav-jadwal-link" },
  { to: "/warta", label: "Warta", testId: "nav-warta-link" },
  { to: "/berita", label: "Berita", testId: "nav-berita-link" },
];
