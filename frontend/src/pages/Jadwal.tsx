import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search } from "lucide-react";
import PageHero from "@/components/public/PageHero";
import { Countdown, EmptyState, FilterPills, Skeleton } from "@/components/common";
import { JadwalCard } from "@/components/public/cards";
import { Input } from "@/components/ui/input";
import { KATEGORI_JADWAL } from "@/lib/constants";
import { fmtDate, fmtJam, jadwalDate, notFinished } from "@/lib/format";
import { useList } from "@/lib/hooks";
import type { Jadwal as JadwalT } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Jadwal() {
  const [mode, setMode] = useState<"upcoming" | "all">("upcoming");
  const [kategori, setKategori] = useState("");
  const [search, setSearch] = useState("");
  const q = useList<JadwalT>("jadwal", mode === "upcoming" ? { upcoming: true, limit: 300 } : { limit: 300 });
  const all = q.isError ? [] : (q.data ?? []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return all.filter(
      (j) =>
        (!kategori || j.kategori === kategori) &&
        (!term || `${j.judul} ${j.tempat} ${j.pelayan} ${j.sub_kategori} ${j.sektor} ${j.jenjang}`.toLowerCase().includes(term)),
    );
  }, [all, kategori, search]);

  const groups = useMemo(() => {
    const map = new Map<string, JadwalT[]>();
    filtered.forEach((j) => map.set(j.tanggal, [...(map.get(j.tanggal) ?? []), j]));
    return [...map.entries()];
  }, [filtered]);

  const next = mode === "upcoming" ? filtered.find(notFinished) : undefined;

  return (
    <div>
      <PageHero
        eyebrow="Jadwal Ibadah"
        title="Mari Beribadah Bersama"
        description="Jadwal ibadah Minggu, ibadah sektor, SMTPI, katekisasi, serta ibadah wadah pelayanan Jemaat GPM Toisapu."
      />
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {next && (
          <div className="mb-8 grid items-center gap-6 rounded-3xl bg-ink p-6 text-white sm:p-8 md:grid-cols-2" data-testid="jadwal-next-banner">
            <div>
              <p className="eyebrow text-ochre">Berikutnya</p>
              <p className="mt-2 font-heading text-3xl font-semibold">{next.judul}</p>
              <p className="mt-2 text-[#C2B6A8]">
                {fmtDate(next.tanggal)} · {fmtJam(next.jam)} {next.tempat && `· ${next.tempat}`}
              </p>
            </div>
            <Countdown target={jadwalDate(next)} dark testId="jadwal-countdown" />
          </div>
        )}

        <div className="sticky top-[68px] z-30 -mx-4 space-y-3 border-b border-border bg-paper/90 px-4 py-4 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="inline-flex rounded-full bg-sand p-1" data-testid="jadwal-mode-toggle">
              {(["upcoming", "all"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  data-testid={`jadwal-mode-${m}`}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200",
                    mode === m ? "bg-white text-foreground shadow-sm" : "text-muted-foreground",
                  )}
                >
                  {m === "upcoming" ? "Mendatang" : "Semua Jadwal"}
                </button>
              ))}
            </div>
            <div className="relative md:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari ibadah, sektor, tempat, pelayan…"
                className="h-11 rounded-full bg-white pl-9"
                data-testid="jadwal-search-input"
              />
            </div>
          </div>
          <FilterPills
            layoutId="jadwal-kategori"
            testPrefix="jadwal-filter"
            value={kategori}
            onChange={setKategori}
            options={[{ value: "", label: "Semua" }, ...KATEGORI_JADWAL.map((k) => ({ value: k, label: k.replace("Ibadah ", "") }))]}
          />
        </div>

        <div className="mt-8 space-y-10" data-testid="jadwal-list">
          {q.isLoading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
          {!q.isLoading && groups.length === 0 && (
            <EmptyState title="Tidak ada jadwal" text="Coba ubah filter atau kata pencarian." testId="jadwal-empty" />
          )}
          <AnimatePresence mode="popLayout">
            {groups.map(([tanggal, items]) => (
              <motion.div
                key={tanggal}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="grid gap-4 md:grid-cols-[220px_1fr]"
              >
                <div className="md:sticky md:top-[200px] md:self-start">
                  <p className="font-heading text-xl font-semibold capitalize">{fmtDate(tanggal, "EEEE")}</p>
                  <p className="text-sm text-muted-foreground">{fmtDate(tanggal, "dd MMMM yyyy")}</p>
                </div>
                <div className="space-y-3">
                  {items.map((j) => (
                    <JadwalCard key={j.id} j={j} highlight={next?.id === j.id} />
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
