"""Default content inserted only when missing (safe to call on every boot).

Only the congregation profile is seeded; pengurus, jadwal, warta, berita and anggota are entered by the admin.
"""

from lib.db import db

FOTO_GEDUNG = "https://customer-assets-m6fa6gv7.emergentagent.net/job_gereja-toisapu/artifacts/1210b5e60ae9174e_Gereja%20Toisapu.jpeg"


def _profile() -> dict:
    return {
        "id": "main",
        "nama": "Jemaat GPM Toisapu",
        "tagline": "Bertumbuh dalam iman, bersekutu dalam kasih, melayani dalam pengharapan.",
        "klasis": "Klasis GPM Pulau Ambon Timur",
        "sejarah": (
            "Jemaat GPM Toisapu bertumbuh dari persekutuan keluarga-keluarga Kristen di Negeri Toisapu yang "
            "setia beribadah dan saling menopang dalam suka maupun duka. Dari sebuah rumah ibadah sederhana, "
            "jemaat terus berkembang seiring bertambahnya anggota dan pelayanan.\n\n"
            "Sebagai bagian dari Gereja Protestan Maluku (GPM), jemaat menjalankan panggilan bersekutu, "
            "bersaksi, dan melayani melalui ibadah Minggu, ibadah sektor, serta pelayanan wadah-wadah "
            "kategorial: Sekolah Minggu Tunas Pekabaran Injil (SMTPI), Angkatan Muda GPM, Wadah Pelayanan "
            "Perempuan, dan Wadah Pelayanan Laki-laki.\n\n"
            "Hari ini Jemaat GPM Toisapu terus berbenah — membangun iman generasi muda, merawat persaudaraan "
            "orang basudara, dan menjadi berkat bagi lingkungan sekitar. (Silakan perbarui sejarah lengkap "
            "jemaat melalui halaman admin.)"
        ),
        "visi": "Menjadi jemaat yang beriman teguh, bersekutu dalam kasih, dan bersaksi bagi Kristus di tengah masyarakat.",
        "misi": [
            "Membina warga jemaat agar bertumbuh dalam iman melalui ibadah dan pengajaran firman.",
            "Memperkuat persekutuan dan persaudaraan antar sektor serta wadah pelayanan.",
            "Mengembangkan pelayanan kategorial bagi anak, pemuda, perempuan, dan laki-laki.",
            "Mewujudkan pelayanan diakonia yang peduli kepada sesama yang membutuhkan.",
            "Menata administrasi dan keuangan jemaat secara tertib, transparan, dan akuntabel.",
        ],
        "ayat_tema": "“Supaya mereka semua menjadi satu, sama seperti Engkau, ya Bapa, di dalam Aku.” — Yohanes 17:21",
        "alamat": "Negeri Toisapu, Kecamatan Leitimur Selatan, Kota Ambon, Maluku",
        "telepon": "+62 812-0000-1234",
        "email": "sekretariat@gpmtoisapu.org",
        "jam_kantor": "Senin – Jumat, 09.00 – 15.00 WIT",
        "foto_url": FOTO_GEDUNG,
    }


async def seed_if_empty() -> None:
    if not await db.profile.find_one({"id": "main"}):
        await db.profile.insert_one(_profile())
