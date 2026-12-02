import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search } from "lucide-react";
import PageHero from "@/components/public/PageHero";
import { EmptyState, FilterPills, Skeleton } from "@/components/common";
import { BeritaCard } from "@/components/public/cards";
import { Input } from "@/components/ui/input";
import { KATEGORI_BERITA } from "@/lib/constants";
import { useList } from "@/lib/hooks";
import type { Berita as BeritaT } from "@/lib/types";

export default function Berita() {
  const q = useList<BeritaT>("berita");
  const [kategori, setKategori] = useState("");
  const [search, setSearch] = useState("");
  const all = q.isError ? [] : (q.data ?? []);
  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    return all.filter(
      (b) => (!kategori || b.kategori === kategori) && (!t || `${b.judul} ${b.ringkasan}`.toLowerCase().includes(t)),
    );
  }, [all, kategori, search]);
  const [featured, ...rest] = filtered;

  return (
    <div>
      <PageHero
        eyebrow="Berita Kegiatan"
        title="Cerita Pelayanan Jemaat"
        description="Dokumentasi kegiatan ibadah, pelayanan wadah, aksi sosial, dan pembangunan Jemaat GPM Toisapu."
      />
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <FilterPills
            layoutId="berita-kategori"
            testPrefix="berita-filter"
            value={kategori}
            onChange={setKategori}
            options={[{ value: "", label: "Semua" }, ...KATEGORI_BERITA.map((k) => ({ value: k, label: k }))]}
          />
          <div className="relative md:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari berita…"
              className="h-11 rounded-full bg-white pl-9"
              data-testid="berita-search-input"
            />
          </div>
        </div>

        <div className="mt-8" data-testid="berita-list">
          {q.isLoading && <Skeleton className="h-96" />}
          {!q.isLoading && filtered.length === 0 && <EmptyState title="Berita tidak ditemukan" testId="berita-empty" />}
          <AnimatePresence mode="popLayout">
            {featured && (
              <motion.div key={featured.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <BeritaCard b={featured} large />
              </motion.div>
            )}
          </AnimatePresence>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {rest.map((b) => (
                <motion.div
                  key={b.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25 }}
                >
                  <BeritaCard b={b} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
}
