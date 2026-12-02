import AdminCrud, { type FieldDef } from "@/components/admin/AdminCrud";
import { KATEGORI_BERITA } from "@/lib/constants";
import { fmtDate } from "@/lib/format";
import type { Berita } from "@/lib/types";

const fields: FieldDef[] = [
  { name: "judul", label: "Judul Berita", type: "text", required: true, full: true },
  { name: "kategori", label: "Kategori", type: "select", required: true, options: KATEGORI_BERITA.map((k) => ({ value: k, label: k })) },
  { name: "tanggal", label: "Tanggal Kegiatan", type: "date", required: true },
  { name: "ringkasan", label: "Ringkasan", type: "textarea", rows: 2 },
  { name: "isi", label: "Isi Berita (pisahkan paragraf dengan baris kosong)", type: "textarea", rows: 10 },
  { name: "foto_urls", label: "Foto Berita (bisa beberapa foto)", type: "images", hint: "Foto pertama akan digunakan sebagai foto sampul." },
];

export default function AdminBerita() {
  return (
    <AdminCrud<Berita>
      resource="berita"
      title="Berita Kegiatan"
      description="Publikasikan kegiatan jemaat dengan beberapa foto dalam satu berita."
      singular="Berita"
      testPrefix="berita"
      fields={fields}
      empty={{ judul: "", kategori: "Pelayanan", tanggal: "", ringkasan: "", isi: "", foto_url: "", foto_urls: [] }}
      prepare={(v) => ({ ...v, foto_url: Array.isArray(v.foto_urls) ? (v.foto_urls[0] ?? "") : "" })}
      searchText={(r) => `${r.judul} ${r.kategori}`}
      columns={[
        {
          header: "Berita",
          cell: (r) => (
            <div className="flex items-center gap-3">
              {(r.foto_urls?.[0] || r.foto_url) ? (
                <img src={r.foto_urls?.[0] || r.foto_url} alt="" className="h-11 w-16 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="h-11 w-16 shrink-0 rounded-lg bg-sand" />
              )}
              <span className="font-medium">{r.judul}</span>
            </div>
          ),
        },
        { header: "Kategori", cell: (r) => r.kategori, className: "hidden md:table-cell" },
        { header: "Tanggal", cell: (r) => <span className="whitespace-nowrap">{fmtDate(r.tanggal, "dd MMM yyyy")}</span> },
      ]}
    />
  );
}
