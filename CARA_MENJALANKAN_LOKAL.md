# Menjalankan Website Jemaat GPM Toisapu di Komputer Sendiri

Disarankan memakai **Visual Studio Code** (gratis): https://code.visualstudio.com

## 1. Program yang perlu dipasang (sekali saja)
| Program | Versi | Unduh |
|---|---|---|
| Python | 3.11 | https://www.python.org/downloads/ (centang **"Add Python to PATH"** saat instal) |
| Node.js | 20 atau lebih baru | https://nodejs.org |
| Yarn | 1.x | setelah Node terpasang, jalankan: `npm install -g yarn` |
| MongoDB Community Server | 7 atau lebih baru | https://www.mongodb.com/try/download/community |

> Alternatif MongoDB: pakai MongoDB Atlas (cloud, gratis) lalu isi `MONGO_URL` dengan connection string dari Atlas.

## 2. Buka folder proyek
Buka folder hasil unduhan/clone di VS Code (**File → Open Folder**). Isinya ada `backend/` dan `frontend/`.

## 3. Jalankan Backend (Terminal 1)
Buka terminal di VS Code (**Terminal → New Terminal**):

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/
```

> Website ini tidak memakai paket `emergentintegrations`. Jika pemasangan paket itu gagal,
> hapus baris `emergentintegrations==...` dari `requirements.txt` lalu ulangi `pip install -r requirements.txt`.

Salin file konfigurasi lalu isi kata sandi admin & JWT_SECRET:
```bash
# Windows:
copy .env.example .env
# macOS / Linux:
cp .env.example .env
```

Jalankan server:
```bash
uvicorn server:app --reload --port 8001
```
Saat pertama kali jalan, profil jemaat otomatis diisi ke database dan akun admin dibuat dari
`ADMIN_EMAIL` / `ADMIN_PASSWORD`. Data lain (majelis, jadwal, warta, berita, anggota) diisi lewat panel admin.

## 4. Jalankan Frontend (Terminal 2)
Buka terminal baru (ikon **+** di panel terminal):
```bash
cd frontend
yarn install
yarn dev
```

## 5. Buka di browser
- Website: http://localhost:3000
- Admin: http://localhost:3000/login (pakai email & kata sandi dari `backend/.env`)

Frontend otomatis meneruskan semua permintaan `/api` ke backend di port 8001 — backend harus tetap berjalan.

## Perintah tambahan
- Buat ulang akun admin & profil bawaan bila belum ada: `cd backend && python seed.py`
- Cek kesalahan TypeScript: `cd frontend && yarn typecheck`
- Build versi produksi frontend: `cd frontend && yarn build`

## Catatan
- Data di database online (preview Emergent) **tidak ikut** terunduh bersama kode. Database lokal akan berisi data contoh.
- File `.env` berisi rahasia — jangan diunggah ke GitHub publik.
