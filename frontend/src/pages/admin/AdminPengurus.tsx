import AdminCrud, { type FieldDef } from "@/components/admin/AdminCrud";
import { PersonPhoto } from "@/components/common";
import { TINGKAT_LABEL } from "@/lib/constants";
import type { Pengurus } from "@/lib/types";

const fields: FieldDef[] = [
  { name: "nama", label: "Nama Lengkap", type: "text", required: true, placeholder: "Pnt. ..." },
  { name: "jabatan", label: "Jabatan", type: "text", required: true, placeholder: "Sekretaris" },
  {
    name: "tingkat",
    label: "Tingkat dalam Struktur",
    type: "select",
    numeric: true,
    options: Object.entries(TINGKAT_LABEL).map(([value, label]) => ({ value, label })),
  },
  { name: "urutan", label: "Urutan Tampil", type: "number" },
  { name: "keterangan", label: "Keterangan / Bidang Pelayanan", type: "textarea", rows: 2 },
  { name: "foto_url", label: "Foto", type: "image" },
];

export default function AdminPengurus() {
  return (
    <AdminCrud<Pengurus>
      resource="pengurus"
      title="Pengurus Harian Majelis"
      description="Susunan PHMJ yang tampil di halaman Majelis. Urutan kecil tampil lebih dulu."
      singular="Pengurus"
      testPrefix="pengurus"
      fields={fields}
      empty={{ nama: "", jabatan: "", tingkat: 3, urutan: 0, keterangan: "", foto_url: "" }}
      searchText={(r) => `${r.nama} ${r.jabatan}`}
      columns={[
        {
          header: "Nama",
          cell: (r) => (
            <div className="flex items-center gap-3">
              <PersonPhoto name={r.nama} src={r.foto_url} className="size-10 shrink-0 rounded-full text-sm" />
              <span className="font-medium">{r.nama}</span>
            </div>
          ),
        },
        { header: "Jabatan", cell: (r) => r.jabatan },
        { header: "Tingkat", cell: (r) => TINGKAT_LABEL[String(r.tingkat)], className: "hidden md:table-cell" },
        { header: "Urutan", cell: (r) => r.urutan, className: "hidden md:table-cell" },
      ]}
    />
  );
}
