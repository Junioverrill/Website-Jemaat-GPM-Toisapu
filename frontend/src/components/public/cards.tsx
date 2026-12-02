import { Link } from "react-router-dom";
import { CalendarDays, Clock, FileText, MapPin, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { fmtDate, fmtJam } from "@/lib/format";
import type { Berita, Jadwal, Warta } from "@/lib/types";
import { cn } from "@/lib/utils";

const KATEGORI_TONE: Record<string, string> = {
  "Ibadah Minggu": "bg-[#FBEAE2] text-[#87381A]",
  "Ibadah Sektor": "bg-[#E8ECE1] text-[#2D472C]",
  "Ibadah Pemuda": "bg-[#FEF3D6] text-[#7C5205]",
  "Ibadah Anak (SMTPI)": "bg-[#E6EEF2] text-[#2F5468]",
  "Ibadah Katekisasi": "bg-[#F1E6EF] text-[#6B3A62]",
};
export const toneFor = (k: string) => KATEGORI_TONE[k] ?? "bg-sand text-[#4A3F36]";

/** Small chips for SMTPI type, sektor and jenjang. */
export function JadwalMeta({ j }: { j: Pick<Jadwal, "sub_kategori" | "sektor" | "jenjang"> }) {
  const chips = [j.sub_kategori, j.sektor && `Sektor ${j.sektor}`, j.jenjang].filter(Boolean) as string[];
  return (
    <>
      {chips.map((c) => (
        <span key={c} className="rounded-full border border-border bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#4A3F36]">
          {c}
        </span>
      ))}
    </>
  );
}

export function JadwalCard({ j, highlight = false }: { j: Jadwal; highlight?: boolean }) {
  return (
    <div
      data-testid={`jadwal-card-${j.id}`}
      className={cn(
        "lift group flex gap-4 rounded-2xl border bg-white p-4 sm:p-5",
        highlight ? "border-terracotta/40 ring-1 ring-terracotta/20" : "border-border",
      )}
    >
      <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-sand py-2 text-center">
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-terracotta">{fmtDate(j.tanggal, "EEE")}</span>
        <span className="font-heading text-2xl font-semibold leading-none">{fmtDate(j.tanggal, "dd")}</span>
        <span className="text-[11px] text-muted-foreground">{fmtDate(j.tanggal, "MMM")}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", toneFor(j.kategori))}>{j.kategori}</span>
          <JadwalMeta j={j} />
          {highlight && <Badge className="bg-sage text-white">Terdekat</Badge>}
        </div>
        <p className="mt-1.5 font-heading text-lg font-semibold leading-snug" data-testid="jadwal-card-title">{j.judul}</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" />{fmtJam(j.jam)}</span>
          {j.tempat && <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{j.tempat}</span>}
          {j.pelayan && <span className="inline-flex items-center gap-1.5"><User className="size-3.5" />{j.pelayan}</span>}
        </div>
        {j.keterangan && <p className="mt-2 text-sm text-[#4A3F36]">{j.keterangan}</p>}
      </div>
    </div>
  );
}

export function WartaCard({ w }: { w: Warta }) {
  return (
    <Link
      to={`/warta/${w.id}`}
      data-testid={`warta-card-${w.id}`}
      className="lift group flex flex-col rounded-2xl border border-border bg-white p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <CalendarDays className="size-3.5" /> {fmtDate(w.tanggal, "dd MMMM yyyy")}
        </span>
        {w.pdf_url && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8ECE1] px-2.5 py-0.5 text-[11px] font-semibold text-[#2D472C]">
            <FileText className="size-3" /> PDF
          </span>
        )}
      </div>
      <p className="mt-3 font-heading text-lg font-semibold leading-snug transition-colors group-hover:text-terracotta">{w.judul}</p>
      {w.ringkasan && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{w.ringkasan}</p>}
      <span className="mt-4 text-sm font-semibold text-terracotta">Baca warta →</span>
    </Link>
  );
}

export function BeritaCard({ b, large = false }: { b: Berita; large?: boolean }) {
  return (
    <Link
      to={`/berita/${b.id}`}
      data-testid={`berita-card-${b.id}`}
      className={cn("lift group flex flex-col overflow-hidden rounded-2xl border border-border bg-white", large && "md:flex-row")}
    >
      <div className={cn("relative overflow-hidden bg-sand", large ? "aspect-[16/10] md:aspect-auto md:w-3/5" : "aspect-[16/10]")}>
        {(b.foto_urls?.[0] || b.foto_url) ? (
          <img
            src={b.foto_urls?.[0] || b.foto_url}
            alt={b.judul}
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="size-full bg-gradient-to-br from-clay/40 to-sage/40" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-terracotta backdrop-blur">
          {b.kategori}
        </span>
      </div>
      <div className={cn("flex flex-1 flex-col p-5", large && "md:justify-center md:p-8")}>
        <span className="text-xs font-medium text-muted-foreground">{fmtDate(b.tanggal)}</span>
        <p className={cn("mt-2 font-heading font-semibold leading-snug transition-colors group-hover:text-terracotta", large ? "text-2xl md:text-3xl" : "text-lg")}>
          {b.judul}
        </p>
        {b.ringkasan && <p className={cn("mt-2 text-sm text-muted-foreground", large ? "line-clamp-4" : "line-clamp-2")}>{b.ringkasan}</p>}
      </div>
    </Link>
  );
}
