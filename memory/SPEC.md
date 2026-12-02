# SPEC — Website Jemaat GPM Toisapu

Indonesian-language church congregation website (public portal) + single-admin CMS.
Brand/title everywhere: **"Jemaat GPM Toisapu"**. Page headings use Title Case (PUEBI: "di", "dan", "per" stay lowercase).

## Public pages (no login)
- `/` Beranda: hero (congregation's interior photo), next-ibadah countdown, animated stats, upcoming jadwal, latest warta/berita
- `/profil` hero = building photo shown WHOLE (natural ratio, max 714px = native width, no crop/no upscaling), sejarah,
  visi, kontak, Google Maps embed. **No Misi section** (removed at user request; `misi` field still exists in the model).
- `/statistik` aggregated counts only (jiwa, KK, L/P, baptis, sidi, per sektor, age groups) — recharts
- `/majelis` PHMJ grouped by tingkat (1 Ketua, 2 Inti, 3 Anggota)
- `/jadwal` upcoming/all toggle, kategori pills, search (incl. sektor/jenjang), grouped by date, countdown
- `/warta`, `/warta/:id` text + PDF view/download; `/berita`, `/berita/:id`

## Admin (`/login` → `/admin/*`), single admin — credentials in memory/test_credentials.md
Dasbor, Profil Jemaat, **Data Jemaat** (`/admin/data-jemaat`), Pengurus, Jadwal, Warta, Berita, **Notifikasi WhatsApp**
(`/admin/whatsapp`), Pengaturan Akun (`/admin/akun`, change password).

### Data Jemaat — counts only, NO personal data
- Per-person member data (names, NIK/No KK, birth dates), Excel member import and CSV export were REMOVED at user request.
- Collection `sektor_data`, one doc per sektor: kk, laki, perempuan, baptis, sidi, anak, remaja, pemuda, dewasa, lansia, diperbarui.
  jiwa = laki + perempuan (computed). Validation: baptis/sidi ≤ jiwa; sum of age groups ≤ jiwa (400 otherwise).
- GET/PUT /api/sektor-data (admin; PUT {items:[...]}); GET /api/stats public (always lists all 6 sektor, zeros if empty).
- UI: editable table on desktop (lg+), one card per sektor on mobile; live totals; red marks for invalid; save/cancel.

### Jadwal
- Sektor list: Getsemani, Nazareth, Tiberias, Syalom, Tigris, Damai
- Kategori: Ibadah Minggu, Ibadah Sektor, Ibadah Pemuda, Ibadah Anak (SMTPI), Ibadah Katekisasi,
  Ibadah Wadah Perempuan, Ibadah Wadah Laki-laki, Ibadah Khusus
- **Per sektor** (sektor select required): Ibadah Sektor, Ibadah Wadah Perempuan, Ibadah Wadah Laki-laki
- SMTPI `sub_kategori`: "Sekolah Minggu" (combined at the church, tempat defaults to "Gedung Gereja") or
  "Tunas" (per sektor + jenjang: AnBatita, Anak Indria / TK, Anak Kecil / AK, Anak Tanggung / AT, Remaja / AR)
- `judul` optional in the form → auto, e.g. "Ibadah Sektor Getsemani", "Ibadah Wadah Perempuan — Sektor Damai",
  "Ibadah Tunas Remaja / AR — Sektor Tiberias". Hidden conditional fields saved as "".

### WhatsApp notifications (CallMeBot, free personal API)
- Each recipient activates the bot themselves (send "I allow callmebot to send me messages" to +34 623 78 64 49) and gets an apikey.
- /api/wa/recipients CRUD (admin). Phone normalized to +62… (0812… / 62812… accepted). apikey Fernet-encrypted
  (WA_SECRET_KEY in .env), never returned (blank on update = keep). Duplicate phone → 400.
- POST /api/wa/recipients/{id}/test → {ok, pesan} synchronous. GET /api/wa/logs → recent sends.
- Jadwal create/update/delete → FastAPI BackgroundTask sends to every ENABLED recipient, 2s apart; result stored as
  last_ok/last_info on the recipient + wa_logs. Success = HTTP 200 + "Message queued" in the body. httpx logging silenced (URL carries the key).
- A real delivery needs a real activated number + key; with fake keys CallMeBot replies with an error and the log shows "Kode API salah…".

## Other API (all under /api)
auth: POST /auth/login, GET /auth/me, POST /auth/logout, POST /auth/change-password · GET/PUT /profile ·
/pengurus, /jadwal, /warta, /berita: public GET list/detail, admin POST/PUT/DELETE · POST /files (admin upload), GET /files/{id}

## Seed
Only the profile + admin account are seeded on boot. Every other collection starts EMPTY (the user enters data manually).
