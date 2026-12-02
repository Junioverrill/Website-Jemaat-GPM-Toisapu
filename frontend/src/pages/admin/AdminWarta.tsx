import { FileText } from "lucide-react";
import AdminCrud, { type FieldDef } from "@/components/admin/AdminCrud";
import { fmtDate } from "@/lib/format";
import type { Warta } from "@/lib/types";

const fields: FieldDef[] = [
  { name: "judul", label: "Judul Warta", type: "text", required: true, placeholder: "Warta Jemaat Minggu, ..." },
  { name: "tanggal", label: "Tanggal", type: "date", required: true },
  { name: "ringkasan", label: "Ringkasan", type: "textarea", rows: 2 },
  { name: "isi", label: "Isi Warta (pisahkan bagian dengan baris kosong)", type: "textarea", rows: 10 },
  { name: "pdf_url", label: "File PDF Warta (opsional)", type: "pdf", fileNameField: "pdf_nama" },
];

export default function AdminWarta() {
  return (
    <AdminCrud<Warta>
      resource="warta"
      title="Warta Jemaat"
      description="Tulis warta langsung, unggah PDF warta mingguan, atau keduanya."
      singular="Warta"
      testPrefix="warta"
      fields={fields}
      empty={{ judul: "", tanggal: "", ringkasan: "", isi: "", pdf_url: "", pdf_nama: "" }}
      searchText={(r) => `${r.judul} ${r.ringkasan}`}
      columns={[
        { header: "Judul", cell: (r) => <span className="font-medium">{r.judul}</span> },
        { header: "Tanggal", cell: (r) => <span className="whitespace-nowrap">{fmtDate(r.tanggal, "dd MMM yyyy")}</span> },
        {
          header: "Format",
          className: "hidden sm:table-cell",
          cell: (r) => (
            <div className="flex gap-1.5">
              {r.isi && <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold">Teks</span>}
              {r.pdf_url && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8ECE1] px-2 py-0.5 text-[11px] font-semibold text-[#2D472C]">
                  <FileText className="size-3" /> PDF
                </span>
              )}
            </div>
          ),
        },
      ]}
    />
  );
}
