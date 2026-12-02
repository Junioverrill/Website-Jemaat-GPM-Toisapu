import PageHero from "@/components/public/PageHero";
import { EmptyState, PersonPhoto, Reveal, Skeleton } from "@/components/common";
import { useList } from "@/lib/hooks";
import type { Pengurus } from "@/lib/types";
import { cn } from "@/lib/utils";

function MemberCard({ m, size }: { m: Pengurus; size: "lg" | "md" | "sm" }) {
  return (
    <div
      data-testid={`majelis-card-${m.id}`}
      className={cn(
        "lift group overflow-hidden rounded-3xl border border-border bg-white",
        size === "lg" && "grid md:grid-cols-[280px_1fr]",
      )}
    >
      <div className={cn("relative overflow-hidden", size === "lg" ? "aspect-[4/5] md:aspect-auto md:h-full" : "aspect-[4/5]")}>
        <PersonPhoto
          name={m.nama}
          src={m.foto_url}
          className={cn("size-full transition-transform duration-700 group-hover:scale-[1.04]", size === "lg" ? "text-6xl" : "text-4xl")}
        />
      </div>
      <div className={cn("p-5", size === "lg" && "flex flex-col justify-center p-8 md:p-10")}>
        <p className={cn("eyebrow", size === "lg" ? "text-terracotta" : "text-sage")}>{m.jabatan}</p>
        <p className={cn("mt-2 font-heading font-semibold leading-snug", size === "lg" ? "text-3xl" : "text-lg")} data-testid="majelis-card-name">
          {m.nama}
        </p>
        {m.keterangan && <p className={cn("mt-2 text-muted-foreground", size === "lg" ? "text-base" : "text-sm")}>{m.keterangan}</p>}
      </div>
    </div>
  );
}

export default function Majelis() {
  const q = useList<Pengurus>("pengurus");
  const list = q.isError ? [] : (q.data ?? []);
  const t1 = list.filter((m) => m.tingkat === 1);
  const t2 = list.filter((m) => m.tingkat === 2);
  const t3 = list.filter((m) => m.tingkat === 3);

  return (
    <div>
      <PageHero
        eyebrow="Struktur Organisasi"
        title="Pengurus Harian Majelis Jemaat"
        description="Para pelayan yang dipercayakan memimpin dan mengatur pelayanan Jemaat GPM Toisapu."
      />
      <section className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8" data-testid="majelis-structure">
        {q.isLoading && <Skeleton className="h-80" />}
        {!q.isLoading && list.length === 0 && <EmptyState title="Data pengurus belum tersedia" />}
        {t1.map((m) => (
          <Reveal key={m.id}>
            <MemberCard m={m} size="lg" />
          </Reveal>
        ))}
        {t2.length > 0 && (
          <div>
            <div className="mb-5 flex items-center gap-4">
              <h2 className="text-2xl font-semibold">Pengurus Inti</h2>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {t2.map((m, i) => (
                <Reveal key={m.id} delay={i * 0.06}>
                  <MemberCard m={m} size="md" />
                </Reveal>
              ))}
            </div>
          </div>
        )}
        {t3.length > 0 && (
          <div>
            <div className="mb-5 flex items-center gap-4">
              <h2 className="text-2xl font-semibold">Anggota PHMJ</h2>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {t3.map((m, i) => (
                <Reveal key={m.id} delay={i * 0.05}>
                  <MemberCard m={m} size="sm" />
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
