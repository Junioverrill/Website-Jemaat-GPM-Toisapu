import AdminCrud, { type FieldDef, type FormValues } from "@/components/admin/AdminCrud";
import { JadwalMeta, toneFor } from "@/components/public/cards";
import { JENJANG_TUNAS, KATEGORI_JADWAL, KATEGORI_PER_SEKTOR, KATEGORI_SMTPI, SEKTOR_DEFAULT, SMTPI_JENIS } from "@/lib/constants";
import { fmtDate, fmtJam } from "@/lib/format";
import type { Jadwal } from "@/lib/types";

const isSmtpi = (v: FormValues) => v.kategori === KATEGORI_SMTPI;
const isTunas = (v: FormValues) => isSmtpi(v) && v.sub_kategori === "Tunas";
const needsSektor = (v: FormValues) => KATEGORI_PER_SEKTOR.includes(String(v.kategori)) || isTunas(v);

const fields: FieldDef[] = [
  { name: "kategori", label: "Kategori", type: "select", required: true, options: KATEGORI_JADWAL.map((k) => ({ value: k, label: k })) },
  { name: "sub_kategori", label: "Jenis Ibadah Anak", type: "select", required: true, options: SMTPI_JENIS, showIf: isSmtpi },
  { name: "sektor", label: "Sektor", type: "select", required: true, options: SEKTOR_DEFAULT.map((s) => ({ value: s, label: s })), showIf: needsSektor },
  { name: "jenjang", label: "Jenjang", type: "select", required: true, options: JENJANG_TUNAS, showIf: isTunas },
  {
    name: "judul",
    label: "Nama Ibadah",
    type: "text",
    full: true,
    placeholder: "Boleh dikosongkan",
    hint: "Kosongkan untuk nama otomatis, mis. “Ibadah Sektor Getsemani”, atau ketik nama ibadah sendiri.",
  },
  { name: "tanggal", label: "Tanggal", type: "date", required: true },
  { name: "jam", label: "Jam (WIT)", type: "time", required: true },
  { name: "tempat", label: "Tempat", type: "text", placeholder: "Gedung Gereja / rumah keluarga …" },
  { name: "pelayan", label: "Pelayan Firman / Pemimpin", type: "text" },
  { name: "keterangan", label: "Keterangan", type: "textarea", rows: 2 },
];

function autoJudul(v: FormValues): string {
  if (v.kategori === "Ibadah Sektor") return `Ibadah Sektor ${v.sektor}`;
  if (KATEGORI_PER_SEKTOR.includes(String(v.kategori))) return `${v.kategori} — Sektor ${v.sektor}`;
  if (isSmtpi(v)) return isTunas(v) ? `Ibadah Tunas ${v.jenjang} — Sektor ${v.sektor}` : "Ibadah Sekolah Minggu (Gabungan)";
  return String(v.kategori);
}

function prepare(v: FormValues): FormValues {
  const sekolahMinggu = isSmtpi(v) && v.sub_kategori === "Sekolah Minggu";
  return {
    ...v,
    judul: String(v.judul).trim() || autoJudul(v),
    tempat: String(v.tempat).trim() || (sekolahMinggu ? "Gedung Gereja" : ""),
  };
}

export default function AdminJadwal() {
  return (
    <AdminCrud<Jadwal>
      resource="jadwal"
      title="Jadwal Ibadah"
      description="Tambah dan perbarui jadwal ibadah. Ibadah sektor, wadah perempuan, dan wadah laki-laki diatur per sektor."
      singular="Jadwal"
      testPrefix="jadwal"
      fields={fields}
      prepare={prepare}
      empty={{
        kategori: "Ibadah Minggu", sub_kategori: "Sekolah Minggu", sektor: "", jenjang: "", judul: "",
        tanggal: "", jam: "09:00", tempat: "", pelayan: "", keterangan: "",
      }}
      searchText={(r) => `${r.judul} ${r.kategori} ${r.sub_kategori} ${r.sektor} ${r.jenjang} ${r.tempat} ${r.pelayan}`}
      columns={[
        {
          header: "Ibadah",
          cell: (r) => (
            <div>
              <p className="font-medium">{r.judul}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${toneFor(r.kategori)}`}>{r.kategori}</span>
                <JadwalMeta j={r} />
              </div>
            </div>
          ),
        },
        { header: "Waktu", cell: (r) => <span className="whitespace-nowrap">{fmtDate(r.tanggal, "EEE, dd MMM yyyy")}<br /><span className="text-xs text-muted-foreground">{fmtJam(r.jam)}</span></span> },
        { header: "Tempat", cell: (r) => r.tempat, className: "hidden md:table-cell" },
        { header: "Pelayan", cell: (r) => r.pelayan, className: "hidden lg:table-cell" },
      ]}
    />
  );
}
