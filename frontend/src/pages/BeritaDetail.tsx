import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { EmptyState, Reveal, Skeleton } from "@/components/common";
import { BeritaCard } from "@/components/public/cards";
import { fmtDate, paragraphs } from "@/lib/format";
import { useItem, useList } from "@/lib/hooks";
import type { Berita } from "@/lib/types";

export default function BeritaDetail() {
  const { id } = useParams();
  const q = useItem<Berita>("berita", id);
  const others = useList<Berita>("berita", { limit: 4 });
  const b = q.isError ? undefined : q.data;

  return (
    <div>
      {q.isLoading && <div className="mx-auto max-w-5xl px-4 pt-10"><Skeleton className="h-[420px]" /></div>}
      {!q.isLoading && !b && <div className="mx-auto max-w-5xl px-4 pt-10"><EmptyState title="Berita tidak ditemukan" /></div>}
      {b && (
        <>
          <div className="relative h-[46vh] min-h-[320px] overflow-hidden">
            {(b.foto_urls?.[0] || b.foto_url) ? (
              <img src={b.foto_urls?.[0] || b.foto_url} alt={b.judul} className="size-full object-cover animate-ken-burns" />
            ) : (
              <div className="size-full bg-gradient-to-br from-clay to-sage" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#14100D]/85 via-[#14100D]/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-4 pb-10 sm:px-6">
              <Link to="/berita" className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white" data-testid="berita-back-link">
                <ArrowLeft className="size-4" /> Semua berita
              </Link>
              <span className="mt-4 block w-fit rounded-full bg-terracotta px-3 py-1 text-xs font-semibold text-white">{b.kategori}</span>
              <h1 className="mt-3 text-3xl font-semibold leading-tight text-white sm:text-5xl" data-testid="berita-detail-title">{b.judul}</h1>
              <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#E2D9CE]"><CalendarDays className="size-4" />{fmtDate(b.tanggal)}</p>
            </div>
          </div>
          <article className="mx-auto max-w-3xl px-4 pt-10 sm:px-6" data-testid="berita-detail-content">
            {b.ringkasan && <p className="font-heading text-xl italic leading-relaxed text-[#4A3F36]">{b.ringkasan}</p>}
            <div className="prose-warm mt-6 text-[17px]">
              {paragraphs(b.isi).map((para, i) => (
                <Reveal key={i}><p className="whitespace-pre-line">{para}</p></Reveal>
              ))}
            </div>
          </article>
          {(b.foto_urls?.length ?? 0) > 1 && (
            <section className="mx-auto mt-12 max-w-5xl px-4 sm:px-6" aria-label="Galeri foto berita">
              <h2 className="text-2xl font-semibold">Galeri Foto</h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {b.foto_urls!.slice(1).map((url, index) => (
                  <a key={`${url}-${index}`} href={url} target="_blank" rel="noreferrer" className="overflow-hidden rounded-xl border border-border bg-sand">
                    <img src={url} alt={`${b.judul} - foto ${index + 1}`} loading="lazy" className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105" />
                  </a>
                ))}
              </div>
            </section>
          )}
          <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold">Berita Lainnya</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {(others.data ?? []).filter((o) => o.id !== b.id).slice(0, 3).map((o) => (
                <BeritaCard key={o.id} b={o} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
