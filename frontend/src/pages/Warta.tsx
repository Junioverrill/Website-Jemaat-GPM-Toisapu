import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Search } from "lucide-react";
import PageHero from "@/components/public/PageHero";
import { EmptyState, Reveal, Skeleton } from "@/components/common";
import { WartaCard } from "@/components/public/cards";
import { Input } from "@/components/ui/input";
import { fmtDate } from "@/lib/format";
import { useList } from "@/lib/hooks";
import type { Warta as WartaT } from "@/lib/types";

export default function Warta() {
  const q = useList<WartaT>("warta");
  const [search, setSearch] = useState("");
  const all = q.isError ? [] : (q.data ?? []);
  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    return all.filter((w) => !t || `${w.judul} ${w.ringkasan} ${w.isi}`.toLowerCase().includes(t));
  }, [all, search]);
  const [featured, ...rest] = filtered;

  return (
    <div>
      <PageHero
        eyebrow="Warta Jemaat"
        title="Kabar & Pengumuman Mingguan"
        description="Baca warta jemaat secara langsung atau unduh versi PDF untuk disimpan dan dibagikan."
      >
        <div className="relative mt-6 max-w-md">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari warta…"
            className="h-12 rounded-full bg-white pl-10"
            data-testid="warta-search-input"
          />
        </div>
      </PageHero>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {q.isLoading && <Skeleton className="h-64" />}
        {!q.isLoading && filtered.length === 0 && <EmptyState title="Warta tidak ditemukan" testId="warta-empty" />}
        {featured && (
          <Reveal>
            <Link
              to={`/warta/${featured.id}`}
              data-testid="warta-featured"
              className="lift group grid overflow-hidden rounded-3xl border border-border bg-white md:grid-cols-[1fr_1.4fr]"
            >
              <div className="relative flex flex-col justify-between bg-terracotta p-8 text-white">
                <div className="grain absolute inset-0" />
                <p className="eyebrow relative text-[#FDE7DA]">Edisi Terbaru</p>
                <div className="relative mt-10">
                  <p className="font-heading text-7xl font-semibold leading-none">{fmtDate(featured.tanggal, "dd")}</p>
                  <p className="mt-2 text-lg capitalize">{fmtDate(featured.tanggal, "MMMM yyyy")}</p>
                </div>
              </div>
              <div className="flex flex-col justify-center p-8">
                <p className="text-sm text-muted-foreground">{fmtDate(featured.tanggal)}</p>
                <p className="mt-2 font-heading text-3xl font-semibold leading-snug transition-colors group-hover:text-terracotta">{featured.judul}</p>
                <p className="mt-3 text-muted-foreground">{featured.ringkasan}</p>
                <div className="mt-6 flex items-center gap-4 text-sm font-semibold">
                  <span className="text-terracotta">Baca selengkapnya →</span>
                  {featured.pdf_url && (
                    <span className="inline-flex items-center gap-1.5 text-sage"><FileText className="size-4" /> PDF tersedia</span>
                  )}
                </div>
              </div>
            </Link>
          </Reveal>
        )}
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-testid="warta-list">
          {rest.map((w, i) => (
            <Reveal key={w.id} delay={i * 0.05}>
              <WartaCard w={w} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
